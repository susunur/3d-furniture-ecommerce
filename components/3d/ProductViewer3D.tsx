'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RotateCcw } from 'lucide-react';

interface ProductViewer3DProps {
  modelUrl: string;
}

export default function ProductViewer3D({ modelUrl }: ProductViewer3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const initialCamPosRef = useRef<THREE.Vector3>(new THREE.Vector3(2, 1.5, 2.5));

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !modelUrl) return;

    setLoading(true);
    setError(false);

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 500;

    // Sahne
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#F5F2ED');

    // Kamera
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.01, 1000);
    cameraRef.current = camera;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Işıklandırma (Stüdyo Aydınlatması)
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.3);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.8);
    keyLight.position.set(5, 8, 6);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xfff5e6, 0.9);
    fillLight.position.set(-5, 4, -4);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffffff, 0.6);
    rimLight.position.set(0, -4, 5);
    scene.add(rimLight);

    // Orbit Kontrolleri (Fare ile döndürme & zoom)
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 0.4;
    controls.maxDistance = 50;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 1.2;
    controlsRef.current = controls;

    // Kullanıcı etkileşime geçtiğinde otomatik dönmeyi durdur
    const stopAutoRotate = () => {
      controls.autoRotate = false;
    };
    controls.addEventListener('start', stopAutoRotate);

    // GLB Model Yükleyici
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/');
    const loader = new GLTFLoader();
    loader.setDRACOLoader(dracoLoader);

    let isMounted = true;
    let animationFrameId: number;

    loader.load(
      modelUrl,
      (gltf) => {
        if (!isMounted) return;
        const model = gltf.scene;

        // Sadece görünür mesh'leri ölç ve sahne merkezine oturt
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

        // Kamerayı model boyutuna göre konumlandır
        const distance = maxDim * 1.75;
        const camPos = new THREE.Vector3(distance * 0.75, distance * 0.55, distance * 0.85);
        camera.position.copy(camPos);
        initialCamPosRef.current.copy(camPos);

        camera.near = maxDim * 0.001;
        camera.far = maxDim * 100;
        camera.updateProjectionMatrix();

        controls.target.set(0, 0, 0);
        controls.minDistance = maxDim * 0.6;
        controls.maxDistance = maxDim * 5;
        controls.update();

        setLoading(false);
      },
      undefined,
      (err) => {
        if (!isMounted) return;
        console.error('3D model yüklenemedi:', err);
        setError(true);
        setLoading(false);
      }
    );

    // Animasyon Döngüsü
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    // Pencere Boyutu Değişimi (Responsive)
    const handleResize = () => {
      if (!container) return;
      const newW = container.clientWidth;
      const newH = container.clientHeight;
      if (newW > 0 && newH > 0) {
        camera.aspect = newW / newH;
        camera.updateProjectionMatrix();
        renderer.setSize(newW, newH);
      }
    };
    window.addEventListener('resize', handleResize);

    return () => {
      isMounted = false;
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      controls.removeEventListener('start', stopAutoRotate);
      controls.dispose();
      dracoLoader.dispose();
      renderer.dispose();
    };
  }, [modelUrl]);

  const handleResetView = () => {
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.copy(initialCamPosRef.current);
      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.update();
    }
  };

  return (
    <div className="relative h-full w-full select-none">
      <div ref={containerRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

      {loading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#F5F2ED]/85 text-xs font-medium text-[#6E685F] backdrop-blur-xs">
          <div className="mb-2 h-6 w-6 animate-spin rounded-full border-2 border-[#8C6D46] border-t-transparent" />
          <span>3D Model Hazırlanıyor...</span>
        </div>
      )}

      {error && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#F5F2ED] p-6 text-center text-xs text-[#6E685F]">
          3D model yüklenirken bir sorun oluştu. Üstten &quot;Fotoğraf&quot; sekmesine geçebilirsiniz.
        </div>
      )}

      {!loading && !error && (
        <>
          <button
            type="button"
            onClick={handleResetView}
            title="Açıyı Sıfırla"
            className="absolute top-4 right-4 z-20 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-[11px] font-medium text-[#1C1B19] shadow-xs backdrop-blur-xs transition hover:bg-[#1C1B19] hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Sıfırla</span>
          </button>

          <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-[#1C1B19]/75 px-3.5 py-1 text-[11px] text-[#FAF8F5] backdrop-blur-xs">
            360° döndürmek için sürükleyin • Yakınlaştırmak için kaydırın
          </div>
        </>
      )}
    </div>
  );
}