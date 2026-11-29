import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { isValidLogoDataUrl, LOGO_STORAGE_KEY } from '../utils/agencyLogic';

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
 * Draws the saved transparent logo from localStorage (or the default transparent ADIX logo if none is uploaded)
 * onto the RGBA canvas with 100% transparent background and exact aspect-ratio preservation.
 */
function paintTransparentLogoCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement | null
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const size = canvas.width;
  ctx.clearRect(0, 0, size, size);

  if (img && img.complete && img.naturalWidth > 0 && img.naturalHeight > 0) {
    const padding = size * 0.08;
    const maxDim = size - padding * 2;
    const scale = Math.min(maxDim / img.naturalWidth, maxDim / img.naturalHeight);
    const drawW = img.naturalWidth * scale;
    const drawH = img.naturalHeight * scale;
    const dx = (size - drawW) * 0.5;
    const dy = (size - drawH) * 0.5;

    ctx.drawImage(img, dx, dy, drawW, drawH);
    return;
  }

  // Fallback transparent ADIX wordmark when no custom logo is stored in localStorage
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const grad = ctx.createLinearGradient(size * 0.2, size * 0.3, size * 0.8, size * 0.7);
  grad.addColorStop(0, '#38BDF8');
  grad.addColorStop(0.55, '#F97316');
  grad.addColorStop(1, '#EF4444');

  ctx.font = '900 180px Cairo, sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('ADI', size * 0.41, size * 0.46);

  ctx.fillStyle = grad;
  ctx.fillText('X', size * 0.71, size * 0.46);

  ctx.font = '700 54px Cairo, sans-serif';
  ctx.fillStyle = '#D4AF37';
  ctx.fillText('M E D I A', size * 0.5, size * 0.64);
  ctx.restore();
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
    let resolvedUrl: string | null = null;
    if (isValidLogoDataUrl(logoDataUrl)) {
      resolvedUrl = logoDataUrl;
    } else {
      try {
        const stored = window.localStorage.getItem(LOGO_STORAGE_KEY);
        if (isValidLogoDataUrl(stored)) {
          resolvedUrl = stored;
        }
      } catch {
        resolvedUrl = null;
      }
    }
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
    let logoTextureRef: THREE.CanvasTexture | null = null;
    let isDisposed = false;

    const loadLogoDataUrlIntoTexture = (url: string | null) => {
      if (isDisposed) return;
      if (!url || !isValidLogoDataUrl(url)) {
        paintTransparentLogoCanvas(logoCanvas, null);
        if (logoTextureRef) {
          logoTextureRef.needsUpdate = true;
        }
        container.setAttribute('data-3d-logo-source', 'default-transparent');
        return;
      }

      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        if (isDisposed) return;
        paintTransparentLogoCanvas(logoCanvas, img);
        if (logoTextureRef) {
          logoTextureRef.needsUpdate = true;
        }
        container.setAttribute('data-3d-logo-source', 'custom-localstorage');
      };
      img.onerror = () => {
        if (isDisposed) return;
        paintTransparentLogoCanvas(logoCanvas, null);
        if (logoTextureRef) {
          logoTextureRef.needsUpdate = true;
        }
        container.setAttribute('data-3d-logo-source', 'default-transparent');
      };
      img.src = url;
    };

    updateTextureFnRef.current = loadLogoDataUrlIntoTexture;

    const initialLogoUrl = (() => {
      if (isValidLogoDataUrl(propsRef.current.logoDataUrl)) {
        return propsRef.current.logoDataUrl;
      }
      try {
        const stored = window.localStorage.getItem(LOGO_STORAGE_KEY);
        return isValidLogoDataUrl(stored) ? stored : null;
      } catch {
        return null;
      }
    })();

    paintTransparentLogoCanvas(logoCanvas, null);
    loadLogoDataUrlIntoTexture(initialLogoUrl);

    const handleStorageEvent = (e: StorageEvent) => {
      if (e.key === LOGO_STORAGE_KEY) {
        loadLogoDataUrlIntoTexture(isValidLogoDataUrl(e.newValue) ? e.newValue : null);
      }
    };
    window.addEventListener('storage', handleStorageEvent);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050914);
    scene.fog = new THREE.FogExp2(0x050914, 0.028);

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
        const yawCos = Math.cos(Math.sin(elapsed * 0.45 * speedMul) * 0.5);
        ctx.scale(yawCos, 1);
        ctx.drawImage(logoCanvas, -140, -140, 280, 280);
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
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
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

    // Studio lighting rig
    const hemiLight = new THREE.HemisphereLight(0x7dd3fc, 0x050914, 2.4);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 3.2);
    keyLight.position.set(5, 6, 8);
    scene.add(keyLight);

    const rimBlueLight = new THREE.PointLight(0x38bdf8, 30, 24);
    rimBlueLight.position.set(-5.0, 2.5, 5.0);
    scene.add(rimBlueLight);

    const rimOrangeLight = new THREE.PointLight(0xf97316, 30, 24);
    rimOrangeLight.position.set(3.5, -2.2, 5.0);
    scene.add(rimOrangeLight);

    // Master Root Group: centered horizontally and raised up to the top of the Hero section
    const rootGroup = new THREE.Group();
    rootGroup.position.x = 0;
    rootGroup.position.y = 1.48;
    scene.add(rootGroup);

    // True Volumetric 3D Multi-Slice Extruded Logo Sculpture
    // Preserves the exact saved transparent logo shape while giving it solid 3D depth, metallic rim bevels, and 3D presence
    const logo3DGroup = new THREE.Group();
    rootGroup.add(logo3DGroup);

    const logoPlaneGeo = new THREE.PlaneGeometry(3.2, 3.2);

    // Front crisp face
    const frontFaceMat = new THREE.MeshBasicMaterial({
      map: logoTexture,
      transparent: true,
      alphaTest: 0.03,
      depthWrite: true,
      side: THREE.FrontSide,
    });

    // Back crisp face
    const backFaceMat = new THREE.MeshBasicMaterial({
      map: logoTexture,
      transparent: true,
      alphaTest: 0.03,
      depthWrite: true,
      side: THREE.FrontSide,
    });

    // Volumetric 3D extruded depth slices between front and back
    const depthSliceCount = 24;
    const totalDepth = 0.36;
    const halfDepth = totalDepth / 2;
    const sliceMaterials: THREE.MeshBasicMaterial[] = [];

    for (let i = 1; i < depthSliceCount - 1; i++) {
      const t = i / (depthSliceCount - 1); // 0..1 across depth
      const zPos = -halfDepth + t * totalDepth;

      // Subtle metallic blue-to-orange depth rim tint along the 3D extrusion edge
      const sliceColor = new THREE.Color().lerpColors(
        new THREE.Color(0x0ea5e9),
        new THREE.Color(0xf97316),
        t
      );
      // Darken inner core slightly for realistic 3D bevel contrast
      const edgeHighlight = Math.abs(t - 0.5) * 2;
      sliceColor.multiplyScalar(0.42 + edgeHighlight * 0.45);

      const sliceMat = new THREE.MeshBasicMaterial({
        map: logoTexture,
        color: sliceColor,
        transparent: true,
        alphaTest: 0.12,
        depthWrite: true,
        side: THREE.DoubleSide,
      });
      sliceMaterials.push(sliceMat);

      const sliceMesh = new THREE.Mesh(logoPlaneGeo, sliceMat);
      sliceMesh.position.z = zPos;
      // Slight bevel expansion on middle slices for authentic 3D relief thickness
      const bevelScale = 1.0 + Math.sin(t * Math.PI) * 0.012;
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

    // Subtle ambient starfield particles in deep space (no floor, no rings, no crystal stones)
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

    // Mouse Parallax Tracking
    const pointerTarget = { x: 0, y: 0 };
    const pointerCurrent = { x: 0, y: 0 };

    const handlePointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      pointerTarget.x = nx;
      pointerTarget.y = ny;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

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

      pointerCurrent.x = THREE.MathUtils.damp(pointerCurrent.x, pointerTarget.x, 3.5, delta);
      pointerCurrent.y = THREE.MathUtils.damp(pointerCurrent.y, pointerTarget.y, 3.5, delta);

      _targetCamPos.set(pointerCurrent.x * 0.85, 0.15 + pointerCurrent.y * 0.55, 8.8);
      camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetCamPos.x, 3.5, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetCamPos.y, 3.5, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetCamPos.z, 3.5, delta);
      camera.lookAt(_lookAtTarget);

      // Slow, smooth, professional 3D floating and 3D rotation of the volumetric logo
      logo3DGroup.position.y = Math.sin(elapsed * 0.85 * speedMul) * 0.2;
      logo3DGroup.rotation.y =
        Math.sin(elapsed * 0.48 * speedMul) * 0.52 + pointerCurrent.x * 0.35;
      logo3DGroup.rotation.x =
        Math.cos(elapsed * 0.38 * speedMul) * 0.14 - pointerCurrent.y * 0.2;
      logo3DGroup.rotation.z = Math.sin(elapsed * 0.3 * speedMul) * 0.04;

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
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('storage', handleStorageEvent);

      logoPlaneGeo.dispose();
      frontFaceMat.dispose();
      backFaceMat.dispose();
      for (const m of sliceMaterials) {
        m.dispose();
      }
      logoTexture.dispose();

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
      className="absolute inset-0 w-full h-full pointer-events-none"
      aria-hidden="true"
    />
  );
};
