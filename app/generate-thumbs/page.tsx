'use client';

import React, { useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { supabase } from '@/lib/supabase';

function toTitleCase(fileName: string): string {
  return fileName
    .replace(/\.glb$/i, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function slugify(text: string): string {
  const trMap: Record<string, string> = {
    ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u',
    Ç: 'c', Ğ: 'g', İ: 'i', Ö: 'o', Ş: 's', Ü: 'u',
  };
  return text
    .split('')
    .map((ch) => trMap[ch] || ch)
    .join('')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export default function GenerateThumbsPage() {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [status, setStatus] = useState('Önce .glb dosyalarını seçin');
  const [progress, setProgress] = useState('');
  const [logs, setLogs] = useState<string[]>([]);
  const mountRef = useRef<HTMLDivElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).filter((f) =>
      f.name.toLowerCase().endsWith('.glb')
    );
    setSelectedFiles(files);
    setLogs([]);
    setStatus(
      files.length > 0
        ? `${files.length} adet .glb dosyası hazır!`
        : 'Seçilenler arasında .glb dosyası bulunamadı.'
    );
  };

  const startGeneration = async () => {
    if (selectedFiles.length === 0) return;

    setLogs([]);
    setStatus('Kategori kontrol ediliyor...');

    const { data: firstCat } = await supabase
      .from('categories')
      .select('id')
      .limit(1)
      .single();

    if (!firstCat) {
      setStatus('Hata: categories tablosunda hiç kategori bulunamadı!');
      return;
    }

    setStatus('İşleniyor...');

    const width = 800;
    const height = 800;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#F5F2ED');

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.01, 1000);
    const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;

    if (mountRef.current) {
      mountRef.current.innerHTML = '';
      mountRef.current.appendChild(renderer.domElement);
    }

    scene.add(new THREE.AmbientLight(0xffffff, 1.4));
    const dirLight = new THREE.DirectionalLight(0xffffff, 1.8);
    dirLight.position.set(5, 8, 5);
    scene.add(dirLight);

    const backLight = new THREE.DirectionalLight(0xfff5e6, 0.8);
    backLight.position.set(-5, 4, -5);
    scene.add(backLight);

    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/');
    const loader = new GLTFLoader();
    loader.setDRACOLoader(dracoLoader);

    for (let i = 0; i < selectedFiles.length; i++) {
      const file = selectedFiles[i];
      const title = toTitleCase(file.name);
      const slug = slugify(file.name.replace(/\.glb$/i, ''));
      setProgress(`${i + 1} / ${selectedFiles.length} — ${file.name}`);

      try {
        const objectUrl = URL.createObjectURL(file);
        const gltf = await loader.loadAsync(objectUrl);
        URL.revokeObjectURL(objectUrl);

        const model = gltf.scene;
        model.updateMatrixWorld(true);
        const box = new THREE.Box3();
        model.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) box.expandByObject(child);
        });

        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z) || 2;

        model.position.sub(center);
        scene.add(model);

        const distance = maxDim * 1.65;
        camera.position.set(distance * 0.75, distance * 0.55, distance * 0.85);
        camera.near = maxDim * 0.001;
        camera.far = maxDim * 100;
        camera.updateProjectionMatrix();
        camera.lookAt(0, 0, 0);

        renderer.render(scene, camera);

        const pngBlob = await new Promise<Blob | null>((resolve) =>
          renderer.domElement.toBlob(resolve, 'image/png')
        );

        scene.remove(model);
        if (!pngBlob) continue;

        // 1. PNG yükle (thumbnails bucket)
        const pngName = `${slug}.png`;
        const { error: thumbErr } = await supabase.storage
          .from('thumbnails')
          .upload(pngName, pngBlob, { contentType: 'image/png', upsert: true });

        if (thumbErr) {
          setLogs((prev) => [...prev, `PNG hatası (${file.name}): ${thumbErr.message}`]);
          continue;
        }

        const imageUrl = `${supabase.storage.from('thumbnails').getPublicUrl(pngName).data.publicUrl}?v=${Date.now()}`;

        // 2. GLB yükle (products bucket)
        const glbPath = `models/${slug}.glb`;
        const { error: glbErr } = await supabase.storage
          .from('products')
          .upload(glbPath, file, { contentType: 'model/gltf-binary', upsert: true });

        if (glbErr) {
          setLogs((prev) => [...prev, `GLB hatası (${file.name}): ${glbErr.message}`]);
          continue;
        }

        const glbUrl = supabase.storage.from('products').getPublicUrl(glbPath).data.publicUrl;

        // 3. Veritabanına ekle
        const { error: dbErr } = await supabase.from('products').insert({
          title,
          slug: `${slug}-${Date.now().toString().slice(-4)}`,
          category_id: firstCat.id,
          price: 15000,
          stock: 5,
          dimensions: {
            width: Math.round(size.x * 100) || 100,
            height: Math.round(size.y * 100) || 80,
            depth: Math.round(size.z * 100) || 80,
          },
          image_url: imageUrl,
          glb_model_url: glbUrl,
          description: `${title} — modern tasarım ve 360° 3D inceleme destekli Arvenhome ürünü.`,
          is_active: true,
        });

        setLogs((prev) => [
          ...prev,
          dbErr ? `DB hatası (${file.name}): ${dbErr.message}` : `✅ Eklendi: ${title}`,
        ]);
      } catch (err) {
        console.error(err);
        setLogs((prev) => [...prev, `❌ Hata (atlandı): ${file.name}`]);
      }
    }

    setStatus('Tamamlandı!');
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] p-10 text-[#1C1B19]">
      <h1 className="text-xl font-bold">Toplu 3D Model Yükleyici & Görsel Oluşturucu</h1>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <label className="cursor-pointer rounded-lg border border-[#E8E2D9] bg-white px-5 py-3 text-xs font-semibold hover:border-[#8C6D46]">
          .GLB Dosyalarını Seç (Çoklu)
          <input
            type="file"
            accept=".glb"
            multiple
            onChange={handleFileChange}
            className="hidden"
          />
        </label>

        <button
          type="button"
          onClick={startGeneration}
          disabled={selectedFiles.length === 0}
          className="rounded-lg bg-[#8C6D46] px-6 py-3 text-xs font-bold text-white hover:bg-[#1C1B19] disabled:opacity-40"
        >
          Hepsini Oluştur & Veritabanına Ekle
        </button>
      </div>

      <div className="mt-4 text-sm font-semibold">{status}</div>
      <div className="mt-1 text-xs text-[#8C6D46]">{progress}</div>

      <div
        ref={mountRef}
        className="mt-6 h-[400px] w-[400px] overflow-hidden rounded-xl border border-[#E8E2D9]"
      />

      {logs.length > 0 && (
        <ul className="mt-6 max-w-xl space-y-1 rounded-xl border border-[#E8E2D9] bg-white p-4 text-xs">
          {logs.map((log, i) => (
            <li key={i}>{log}</li>
          ))}
        </ul>
      )}
    </div>
  );
}