import { useEffect, useRef } from 'react';
import { RainMode } from '../types/denim';

interface RainCanvas3DProps {
  mode: RainMode;
}

interface Drop3D {
  x: number;
  y: number;
  z: number;
  speed: number;
  length: number;
  opacity: number;
  width: number;
}

interface CorridorPortal {
  z: number; // depth 0.12 (near) -> 1.0 (far)
}

const PORTAL_COUNT = 8;
const MAX_DROPS_NORMAL = 110;
const MAX_DROPS_SUBTLE = 45;

export function RainCanvas3D({ mode }: RainCanvas3DProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const modeRef = useRef<RainMode>(mode);
  const resumeLoopRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    modeRef.current = mode;
    resumeLoopRef.current?.();
  }, [mode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let prefersReduced = reducedMotionQuery.matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    // Cap DPR at 1.5 for ultra-fast GPU rasterization across retina/mobile displays
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    let targetPx = 0;
    let targetPy = 0;
    let currentPx = 0;
    let currentPy = 0;

    const handlePointerMove = (e: PointerEvent) => {
      if (width <= 0 || height <= 0) return;
      targetPx = (e.clientX / width - 0.5) * 2;
      targetPy = (e.clientY / height - 0.5) * 2;
    };

    const handleOrientation = (e: DeviceOrientationEvent) => {
      if (typeof e.gamma === 'number' && typeof e.beta === 'number') {
        targetPx = Math.max(-1, Math.min(1, e.gamma / 30));
        targetPy = Math.max(-1, Math.min(1, (e.beta - 45) / 30));
      }
    };

    // Initialize equally spaced 3D corridor portals
    const portals: CorridorPortal[] = Array.from({ length: PORTAL_COUNT }, (_, idx) => ({
      z: 0.14 + (idx / PORTAL_COUNT) * 0.86,
    }));

    const spawnDrop = (randomY: boolean): Drop3D => {
      const z = 0.18 + Math.random() * 0.82;
      return {
        x: (Math.random() - 0.5) * 1.5,
        y: randomY ? (Math.random() - 0.5) * 1.4 : -0.75 - Math.random() * 0.2,
        z,
        speed: 0.78 + Math.random() * 0.42,
        length: 22 + Math.random() * 28,
        opacity: 0.3 + Math.random() * 0.5,
        width: 0.8 + Math.random() * 1.0,
      };
    };

    const drops: Drop3D[] = Array.from({ length: MAX_DROPS_NORMAL }, () => spawnDrop(true));

    let lastTime = performance.now();
    let rafId = 0;

    const drawRunwayCorridor = (
      vpX: number,
      vpY: number,
      dt: number,
      animateCorridor: boolean,
      speedScale: number
    ) => {
      const floorWidthNear = Math.max(width * 0.78, 520);
      const aisleHalfNear = floorWidthNear * 0.5;
      const aisleHalfFar = Math.max(width * 0.045, 36);
      const corridorHalfW = Math.max(width * 0.62, 460);
      const ceilingHalfH = height * 0.48;
      const floorHalfH = height * 0.58;

      // 1. Central Vanishing Light Core (End of Runway Horizon)
      const horizonGlow = ctx.createRadialGradient(
        vpX,
        vpY,
        4,
        vpX,
        vpY,
        Math.max(width, height) * 0.42
      );
      horizonGlow.addColorStop(0, 'rgba(207, 250, 254, 0.34)');
      horizonGlow.addColorStop(0.22, 'rgba(34, 211, 238, 0.18)');
      horizonGlow.addColorStop(0.55, 'rgba(8, 145, 178, 0.06)');
      horizonGlow.addColorStop(1, 'rgba(2, 6, 18, 0)');
      ctx.fillStyle = horizonGlow;
      ctx.fillRect(0, 0, width, height);

      // 2. Glossy Runway Catwalk Floor (Reflective Glass Aisle)
      const floorGrad = ctx.createLinearGradient(vpX, vpY, vpX, height);
      floorGrad.addColorStop(0, 'rgba(34, 211, 238, 0.16)');
      floorGrad.addColorStop(0.3, 'rgba(8, 47, 73, 0.32)');
      floorGrad.addColorStop(0.75, 'rgba(4, 14, 32, 0.56)');
      floorGrad.addColorStop(1, 'rgba(2, 6, 18, 0.82)');

      ctx.fillStyle = floorGrad;
      ctx.beginPath();
      ctx.moveTo(vpX - aisleHalfFar, vpY);
      ctx.lineTo(vpX + aisleHalfFar, vpY);
      ctx.lineTo(vpX + aisleHalfNear, height);
      ctx.lineTo(vpX - aisleHalfNear, height);
      ctx.closePath();
      ctx.fill();

      // Subtle central runway reflection sheen
      const centerBeam = ctx.createLinearGradient(vpX, vpY, vpX, height);
      centerBeam.addColorStop(0, 'rgba(207, 250, 254, 0.22)');
      centerBeam.addColorStop(0.45, 'rgba(34, 211, 238, 0.08)');
      centerBeam.addColorStop(1, 'rgba(34, 211, 238, 0)');
      ctx.fillStyle = centerBeam;
      ctx.beginPath();
      ctx.moveTo(vpX - aisleHalfFar * 0.45, vpY);
      ctx.lineTo(vpX + aisleHalfFar * 0.45, vpY);
      ctx.lineTo(vpX + aisleHalfNear * 0.32, height);
      ctx.lineTo(vpX - aisleHalfNear * 0.32, height);
      ctx.closePath();
      ctx.fill();

      // 3. Converging Glowing Runway Edge Light Rails
      const railGradL = ctx.createLinearGradient(vpX - aisleHalfFar, vpY, vpX - aisleHalfNear, height);
      railGradL.addColorStop(0, 'rgba(207, 250, 254, 0.25)');
      railGradL.addColorStop(0.5, 'rgba(34, 211, 238, 0.65)');
      railGradL.addColorStop(1, 'rgba(34, 211, 238, 0.9)');

      ctx.strokeStyle = railGradL;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(vpX - aisleHalfFar, vpY);
      ctx.lineTo(vpX - aisleHalfNear, height);
      ctx.moveTo(vpX + aisleHalfFar, vpY);
      ctx.lineTo(vpX + aisleHalfNear, height);
      ctx.stroke();

      // Secondary outer corridor floor lines
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.16)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(vpX - aisleHalfFar * 1.4, vpY);
      ctx.lineTo(vpX - aisleHalfNear * 1.38, height);
      ctx.moveTo(vpX + aisleHalfFar * 1.4, vpY);
      ctx.lineTo(vpX + aisleHalfNear * 1.38, height);
      ctx.stroke();

      // Overhead ceiling perspective guide beams
      ctx.strokeStyle = 'rgba(165, 243, 252, 0.12)';
      ctx.beginPath();
      ctx.moveTo(vpX - aisleHalfFar, vpY);
      ctx.lineTo(vpX - corridorHalfW, 0);
      ctx.moveTo(vpX + aisleHalfFar, vpY);
      ctx.lineTo(vpX + corridorHalfW, 0);
      ctx.stroke();

      // 4. Advance and Render 3D Corridor Light & Glass Portals (Sorted Far -> Near in-place)
      if (animateCorridor) {
        for (let i = 0; i < portals.length; i++) {
          portals[i].z -= dt * 0.14 * speedScale;
          if (portals[i].z < 0.1) {
            portals[i].z += 0.9;
          }
        }
      }

      portals.sort((a, b) => b.z - a.z);

      for (let i = 0; i < portals.length; i++) {
        const z = portals[i].z;
        const t = 1 - z; // 0 = far horizon, 1 = near foreground
        const persp = Math.pow(t, 1.35);

        const xOffset = aisleHalfFar + (corridorHalfW - aisleHalfFar) * persp;
        const leftX = vpX - xOffset;
        const rightX = vpX + xOffset;
        const topY = vpY - ceilingHalfH * persp;
        const bottomY = vpY + floorHalfH * persp;

        const fade = Math.sin(Math.min(1, Math.max(0, t)) * Math.PI) * 0.95 + 0.05;
        const pillarWidth = Math.max(2, 18 * persp);
        const alpha = (0.12 + 0.42 * persp) * fade;

        // Overhead luminous light bar spanning the corridor ceiling
        const archGrad = ctx.createLinearGradient(leftX, topY, rightX, topY);
        archGrad.addColorStop(0, `rgba(34, 211, 238, ${(alpha * 0.6).toFixed(3)})`);
        archGrad.addColorStop(0.5, `rgba(207, 250, 254, ${(alpha * 0.95).toFixed(3)})`);
        archGrad.addColorStop(1, `rgba(34, 211, 238, ${(alpha * 0.6).toFixed(3)})`);

        ctx.strokeStyle = archGrad;
        ctx.lineWidth = Math.max(1, 2.4 * persp);
        ctx.beginPath();
        ctx.moveTo(leftX, topY);
        ctx.lineTo(rightX, topY);
        ctx.stroke();

        // Downward spotlight volumetric cone from each overhead light bar
        if (persp > 0.15) {
          const coneGrad = ctx.createLinearGradient(vpX, topY, vpX, bottomY);
          coneGrad.addColorStop(0, `rgba(165, 243, 252, ${(alpha * 0.11).toFixed(3)})`);
          coneGrad.addColorStop(0.65, `rgba(34, 211, 238, ${(alpha * 0.04).toFixed(3)})`);
          coneGrad.addColorStop(1, 'rgba(34, 211, 238, 0)');
          ctx.fillStyle = coneGrad;
          ctx.beginPath();
          ctx.moveTo(vpX - xOffset * 0.35, topY);
          ctx.lineTo(vpX + xOffset * 0.35, topY);
          ctx.lineTo(vpX + xOffset * 0.68, bottomY);
          ctx.lineTo(vpX - xOffset * 0.68, bottomY);
          ctx.closePath();
          ctx.fill();
        }

        // Translucent Crystal Glass Pillars on Left & Right Walls
        ctx.fillStyle = `rgba(14, 116, 144, ${(alpha * 0.22).toFixed(3)})`;
        ctx.fillRect(leftX - pillarWidth * 0.5, topY, pillarWidth, bottomY - topY);
        ctx.fillRect(rightX - pillarWidth * 0.5, topY, pillarWidth, bottomY - topY);

        // Crisp luminous cyan inner edge of crystal glass pillars
        ctx.strokeStyle = `rgba(165, 243, 252, ${(alpha * 0.82).toFixed(3)})`;
        ctx.lineWidth = Math.max(0.8, 1.5 * persp);
        ctx.beginPath();
        ctx.moveTo(leftX + pillarWidth * 0.5, topY);
        ctx.lineTo(leftX + pillarWidth * 0.5, bottomY);
        ctx.moveTo(rightX - pillarWidth * 0.5, topY);
        ctx.lineTo(rightX - pillarWidth * 0.5, bottomY);
        ctx.stroke();

        // Runway floor cross-beam reflection
        const floorLineAlpha = alpha * 0.36;
        ctx.strokeStyle = `rgba(34, 211, 238, ${floorLineAlpha.toFixed(3)})`;
        ctx.lineWidth = Math.max(0.6, 1.2 * persp);
        ctx.beginPath();
        ctx.moveTo(vpX - (aisleHalfFar + (aisleHalfNear - aisleHalfFar) * persp), bottomY);
        ctx.lineTo(vpX + (aisleHalfFar + (aisleHalfNear - aisleHalfFar) * persp), bottomY);
        ctx.stroke();
      }
    };

    const renderFrame = (now: number) => {
      rafId = 0;
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const dt = Math.min(rawDt, 0.05);

      const activeMode = prefersReduced ? 'paused' : modeRef.current;

      currentPx += (targetPx - currentPx) * 0.055;
      currentPy += (targetPy - currentPy) * 0.055;

      ctx.clearRect(0, 0, width, height);

      const vpX = width * 0.5 - currentPx * 36;
      const vpY = height * 0.42 - currentPy * 18;

      const isAnimated = activeMode !== 'paused' && !document.hidden;
      const speedScale = activeMode === 'subtle' ? 0.6 : 1.0;

      // Render 3D Runway Corridor & Light Pillars
      drawRunwayCorridor(vpX, vpY, dt, isAnimated, speedScale);

      // Overlay crisp 3D Crystal Raindrops
      if (isAnimated) {
        const activeCount = activeMode === 'subtle' ? MAX_DROPS_SUBTLE : MAX_DROPS_NORMAL;
        const cx = width * 0.5;
        const cy = height * 0.5;
        const fov = Math.max(width, height) * 0.68;

        ctx.lineCap = 'round';

        for (let i = 0; i < activeCount; i++) {
          const drop = drops[i];
          const depthSpeed = (1.15 - drop.z * 0.55) * drop.speed * speedScale;
          drop.y += depthSpeed * dt * 1.15;
          drop.z -= dt * 0.03 * speedScale;

          if (drop.z < 0.14 || drop.y > 0.82) {
            drops[i] = spawnDrop(false);
            continue;
          }

          const invZ = 1 / drop.z;
          const screenX = cx + drop.x * fov * invZ * 0.6 - currentPx * 32 * (1.1 - drop.z);
          const screenY = cy + drop.y * fov * invZ * 0.6 - currentPy * 20 * (1.1 - drop.z);

          if (screenX < -60 || screenX > width + 60 || screenY < -100 || screenY > height + 100) {
            continue;
          }

          const projectedLen = drop.length * invZ * 0.48;
          const projectedWidth = Math.max(0.55, drop.width * invZ * 0.36);
          const alpha =
            drop.opacity * Math.min(1, (1.1 - drop.z) * 0.78) * (activeMode === 'subtle' ? 0.55 : 0.85);

          const grad = ctx.createLinearGradient(screenX, screenY - projectedLen, screenX, screenY);
          grad.addColorStop(0, 'rgba(34, 211, 238, 0)');
          grad.addColorStop(0.65, `rgba(34, 211, 238, ${(alpha * 0.32).toFixed(3)})`);
          grad.addColorStop(1, `rgba(207, 250, 254, ${(alpha * 0.85).toFixed(3)})`);

          ctx.strokeStyle = grad;
          ctx.lineWidth = projectedWidth;
          ctx.beginPath();
          ctx.moveTo(screenX, screenY - projectedLen);
          ctx.lineTo(screenX, screenY);
          ctx.stroke();

          if (drop.z < 0.38) {
            const beadR = Math.max(1.0, projectedWidth * 1.1);
            ctx.fillStyle = `rgba(207, 250, 254, ${(alpha * 0.8).toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(screenX, screenY, beadR, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      if (isAnimated) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const startOrRedraw = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lastTime = performance.now();
      rafId = requestAnimationFrame(renderFrame);
    };

    resumeLoopRef.current = startOrRedraw;

    const handleResize = () => {
      resize();
      startOrRedraw();
    };

    const handleVisibilityChange = () => {
      if (!document.hidden) {
        startOrRedraw();
      } else if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const handleReducedMotionChange = (e: MediaQueryListEvent) => {
      prefersReduced = e.matches;
      startOrRedraw();
    };

    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('deviceorientation', handleOrientation, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);
    reducedMotionQuery.addEventListener('change', handleReducedMotionChange);

    startOrRedraw();

    return () => {
      resumeLoopRef.current = null;
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('deviceorientation', handleOrientation);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      reducedMotionQuery.removeEventListener('change', handleReducedMotionChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
