'use client';

import { Canvas } from '@react-three/fiber';
import { OrbitControls, useGLTF, Center, Stage } from '@react-three/drei';
import { Suspense } from 'react';

// GLB Modelini Yükleyen Alt Bileşen
function Model({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  return <primitive object={scene} />;
}

interface ProductCanvasProps {
  modelUrl: string;
}

export default function ProductCanvas({ modelUrl }: ProductCanvasProps) {
  return (
    <div className="w-full h-[400px] md:h-[500px] bg-gray-100 rounded-2xl overflow-hidden relative">
      <Canvas
        shadows
        camera={{ position: [0, 0, 5], fov: 45 }}
        className="w-full h-full cursor-grab active:cursor-grabbing"
      >
        <Suspense fallback={null}>
          {/* Otomatik ışıklandırma ve merkezleme ortamı */}
          <Stage environment="city" intensity={0.6}>
            <Center>
              <Model url={modelUrl} />
            </Center>
          </Stage>
        </Suspense>

        {/* Fare ile 360° döndürme ve yakınlaştırma kontrolleri */}
        <OrbitControls 
          enablePan={true} 
          enableZoom={true} 
          minDistance={2} 
          maxDistance={10} 
        />
      </Canvas>

      {/* Yükleniyor Uyarısı / İpucu */}
      <div className="absolute bottom-4 left-4 bg-white/80 backdrop-blur-sm px-3 py-1.5 rounded-lg text-xs text-gray-600 shadow-sm border border-gray-200 pointer-events-none">
        💡 360° döndürmek için sürükleyin
      </div>
    </div>
  );
}