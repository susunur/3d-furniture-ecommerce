'use client';

import React, { useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { supabase } from '@/lib/supabase';

export default function GenerateThumbsPage() {
  const [status, setStatus] = useState('Hazır');
  const [progress, setProgress] = useState('');
  const mountRef = useRef<HTMLDivElement>(null);

  const startGeneration = async () => {
    setStatus('Görseli eksik ürünler çekiliyor...');
    const { data: products, error } = await supabase
      .from('products')
      .select('id, slug, glb_model_url')
      .eq('image_url', 'empty')
      .not('glb_model_url', 'is', null);

    if (error || !products) {
      setStatus('Ürünler alınamadı.');
      return;
    }

    if (products.length === 0) {
      setStatus('Görseli eksik ürün bulunamadı!');
      return;
    }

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

    for (let i = 0; i < products.length; i++) {
      const product = products[i];
      setProgress(`${i + 1} / ${products.length} — ${product.slug}`);

      try {
        const gltf = await loader.loadAsync(product.glb_model_url);
        const model = gltf.scene;

        // Sadece gerçek 3D mesh'leri ölçerek boş düğümlerin kamerayı uzağa atmasını engelle
        model.updateMatrixWorld(true);
        const box = new THREE.Box3();
        model.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            box.expandByObject(child);
          }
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

        const blob = await new Promise<Blob | null>((resolve) =>
          renderer.domElement.toBlob(resolve, 'image/png')
        );

        if (blob) {
          const fileName = `${product.slug}.png`;
          const { error: uploadError } = await supabase.storage
            .from('thumbnails')
            .upload(fileName, blob, { contentType: 'image/png', upsert: true });

          if (!uploadError) {
            const { data: publicUrlData } = supabase.storage
              .from('thumbnails')
              .getPublicUrl(fileName);

            // Tarayıcı önbelleğini (cache) kırmak için sonuna ?v=2 ekleyelim
            await supabase
              .from('products')
              .update({ image_url: `${publicUrlData.publicUrl}?v=2` })
              .eq('id', product.id);
          }
        }

        scene.remove(model);
      } catch (err) {
        console.error('Model atlandı:', product.slug, err);
      }
    }

    setStatus('Tamamlandı! Eksik görseller güncellendi.');
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] p-10 text-[#1C1B19]">
      <h1 className="text-xl font-bold">Eksik 3D Görselleri Yeniden Oluştur</h1>
      <button
        type="button"
        onClick={startGeneration}
        className="mt-5 rounded-lg bg-[#8C6D46] px-6 py-3 text-xs font-bold text-white hover:bg-[#1C1B19]"
      >
        Eksik Görselleri Oluştur
      </button>
      <div className="mt-4 text-sm font-semibold">{status}</div>
      <div className="mt-1 text-xs text-[#8C6D46]">{progress}</div>
      <div ref={mountRef} className="mt-6 h-[400px] w-[400px] overflow-hidden rounded-xl border border-[#E8E2D9]" />
    </div>
  );
}