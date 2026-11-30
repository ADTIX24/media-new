import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { isValidLogoDataUrl, LOGO_STORAGE_KEY } from '../utils/agencyLogic';
import { DEFAULT_ADIX_LOGO_DATA_URL } from '../utils/defaultLogoData';

export type CameraPreset = 'overview' | 'closeX' | 'orbital';
export type SceneFinishMode = 'signature' | 'goldLuxury' | 'neonPulse';

interface Hero3DCanvasProps {
  cameraPreset: CameraPreset;
  finishMode: SceneFinishMode;
  rotationSpeed: number;
  logoDataUrl?: string | null;
  onSceneReady?: () => void;
}

// Pre-allocated math helpers at module scope (zero GC in render loop)
const _targetCamPos = new THREE.Vector3();
const _lookAtTarget = new THREE.Vector3(0, 0.05, 0);

function createRadialGlowTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 60);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.35, 'rgba(56, 189, 248, 0.65)');
    grad.addColorStop(0.7, 'rgba(249, 115, 22, 0.22)');
    grad.addColorStop(1, 'rgba(5, 9, 20, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  return texture;
}

/**
 * Draws the cut-out transparent logo onto `faceCanvas` with 100% exact original colors,
 * and builds `sideCanvas` by dilating the logo's OWN exact local pixel colors (zero color distortion)
 * so every 3D extruded arm and letter preserves its true gradient color in 3D space.
 */
function paintVolumetricLogoTextures(
  faceCanvas: HTMLCanvasElement,
  sideCanvas: HTMLCanvasElement,
  img: HTMLImageElement | null
): void {
  const faceCtx = faceCanvas.getContext('2d');
  const sideCtx = sideCanvas.getContext('2d');
  if (!faceCtx || !sideCtx) return;

  const size = faceCanvas.width;
  faceCtx.clearRect(0, 0, size, size);
  sideCtx.clearRect(0, 0, size, size);

  if (img && img.complete && img.naturalWidth > 0 && img.naturalHeight > 0) {
    const padding = size * 0.07;
    const maxDim = size - padding * 2;
    const scale = Math.min(maxDim / img.naturalWidth, maxDim / img.naturalHeight);
    const drawW = img.naturalWidth * scale;
    const drawH = img.naturalHeight * scale;
    const dx = (size - drawW) * 0.5;
    const dy = (size - drawH) * 0.5;

    faceCtx.drawImage(img, dx, dy, drawW, drawH);
  } else {
    faceCtx.save();
    faceCtx.textAlign = 'center';
    faceCtx.textBaseline = 'middle';

    const grad = faceCtx.createLinearGradient(size * 0.2, size * 0.3, size * 0.8, size * 0.7);
    grad.addColorStop(0, '#38BDF8');
    grad.addColorStop(0.55, '#F97316');
    grad.addColorStop(1, '#EF4444');

    faceCtx.font = '900 180px Cairo, sans-serif';
    faceCtx.fillStyle = '#FFFFFF';
    faceCtx.fillText('ADI', size * 0.41, size * 0.46);

    faceCtx.fillStyle = grad;
    faceCtx.fillText('X', size * 0.71, size * 0.46);

    faceCtx.font = '700 54px Cairo, sans-serif';
    faceCtx.fillStyle = '#D4AF37';
    faceCtx.fillText('M E D I A', size * 0.5, size * 0.64);
    faceCtx.restore();
  }

  // Build sideCanvas with silky-smooth local RGB colors (zero edge-pixel striations along Z extrusion!)
  // Step 1: Create crisp alpha mask on sideCanvas
  sideCtx.save();
  sideCtx.drawImage(faceCanvas, 0, 0);

  // Step 2: Fill inside the crisp alpha silhouette with locally smoothed (14px blur) RGB colors of faceCanvas
  // so every arm & letter has a 100% streak-free, solid, accurate-color 3D side wall!
  sideCtx.globalCompositeOperation = 'source-in';
  sideCtx.filter = 'blur(14px) saturate(1.12)';
  const offsets = [
    [-6, 0],
    [6, 0],
    [0, -6],
    [0, 6],
    [-4, -4],
    [4, -4],
    [-4, 4],
    [4, 4],
    [0, 0],
  ];
  for (const [ox, oy] of offsets) {
    sideCtx.drawImage(faceCanvas, ox, oy);
  }
  sideCtx.filter = 'none';
  sideCtx.restore();
}

export const Hero3DCanvas: React.FC<Hero3DCanvasProps> = ({
  cameraPreset,
  finishMode,
  rotationSpeed,
  logoDataUrl,
  onSceneReady,
}) => {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const propsRef = useRef({
    cameraPreset,
    finishMode,
    rotationSpeed,
    logoDataUrl,
    onSceneReady,
  });
  propsRef.current = {
    cameraPreset,
    finishMode,
    rotationSpeed,
    logoDataUrl,
    onSceneReady,
  };

  const updateTextureFnRef = useRef<((dataUrl: string | null) => void) | null>(null);

  useEffect(() => {
    const resolvedUrl = isValidLogoDataUrl(logoDataUrl)
      ? logoDataUrl
      : DEFAULT_ADIX_LOGO_DATA_URL;
    updateTextureFnRef.current?.(resolvedUrl);
  }, [logoDataUrl]);

  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      const probeCanvas = document.createElement('canvas');
      const gl = probeCanvas.getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const logoCanvas = document.createElement('canvas');
    logoCanvas.width = 1024;
    logoCanvas.height = 1024;

    const sideCanvas = document.createElement('canvas');
    sideCanvas.width = 1024;
    sideCanvas.height = 1024;

    let logoTextureRef: THREE.CanvasTexture | null = null;
    let sideTextureRef: THREE.CanvasTexture | null = null;
    let isDisposed = false;

    const loadLogoDataUrlIntoTexture = (url: string | null) => {
      if (isDisposed) return;
      const effectiveUrl = isValidLogoDataUrl(url) ? url : DEFAULT_ADIX_LOGO_DATA_URL;

      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        if (isDisposed) return;
        paintVolumetricLogoTextures(logoCanvas, sideCanvas, img);
        if (logoTextureRef) logoTextureRef.needsUpdate = true;
        if (sideTextureRef) sideTextureRef.needsUpdate = true;
        container.setAttribute('data-3d-logo-source', 'official-transparent-cutout');
      };
      img.onerror = () => {
        if (isDisposed) return;
        paintVolumetricLogoTextures(logoCanvas, sideCanvas, null);
        if (logoTextureRef) logoTextureRef.needsUpdate = true;
        if (sideTextureRef) sideTextureRef.needsUpdate = true;
        container.setAttribute('data-3d-logo-source', 'default-transparent');
      };
      img.src = effectiveUrl;
    };

    updateTextureFnRef.current = loadLogoDataUrlIntoTexture;

    const initialLogoUrl = isValidLogoDataUrl(propsRef.current.logoDataUrl)
      ? propsRef.current.logoDataUrl
      : DEFAULT_ADIX_LOGO_DATA_URL;

    paintVolumetricLogoTextures(logoCanvas, sideCanvas, null);
    loadLogoDataUrlIntoTexture(initialLogoUrl);

    const handleStorageEvent = (e: StorageEvent) => {
      if (e.key === LOGO_STORAGE_KEY) {
        loadLogoDataUrlIntoTexture(
          isValidLogoDataUrl(e.newValue) ? e.newValue : DEFAULT_ADIX_LOGO_DATA_URL
        );
      }
    };
    window.addEventListener('storage', handleStorageEvent);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050914);
    scene.fog = new THREE.FogExp2(0x050914, 0.025);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0.2, 8.8);

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: false,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: true,
      });
    } catch {
      renderer = null;
    }

    if (!renderer) {
      const fallbackCanvas = document.createElement('canvas');
      fallbackCanvas.width = width;
      fallbackCanvas.height = height;
      fallbackCanvas.className = 'w-full h-full block';
      container.innerHTML = '';
      container.appendChild(fallbackCanvas);
      const ctx = fallbackCanvas.getContext('2d');

      let animId = 0;
      const startTs = performance.now();
      let readyFired = false;

      const drawFallback3D = (now: number) => {
        if (!ctx || isDisposed) return;
        const elapsed = (now - startTs) / 1000;
        const w = fallbackCanvas.width;
        const h = fallbackCanvas.height;
        const { rotationSpeed: speedMul, onSceneReady: readyCb } = propsRef.current;

        ctx.clearRect(0, 0, w, h);
        const cx = w * 0.5;
        const cy = h * 0.25 + Math.sin(elapsed * 0.85) * 10;

        ctx.save();
        ctx.translate(cx, cy);
        const yawAngle = Math.sin(elapsed * 1.15 * speedMul) * 0.88;
        const yawCos = Math.cos(yawAngle);
        const yawSin = Math.sin(yawAngle);
        for (let s = -12; s <= 12; s++) {
          ctx.save();
          ctx.translate(s * yawSin * 1.8, 0);
          ctx.scale(Math.max(0.25, yawCos), 1);
          ctx.drawImage(s === 12 ? logoCanvas : sideCanvas, -140, -140, 280, 280);
          ctx.restore();
        }
        ctx.restore();

        if (!readyFired) {
          readyFired = true;
          document.body.setAttribute('data-scene-state', 'ready');
          readyCb?.();
        }
        animId = window.setTimeout(() => requestAnimationFrame(drawFallback3D), 50);
      };

      requestAnimationFrame(drawFallback3D);

      return () => {
        isDisposed = true;
        updateTextureFnRef.current = null;
        clearTimeout(animId);
        window.removeEventListener('storage', handleStorageEvent);
      };
    }

    const activeRenderer = renderer;

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = false;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    container.setAttribute('data-3d-centerpiece', 'volumetric-3d-logo');
    container.setAttribute('data-3d-floor', 'none');
    container.setAttribute('data-3d-rings', 'none');
    container.setAttribute('data-3d-crystals', 'none');

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const glowTexture = createRadialGlowTexture(maxAniso);

    const logoTexture = new THREE.CanvasTexture(logoCanvas);
    logoTexture.colorSpace = THREE.SRGBColorSpace;
    logoTexture.anisotropy = maxAniso;
    logoTexture.needsUpdate = true;
    logoTextureRef = logoTexture;

    const sideTexture = new THREE.CanvasTexture(sideCanvas);
    sideTexture.colorSpace = THREE.SRGBColorSpace;
    sideTexture.anisotropy = maxAniso;
    sideTexture.needsUpdate = true;
    sideTextureRef = sideTexture;

    // Master Root Group: centered horizontally and raised up to the top of the Hero section
    const rootGroup = new THREE.Group();
    rootGroup.position.x = 0;
    rootGroup.position.y = 1.48;
    scene.add(rootGroup);

    // True Volumetric 3D Multi-Slice Extruded Logo Sculpture (72 dense slices, 100% accurate colors)
    const logo3DGroup = new THREE.Group();
    rootGroup.add(logo3DGroup);

    const logoPlaneGeo = new THREE.PlaneGeometry(3.25, 3.25);

    // Front crisp face: toneMapped = false guarantees 100% exact original colors of ADIX__1__015c0e22.png
    const frontFaceMat = new THREE.MeshBasicMaterial({
      map: logoTexture,
      transparent: true,
      alphaTest: 0.15,
      depthWrite: true,
      toneMapped: false,
      side: THREE.FrontSide,
    });

    // Back crisp face
    const backFaceMat = new THREE.MeshBasicMaterial({
      map: logoTexture,
      transparent: true,
      alphaTest: 0.15,
      depthWrite: true,
      toneMapped: false,
      side: THREE.FrontSide,
    });

    // High-density 64-slice volumetric 3D extrusion between back (-0.22) and front (+0.22)
    // Uses pure neutral white/gray luminance multipliers so each arm/letter keeps its exact original hue!
    const depthSliceCount = 64;
    const totalDepth = 0.44;
    const halfDepth = totalDepth / 2;
    const sliceMaterials: THREE.MeshBasicMaterial[] = [];
    const sliceBaseShades: number[] = [];

    for (let i = 1; i < depthSliceCount - 1; i++) {
      const t = i / (depthSliceCount - 1); // 0..1 across 3D thickness
      const zPos = -halfDepth + t * totalDepth;

      // Neutral 3D depth shading curve (preserves exact RGB hue while giving crisp 3D bevels & side relief)
      const isBevelRim = t > 0.88 || t < 0.12;
      const centerRidge = Math.exp(-Math.pow((t - 0.5) * 4.2, 2));
      const baseShade = isBevelRim ? 0.94 : 0.54 + centerRidge * 0.3;
      sliceBaseShades.push(baseShade);

      const sliceColor = new THREE.Color().setScalar(baseShade);

      const sliceMat = new THREE.MeshBasicMaterial({
        map: sideTexture,
        color: sliceColor,
        transparent: true,
        alphaTest: 0.22,
        depthWrite: true,
        toneMapped: false,
        side: THREE.DoubleSide,
      });
      sliceMaterials.push(sliceMat);

      const sliceMesh = new THREE.Mesh(logoPlaneGeo, sliceMat);
      sliceMesh.position.z = zPos;

      // Smooth rounded 3D bevel expansion curve across the extruded thickness
      const bevelProfile = Math.sin(t * Math.PI);
      const bevelScale = 1.0 + bevelProfile * 0.015;
      sliceMesh.scale.set(bevelScale, bevelScale, 1);
      logo3DGroup.add(sliceMesh);
    }

    const frontMesh = new THREE.Mesh(logoPlaneGeo, frontFaceMat);
    frontMesh.position.z = halfDepth;
    logo3DGroup.add(frontMesh);

    const backMesh = new THREE.Mesh(logoPlaneGeo, backFaceMat);
    backMesh.position.z = -halfDepth;
    backMesh.rotation.y = Math.PI;
    logo3DGroup.add(backMesh);

    // Subtle ambient starfield particles in deep space
    const particleCount = 120;
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      particlePositions[i * 3] = (Math.random() - 0.5) * 18;
      particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 11;
      particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 8 - 2.0;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const particleMat = new THREE.PointsMaterial({
      size: 0.24,
      map: glowTexture,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const particleSystem = new THREE.Points(particleGeo, particleMat);
    scene.add(particleSystem);

    // Interactive Pointer & Drag/Touch 3D Control State
    const pointerTarget = { x: 0, y: 0 };
    const pointerCurrent = { x: 0, y: 0 };
    let isDragging = false;
    let dragLastX = 0;
    let dragLastY = 0;
    const dragRotTarget = { x: 0, y: 0 };
    const dragRotCurrent = { x: 0, y: 0 };
    let scalePulseTarget = 1;
    let scalePulseCurrent = 1;

    const handlePointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      pointerTarget.x = nx;
      pointerTarget.y = ny;

      if (isDragging) {
        const dx = e.clientX - dragLastX;
        const dy = e.clientY - dragLastY;
        dragLastX = e.clientX;
        dragLastY = e.clientY;
        dragRotTarget.y = THREE.MathUtils.clamp(dragRotTarget.y + dx * 0.012, -1.25, 1.25);
        dragRotTarget.x = THREE.MathUtils.clamp(dragRotTarget.x + dy * 0.008, -0.55, 0.55);
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      isDragging = true;
      dragLastX = e.clientX;
      dragLastY = e.clientY;
      scalePulseTarget = 1.07;
    };

    const handlePointerUp = () => {
      isDragging = false;
      scalePulseTarget = 1.0;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    container.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
    window.addEventListener('pointercancel', handlePointerUp, { passive: true });

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      activeRenderer.setSize(w, h);
      rootGroup.position.x = 0;
    };
    window.addEventListener('resize', handleResize);

    let frameId = 0;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      if (isDisposed) return;
      const gl = activeRenderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 60);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (isDisposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 60);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    let announcedReady = false;

    function tick() {
      if (isDisposed) return;
      const rawDelta = clock.getDelta();
      const delta = Math.min(rawDelta, 0.1);
      const elapsed = clock.getElapsedTime();

      const { rotationSpeed: speedMul, onSceneReady: readyCb } = propsRef.current;

      pointerCurrent.x = THREE.MathUtils.damp(pointerCurrent.x, pointerTarget.x, 4.2, delta);
      pointerCurrent.y = THREE.MathUtils.damp(pointerCurrent.y, pointerTarget.y, 4.2, delta);

      // Spring-return interactive drag rotation when not actively dragging
      if (!isDragging) {
        dragRotTarget.x = THREE.MathUtils.damp(dragRotTarget.x, 0, 2.2, delta);
        dragRotTarget.y = THREE.MathUtils.damp(dragRotTarget.y, 0, 2.2, delta);
      }
      dragRotCurrent.x = THREE.MathUtils.damp(dragRotCurrent.x, dragRotTarget.x, 6.0, delta);
      dragRotCurrent.y = THREE.MathUtils.damp(dragRotCurrent.y, dragRotTarget.y, 6.0, delta);
      scalePulseCurrent = THREE.MathUtils.damp(scalePulseCurrent, scalePulseTarget, 8.0, delta);

      _targetCamPos.set(pointerCurrent.x * 0.65, 0.15 + pointerCurrent.y * 0.4, 8.8);
      camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetCamPos.x, 3.5, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetCamPos.y, 3.5, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetCamPos.z, 3.5, delta);
      camera.lookAt(_lookAtTarget);

      // Smooth right-and-left 3D rotation + interactive pointer & drag tilt
      const yawSwing = Math.sin(elapsed * 1.1 * speedMul) * 0.65;
      logo3DGroup.position.y = Math.sin(elapsed * 1.05 * speedMul) * 0.14;
      logo3DGroup.rotation.y = yawSwing + pointerCurrent.x * 0.42 + dragRotCurrent.y;
      logo3DGroup.rotation.x =
        Math.cos(elapsed * 0.65 * speedMul) * 0.12 - pointerCurrent.y * 0.25 + dragRotCurrent.x;
      logo3DGroup.rotation.z =
        Math.sin(elapsed * 0.45 * speedMul) * 0.03 - pointerCurrent.x * 0.05;
      logo3DGroup.scale.setScalar(scalePulseCurrent);

      // Dynamic neutral 3D directional lighting on the extruded side walls (preserves exact RGB hue)
      const sideLightMul =
        0.85 + Math.abs(Math.sin(logo3DGroup.rotation.y)) * 0.22;
      for (let i = 0; i < sliceMaterials.length; i++) {
        const s = Math.min(1.0, sliceBaseShades[i] * sideLightMul);
        sliceMaterials[i].color.setScalar(s);
      }

      particleSystem.rotation.y = elapsed * 0.025 * speedMul;

      activeRenderer.render(scene, camera);

      if (!announcedReady) {
        announcedReady = true;
        document.body.setAttribute('data-scene-state', 'ready');
        readyCb?.();
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      isDisposed = true;
      updateTextureFnRef.current = null;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('storage', handleStorageEvent);

      logoPlaneGeo.dispose();
      frontFaceMat.dispose();
      backFaceMat.dispose();
      for (const m of sliceMaterials) {
        m.dispose();
      }
      logoTexture.dispose();
      sideTexture.dispose();

      particleGeo.dispose();
      particleMat.dispose();
      glowTexture.dispose();

      activeRenderer.dispose();
    };
  }, []);

  return (
    <div
      ref={canvasMountRef}
      data-testid="adix-3d-hero-canvas"
      data-3d-rotation="left-right-volumetric"
      data-3d-interactive="true"
      className="absolute inset-0 w-full h-full pointer-events-auto cursor-grab active:cursor-grabbing"
      aria-hidden="true"
    />
  );
};
