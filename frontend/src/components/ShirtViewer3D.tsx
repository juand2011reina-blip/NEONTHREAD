import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { STLExporter } from 'three/examples/jsm/exporters/STLExporter.js';
import { BaseColorOption, Design3D, ImportedImage, Product, SizeKey } from '../types';

interface ShirtViewer3DProps {
  product: Product;
  baseColor: BaseColorOption;
  design: Design3D;
  importedImage: ImportedImage | null;
  size: SizeKey;
  printScale: number;
  onNotify: (message: string, type: 'success' | 'error' | 'info') => void;
}

const SIZE_SCALE: Record<SizeKey, number> = {
  S: 0.92,
  M: 1,
  L: 1.08,
  XL: 1.16,
};

function getFitScale(fit: string): THREE.Vector3 {
  const normalizedFit = fit.toLowerCase();
  if (normalizedFit.includes('anatómico') || normalizedFit.includes('slim')) {
    return new THREE.Vector3(0.88, 1.04, 0.96);
  }
  if (normalizedFit.includes('boxy') || normalizedFit.includes('estructur')) {
    return new THREE.Vector3(1.08, 0.97, 1.04);
  }
  return new THREE.Vector3(1.14, 1.02, 1.03);
}

function generateNeonTexture(design: Design3D, printScale: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, 1024, 1024);

  const cx = 512;
  const cy = 490;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(printScale / 100, printScale / 100);
  ctx.translate(-cx, -cy);
  ctx.shadowColor = design.primary_neon;
  ctx.shadowBlur = 32;
  ctx.strokeStyle = design.primary_neon;
  ctx.fillStyle = design.primary_neon;
  ctx.lineWidth = 8;

  // Marco HUD técnico alrededor del gráfico
  ctx.strokeRect(270, 240, 484, 500);
  ctx.font = 'bold 26px monospace';
  ctx.fillText(design.code, 290, 280);

  if (design.pattern_type === 'cyber_skull') {
    // Cráneo geométrico neón
    ctx.beginPath();
    ctx.moveTo(cx - 120, cy - 80);
    ctx.lineTo(cx + 120, cy - 80);
    ctx.lineTo(cx + 145, cy + 30);
    ctx.lineTo(cx + 75, cy + 135);
    ctx.lineTo(cx - 75, cy + 135);
    ctx.lineTo(cx - 145, cy + 30);
    ctx.closePath();
    ctx.stroke();

    // Visores oculares magenta
    ctx.shadowColor = design.secondary_neon;
    ctx.fillStyle = design.secondary_neon;
    ctx.beginPath();
    ctx.moveTo(cx - 95, cy - 15);
    ctx.lineTo(cx - 25, cy + 10);
    ctx.lineTo(cx - 85, cy + 35);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(cx + 95, cy - 15);
    ctx.lineTo(cx + 25, cy + 10);
    ctx.lineTo(cx + 85, cy + 35);
    ctx.closePath();
    ctx.fill();
  } else if (design.pattern_type === 'katana_grid') {
    // Rejilla perspectiva y katanas cruzadas
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(cx + i * 55, cy - 140);
      ctx.lineTo(cx + i * 70, cy + 160);
      ctx.stroke();
    }
    ctx.strokeStyle = design.secondary_neon;
    ctx.shadowColor = design.secondary_neon;
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(cx - 170, cy - 130);
    ctx.lineTo(cx + 170, cy + 150);
    ctx.moveTo(cx + 170, cy - 130);
    ctx.lineTo(cx - 170, cy + 150);
    ctx.stroke();
  } else if (design.pattern_type === 'neural_wave') {
    // Ondas sinusoidales neuronales
    for (let w = 0; w < 5; w++) {
      ctx.strokeStyle = w % 2 === 0 ? design.primary_neon : design.secondary_neon;
      ctx.beginPath();
      for (let x = 295; x <= 725; x += 10) {
        const y = cy + (w - 2) * 42 + Math.sin((x + w * 40) * 0.03) * 28;
        if (x === 295) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  } else if (design.pattern_type === 'tokyo_kanji') {
    // Tipografía neo-tokio vertical y círculos solares
    ctx.strokeStyle = design.secondary_neon;
    ctx.beginPath();
    ctx.arc(cx, cy + 10, 145, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = design.primary_neon;
    ctx.font = 'bold 110px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('電脳', cx, cy + 10);
    ctx.font = 'bold 34px monospace';
    ctx.fillText('SECTOR // 09', cx, cy + 95);
  } else if (design.pattern_type === 'mecha_wing') {
    // Alas mecánicas simétricas
    for (const dir of [-1, 1]) {
      ctx.strokeStyle = dir === -1 ? design.primary_neon : design.secondary_neon;
      for (let blade = 0; blade < 4; blade++) {
        ctx.beginPath();
        ctx.moveTo(cx + dir * 25, cy - 40 + blade * 35);
        ctx.lineTo(cx + dir * (185 - blade * 20), cy - 110 + blade * 45);
        ctx.lineTo(cx + dir * (130 - blade * 15), cy - 20 + blade * 40);
        ctx.closePath();
        ctx.stroke();
      }
    }
  } else {
    // Glitch Core por defecto
    for (let b = 0; b < 9; b++) {
      ctx.fillStyle = b % 2 === 0 ? design.primary_neon : design.secondary_neon;
      const bw = 120 + ((b * 53) % 240);
      const bx = cx - bw / 2 + ((b % 3) - 1) * 35;
      const by = cy - 130 + b * 34;
      ctx.fillRect(bx, by, bw, 18);
    }
  }

  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export const ShirtViewer3D: React.FC<ShirtViewer3DProps> = ({
  product,
  baseColor,
  design,
  importedImage,
  size,
  printScale,
  onNotify,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const shirtMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const decalMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const shirtGroupRef = useRef<THREE.Group | null>(null);
  const decalMeshRef = useRef<THREE.Mesh | null>(null);
  const pivotRef = useRef<THREE.Group | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);

  const [uvMode, setUvMode] = useState<boolean>(false);
  const [fps, setFps] = useState<number>(60);
  const [bootMs, setBootMs] = useState<number>(0);

  // Inicializar escena Three.js
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const startTime = performance.now();
    const width = container.clientWidth;
    const height = container.clientHeight;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x06080f, 0.08);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 0.35, 4.3);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    container.appendChild(renderer.domElement);

    // Iluminación Cyberpunk de 3 puntos
    const ambientLight = new THREE.AmbientLight(0x88aaff, 0.65);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
    keyLight.position.set(2.5, 4, 3.5);
    scene.add(keyLight);

    const cyanRim = new THREE.PointLight(0x00f3ff, 3.5, 10);
    cyanRim.position.set(-2.5, 1.5, -1.5);
    scene.add(cyanRim);

    const magentaRim = new THREE.PointLight(0xff0055, 3.2, 10);
    magentaRim.position.set(2.5, 0.8, -1.5);
    scene.add(magentaRim);

    // Grupo pivote de la camiseta
    const pivot = new THREE.Group();
    pivotRef.current = pivot;
    scene.add(pivot);

    const shirtGroup = new THREE.Group();
    shirtGroupRef.current = shirtGroup;
    pivot.add(shirtGroup);

    // Material tela de camiseta
    const shirtMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color(baseColor.hex),
      roughness: 0.78,
      metalness: 0.08,
    });
    shirtMatRef.current = shirtMaterial;

    // Torso esculpido (cilindro anatómico achatado)
    const torsoGeo = new THREE.CylinderGeometry(0.76, 0.72, 1.85, 48, 24);
    torsoGeo.scale(1.12, 1, 0.64);
    const torsoMesh = new THREE.Mesh(torsoGeo, shirtMaterial);
    torsoMesh.position.y = 0.12;
    shirtGroup.add(torsoMesh);

    // Hombros / Canesú superior
    const shoulderGeo = new THREE.CylinderGeometry(0.45, 0.77, 0.34, 40);
    shoulderGeo.scale(1.14, 1, 0.64);
    const shoulderMesh = new THREE.Mesh(shoulderGeo, shirtMaterial);
    shoulderMesh.position.y = 1.18;
    shirtGroup.add(shoulderMesh);

    // Cuello ribeteado
    const collarGeo = new THREE.TorusGeometry(0.32, 0.048, 16, 40);
    collarGeo.rotateX(Math.PI / 2.25);
    const collarMesh = new THREE.Mesh(collarGeo, shirtMaterial);
    collarMesh.position.set(0, 1.32, 0.03);
    shirtGroup.add(collarMesh);

    // Mangas izquierda y derecha
    const sleeveGeo = new THREE.CylinderGeometry(0.24, 0.28, 0.76, 28);
    const leftSleeve = new THREE.Mesh(sleeveGeo, shirtMaterial);
    leftSleeve.position.set(-0.98, 0.86, 0);
    leftSleeve.rotation.z = 0.58;
    shirtGroup.add(leftSleeve);

    const rightSleeve = new THREE.Mesh(sleeveGeo, shirtMaterial);
    rightSleeve.position.set(0.98, 0.86, 0);
    rightSleeve.rotation.z = -0.58;
    shirtGroup.add(rightSleeve);

    // Panel curvado frontal para el estampado neón emisivo
    const decalGeo = new THREE.CylinderGeometry(
      0.775,
      0.745,
      1.32,
      36,
      1,
      true,
      -Math.PI * 0.28,
      Math.PI * 0.56
    );
    decalGeo.scale(1.12, 1, 0.65);

    const initialTex = generateNeonTexture(design, printScale);
    const decalMaterial = new THREE.MeshStandardMaterial({
      map: initialTex,
      emissiveMap: initialTex,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: design.glow_intensity,
      transparent: true,
      roughness: 0.35,
      depthWrite: false,
    });
    decalMatRef.current = decalMaterial;

    const decalMesh = new THREE.Mesh(decalGeo, decalMaterial);
    decalMesh.position.set(0, 0.16, 0.006);
    decalMeshRef.current = decalMesh;
    pivot.add(decalMesh);

    // Plataforma holográfica giratoria en la base
    const ringOuter = new THREE.Mesh(
      new THREE.RingGeometry(1.15, 1.24, 64),
      new THREE.MeshBasicMaterial({ color: 0x00f3ff, side: THREE.DoubleSide })
    );
    ringOuter.rotation.x = -Math.PI / 2;
    ringOuter.position.y = -1.05;
    scene.add(ringOuter);

    const ringInner = new THREE.Mesh(
      new THREE.RingGeometry(0.82, 0.86, 64),
      new THREE.MeshBasicMaterial({ color: 0xff0055, side: THREE.DoubleSide })
    );
    ringInner.rotation.x = -Math.PI / 2;
    ringInner.position.y = -1.04;
    scene.add(ringInner);

    setBootMs(Math.max(12, Math.round(performance.now() - startTime)));

    // Interacción orbital (Mouse + Touch + Wheel Zoom)
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let autoRotate = true;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      autoRotate = false;
      prevX = e.clientX;
      prevY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging || !pivotRef.current) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      pivotRef.current.rotation.y += dx * 0.012;
      pivotRef.current.rotation.x = Math.max(
        -0.35,
        Math.min(0.35, pivotRef.current.rotation.x + dy * 0.006)
      );
      prevX = e.clientX;
      prevY = e.clientY;
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      camera.position.z = Math.max(2.7, Math.min(6.2, camera.position.z + e.deltaY * 0.0025));
    };

    const domEl = renderer.domElement;
    domEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    domEl.addEventListener('wheel', onWheel, { passive: false });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Loop de renderizado 60 FPS
    let animId = 0;
    let frames = 0;
    let lastFpsCheck = performance.now();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (autoRotate && pivotRef.current) {
        pivotRef.current.rotation.y += 0.0055;
      }
      ringOuter.rotation.z += 0.004;
      ringInner.rotation.z -= 0.007;

      renderer.render(scene, camera);

      frames++;
      const now = performance.now();
      if (now - lastFpsCheck >= 1000) {
        setFps(Math.min(60, frames));
        frames = 0;
        lastFpsCheck = now;
      }
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      domEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      domEl.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      if (container.contains(domEl)) {
        container.removeChild(domEl);
      }
    };
  }, []);

  useEffect(() => {
    const fitScale = getFitScale(product.fit);
    const sizeScale = SIZE_SCALE[size];
    shirtGroupRef.current?.scale.set(
      fitScale.x * sizeScale,
      fitScale.y * sizeScale,
      fitScale.z * sizeScale
    );
    decalMeshRef.current?.scale.set(
      fitScale.x * sizeScale,
      fitScale.y * sizeScale,
      fitScale.z * sizeScale
    );
  }, [product, size]);

  // Actualizar color base de la camiseta en tiempo real
  useEffect(() => {
    if (shirtMatRef.current) {
      shirtMatRef.current.color.set(baseColor.hex);
    }
  }, [baseColor]);

  // Actualizar textura neón emisiva y modo UV en tiempo real
  useEffect(() => {
    if (decalMatRef.current) {
      const oldTex = decalMatRef.current.map;
      let cancelled = false;
      let loadedTex: THREE.CanvasTexture | null = null;

      if (importedImage) {
        const canvas = document.createElement('canvas');
        canvas.width = 1024;
        canvas.height = 1024;
        const ctx = canvas.getContext('2d');
        const image = new Image();

        image.onload = () => {
          if (!ctx || cancelled) return;
          ctx.clearRect(0, 0, 1024, 1024);
          const maxSize = 620 * (printScale / 100);
          const scale = Math.min(maxSize / image.naturalWidth, maxSize / image.naturalHeight);
          const width = image.naturalWidth * scale;
          const height = image.naturalHeight * scale;
          ctx.drawImage(image, (1024 - width) / 2, (1024 - height) / 2, width, height);
          loadedTex = new THREE.CanvasTexture(canvas);
          loadedTex.colorSpace = THREE.SRGBColorSpace;
          loadedTex.needsUpdate = true;
          decalMatRef.current!.map = loadedTex;
          decalMatRef.current!.emissiveMap = loadedTex;
          decalMatRef.current!.emissiveIntensity = uvMode
            ? design.glow_intensity * 1.85
            : design.glow_intensity;
          decalMatRef.current!.needsUpdate = true;
          if (oldTex) oldTex.dispose();
        };
        image.src = importedImage.dataUrl;

        return () => {
          cancelled = true;
          if (loadedTex) loadedTex.dispose();
        };
      }

      const nextTex = generateNeonTexture(design, printScale);
      decalMatRef.current.map = nextTex;
      decalMatRef.current.emissiveMap = nextTex;
      decalMatRef.current.emissiveIntensity = uvMode
        ? design.glow_intensity * 1.85
        : design.glow_intensity;
      decalMatRef.current.needsUpdate = true;
      if (oldTex) oldTex.dispose();
    }
  }, [design, uvMode, importedImage, printScale]);

  const setCameraPreset = (rotY: number, zoomZ: number) => {
    if (pivotRef.current) {
      pivotRef.current.rotation.set(0, rotY, 0);
    }
    if (cameraRef.current) {
      cameraRef.current.position.z = zoomZ;
    }
  };

  const downloadStl = () => {
    const shirtGroup = shirtGroupRef.current;
    if (!shirtGroup) {
      onNotify('El modelo 3D todavía no está listo para exportar.', 'error');
      return;
    }

    try {
      const exportGroup = shirtGroup.clone(true);
      exportGroup.updateMatrixWorld(true);
      const stlData = new STLExporter().parse(exportGroup, { binary: true });
      const stlBuffer = new ArrayBuffer(stlData.byteLength);
      new Uint8Array(stlBuffer).set(
        new Uint8Array(stlData.buffer, stlData.byteOffset, stlData.byteLength)
      );
      const blob = new Blob([stlBuffer], { type: 'model/stl' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const safeProductName = product.name
        .replace(/[^a-z0-9-_]+/gi, '-')
        .replace(/^-|-$/g, '')
        .toLowerCase() || 'camiseta';
      link.href = url;
      link.download = `${safeProductName}-talla-${size}.stl`;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      onNotify('Modelo STL descargado correctamente.', 'success');
    } catch (error) {
      console.error('Error al exportar el modelo STL:', error);
      onNotify('No se pudo exportar el modelo STL. Inténtalo de nuevo.', 'error');
    }
  };

  return (
    <div className="viewer-card">
      <div className="viewer-hud-top">
        <div className="telemetry-pill">
          {product.name} · TALLA {size}
        </div>
        <div className="telemetry-pill">
          WEBGL_ENGINE // <span className="fps-ok">{fps} FPS</span> · BOOT {bootMs}ms
        </div>
        <div className="telemetry-pill">ARRASTRA 360° · SCROLL ZOOM</div>
      </div>

      <div ref={mountRef} className="webgl-canvas-mount" />

      <div className="viewer-controls-bar">
        <div className="camera-presets">
          <button className="preset-btn" onClick={() => setCameraPreset(0, 4.2)}>
            FRONTAL
          </button>
          <button className="preset-btn" onClick={() => setCameraPreset(0.65, 3.6)}>
            3/4 PRO
          </button>
          <button className="preset-btn" onClick={() => setCameraPreset(Math.PI, 4.2)}>
            ESPALDA
          </button>
        </div>

        <button
          className={`uv-toggle-btn ${uvMode ? 'active' : ''}`}
          onClick={() => setUvMode((prev) => !prev)}
        >
          {uvMode ? '⚡ LUZ UV: ACTIVA' : '⚡ SIMULAR LUZ UV'}
        </button>
        <button className="preset-btn download-stl-btn" onClick={downloadStl}>
          DESCARGAR STL
        </button>
      </div>
    </div>
  );
};
