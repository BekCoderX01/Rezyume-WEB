import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { ThemeMode } from '../data/profile.ts';

interface ThreeHeroSceneProps {
  readonly theme: ThemeMode;
  readonly ariaLabel: string;
}

function isWebGLAvailable(): boolean {
  try {
    const probe = document.createElement('canvas');
    return Boolean(probe.getContext('webgl2') || probe.getContext('webgl'));
  } catch {
    return false;
  }
}

export function ThreeHeroScene({ theme, ariaLabel }: ThreeHeroSceneProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const colorsRef = useRef<{ primary: number; secondary: number; particle: number }>({
    primary: theme === 'dark' ? 0x38bdf8 : 0x0369a1,
    secondary: theme === 'dark' ? 0x818cf8 : 0x4f46e5,
    particle: theme === 'dark' ? 0x7dd3fc : 0x0ea5e9,
  });

  useEffect(() => {
    colorsRef.current = {
      primary: theme === 'dark' ? 0x38bdf8 : 0x0369a1,
      secondary: theme === 'dark' ? 0x818cf8 : 0x4f46e5,
      particle: theme === 'dark' ? 0x7dd3fc : 0x0ea5e9,
    };
  }, [theme]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) {
      return;
    }

    const syncCanvasDimensions = () => {
      const width = Math.max(container.clientWidth, 1);
      const height = Math.max(container.clientHeight, 1);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      return { width, height, dpr };
    };

    const initialSize = syncCanvasDimensions();

    if (!isWebGLAvailable()) {
      const observer = new ResizeObserver(() => {
        syncCanvasDimensions();
      });
      observer.observe(container);
      return () => {
        observer.disconnect();
      };
    }

    let renderer: THREE.WebGLRenderer | null = null;
    let frameId = 0;

    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(initialSize.dpr);
      renderer.setSize(initialSize.width, initialSize.height, false);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(
        45,
        initialSize.width / initialSize.height,
        0.1,
        100,
      );
      camera.position.z = 5.4;

      const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
      scene.add(ambientLight);

      const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
      keyLight.position.set(4, 5, 5);
      scene.add(keyLight);

      const coreGroup = new THREE.Group();
      scene.add(coreGroup);

      const icoGeo = new THREE.IcosahedronGeometry(1.25, 1);
      const icoMat = new THREE.MeshStandardMaterial({
        color: colorsRef.current.primary,
        wireframe: true,
        transparent: true,
        opacity: 0.82,
      });
      const icoMesh = new THREE.Mesh(icoGeo, icoMat);
      coreGroup.add(icoMesh);

      const innerGeo = new THREE.OctahedronGeometry(0.68, 0);
      const innerMat = new THREE.MeshStandardMaterial({
        color: colorsRef.current.secondary,
        roughness: 0.25,
        metalness: 0.55,
      });
      const innerMesh = new THREE.Mesh(innerGeo, innerMat);
      coreGroup.add(innerMesh);

      const torusGeo = new THREE.TorusGeometry(1.95, 0.032, 16, 90);
      const torusMat = new THREE.MeshStandardMaterial({
        color: colorsRef.current.secondary,
        transparent: true,
        opacity: 0.75,
      });
      const torusMesh = new THREE.Mesh(torusGeo, torusMat);
      torusMesh.rotation.x = Math.PI * 0.34;
      torusMesh.rotation.y = Math.PI * 0.14;
      coreGroup.add(torusMesh);

      const particleCount = 64;
      const positions = new Float32Array(particleCount * 3);
      for (let i = 0; i < particleCount; i += 1) {
        const theta = (i / particleCount) * Math.PI * 2;
        const radius = 2.3 + ((i % 5) * 0.22);
        positions[i * 3] = Math.cos(theta) * radius;
        positions[i * 3 + 1] = Math.sin(theta * 2) * 1.1;
        positions[i * 3 + 2] = Math.sin(theta) * radius;
      }
      const particlesGeo = new THREE.BufferGeometry();
      particlesGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const particlesMat = new THREE.PointsMaterial({
        color: colorsRef.current.particle,
        size: 0.065,
        transparent: true,
        opacity: 0.85,
      });
      const particles = new THREE.Points(particlesGeo, particlesMat);
      scene.add(particles);

      const pointer = { x: 0, y: 0 };
      const handlePointerMove = (event: PointerEvent) => {
        const rect = container.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
          pointer.y = -(((event.clientY - rect.top) / rect.height) * 2 - 1);
        }
      };
      container.addEventListener('pointermove', handlePointerMove, { passive: true });

      const observer = new ResizeObserver(() => {
        if (!renderer) {
          return;
        }
        const { width, height, dpr } = syncCanvasDimensions();
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(dpr);
        renderer.setSize(width, height, false);
      });
      observer.observe(container);

      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      let lastTime = performance.now();

      const animate = (now: number) => {
        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;

        icoMat.color.setHex(colorsRef.current.primary);
        innerMat.color.setHex(colorsRef.current.secondary);
        torusMat.color.setHex(colorsRef.current.secondary);
        particlesMat.color.setHex(colorsRef.current.particle);

        if (!reducedMotion) {
          coreGroup.rotation.y += dt * 0.45;
          coreGroup.rotation.x += (pointer.y * 0.25 - coreGroup.rotation.x) * 0.05;
          coreGroup.rotation.z += (pointer.x * -0.18 - coreGroup.rotation.z) * 0.05;
          innerMesh.rotation.y -= dt * 0.7;
          torusMesh.rotation.z += dt * 0.3;
          particles.rotation.y -= dt * 0.16;
        }

        renderer?.render(scene, camera);
        frameId = window.requestAnimationFrame(animate);
      };

      frameId = window.requestAnimationFrame(animate);

      return () => {
        window.cancelAnimationFrame(frameId);
        observer.disconnect();
        container.removeEventListener('pointermove', handlePointerMove);
        icoGeo.dispose();
        icoMat.dispose();
        innerGeo.dispose();
        innerMat.dispose();
        torusGeo.dispose();
        torusMat.dispose();
        particlesGeo.dispose();
        particlesMat.dispose();
        renderer?.dispose();
      };
    } catch {
      const observer = new ResizeObserver(() => {
        syncCanvasDimensions();
      });
      observer.observe(container);
      return () => {
        window.cancelAnimationFrame(frameId);
        observer.disconnect();
        renderer?.dispose();
      };
    }
  }, []);

  return (
    <div ref={containerRef} className="hero-3d-stage" role="img" aria-label={ariaLabel}>
      <div className="hero-3d-ambient-ring" aria-hidden="true" />
      <div className="hero-3d-ambient-ring hero-3d-ambient-ring--inner" aria-hidden="true" />
      <canvas
        ref={canvasRef}
        data-testid="hero-3d-canvas"
        className="hero-3d-canvas"
        aria-hidden="true"
      />
    </div>
  );
}
