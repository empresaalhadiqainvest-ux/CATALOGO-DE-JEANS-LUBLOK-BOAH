import { useEffect, useRef } from 'react';
import { RainMode } from '../types/denim';

interface RainCanvas3DProps {
  mode: RainMode;
}

interface LightMote3D {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  radius: number;
  opacity: number;
  phase: number;
}

interface CorridorPortal {
  z: number; // depth 0.12 (near) -> 1.0 (far)
}

const PORTAL_COUNT = 8;
const MAX_MOTES_NORMAL = 64;
const MAX_MOTES_SUBTLE = 28;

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

    // Initialize equally spaced 3D runway portals
    const portals: CorridorPortal[] = Array.from({ length: PORTAL_COUNT }, (_, idx) => ({
      z: 0.14 + (idx / PORTAL_COUNT) * 0.86,
    }));

    // Floating runway spotlight dust / soft bokeh motes (replaces raindrops)
    const spawnMote = (): LightMote3D => {
      const z = 0.2 + Math.random() * 0.8;
      return {
        x: (Math.random() - 0.5) * 1.4,
        y: (Math.random() - 0.5) * 1.1,
        z,
        vx: (Math.random() - 0.5) * 0.05,
        vy: -0.025 - Math.random() * 0.04,
        radius: 1.6 + Math.random() * 2.8,
        opacity: 0.25 + Math.random() * 0.48,
        phase: Math.random() * Math.PI * 2,
      };
    };

    const motes: LightMote3D[] = Array.from({ length: MAX_MOTES_NORMAL }, spawnMote);

    let lastTime = performance.now();
    let elapsed = 0;
    let rafId = 0;

    const drawSweepingSpotlights = (
      vpX: number,
      vpY: number,
      intensity: number
    ) => {
      // Left & right high-fashion runway stage beams sweeping across the catwalk
      const sweepLeft = Math.sin(elapsed * 0.55) * width * 0.16;
      const sweepRight = Math.cos(elapsed * 0.45) * width * 0.16;

      const beams = [
        {
          originX: width * 0.22 - currentPx * 24,
          originY: -height * 0.06,
          targetX: vpX + sweepLeft,
          targetY: height * 1.04,
          spread: Math.max(width * 0.22, 180),
          alpha: 0.16 * intensity,
        },
        {
          originX: width * 0.78 - currentPx * 24,
          originY: -height * 0.06,
          targetX: vpX + sweepRight,
          targetY: height * 1.04,
          spread: Math.max(width * 0.22, 180),
          alpha: 0.16 * intensity,
        },
        {
          originX: vpX,
          originY: -height * 0.08,
          targetX: vpX + Math.sin(elapsed * 0.35) * width * 0.06,
          targetY: height * 1.06,
          spread: Math.max(width * 0.26, 220),
          alpha: 0.13 * intensity,
        },
      ];

      for (let i = 0; i < beams.length; i++) {
        const b = beams[i];
        const beamGrad = ctx.createLinearGradient(b.originX, b.originY, b.targetX, b.targetY);
        beamGrad.addColorStop(0, `rgba(224, 247, 255, ${(b.alpha * 1.3).toFixed(3)})`);
        beamGrad.addColorStop(0.35, `rgba(34, 211, 238, ${b.alpha.toFixed(3)})`);
        beamGrad.addColorStop(0.78, `rgba(8, 145, 178, ${(b.alpha * 0.35).toFixed(3)})`);
        beamGrad.addColorStop(1, 'rgba(2, 6, 18, 0)');

        ctx.fillStyle = beamGrad;
        ctx.beginPath();
        ctx.moveTo(b.originX - 18, b.originY);
        ctx.lineTo(b.originX + 18, b.originY);
        ctx.lineTo(b.targetX + b.spread, b.targetY);
        ctx.lineTo(b.targetX - b.spread, b.targetY);
        ctx.closePath();
        ctx.fill();
      }

      // Soft illuminated runway floor pool where spotlights converge
      const floorPool = ctx.createRadialGradient(
        vpX + Math.sin(elapsed * 0.4) * 38,
        height * 0.78,
        12,
        vpX,
        height * 0.8,
        Math.max(width * 0.44, 300)
      );
      floorPool.addColorStop(0, `rgba(207, 250, 254, ${(0.18 * intensity).toFixed(3)})`);
      floorPool.addColorStop(0.42, `rgba(34, 211, 238, ${(0.09 * intensity).toFixed(3)})`);
      floorPool.addColorStop(1, 'rgba(2, 6, 18, 0)');
      ctx.fillStyle = floorPool;
      ctx.fillRect(0, vpY, width, height - vpY);
    };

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

      // 1. Central Vanishing Stage Light Core (End of Runway Horizon)
      const horizonGlow = ctx.createRadialGradient(
        vpX,
        vpY,
        4,
        vpX,
        vpY,
        Math.max(width, height) * 0.45
      );
      horizonGlow.addColorStop(0, 'rgba(224, 247, 255, 0.42)');
      horizonGlow.addColorStop(0.2, 'rgba(34, 211, 238, 0.22)');
      horizonGlow.addColorStop(0.55, 'rgba(8, 145, 178, 0.08)');
      horizonGlow.addColorStop(1, 'rgba(2, 6, 18, 0)');
      ctx.fillStyle = horizonGlow;
      ctx.fillRect(0, 0, width, height);

      // 2. Glossy Runway Catwalk Floor (Reflective Glass Aisle)
      const floorGrad = ctx.createLinearGradient(vpX, vpY, vpX, height);
      floorGrad.addColorStop(0, 'rgba(34, 211, 238, 0.2)');
      floorGrad.addColorStop(0.32, 'rgba(8, 47, 73, 0.34)');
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

      // Central catwalk spotlight reflection beam
      const centerBeam = ctx.createLinearGradient(vpX, vpY, vpX, height);
      centerBeam.addColorStop(0, 'rgba(224, 247, 255, 0.3)');
      centerBeam.addColorStop(0.45, 'rgba(34, 211, 238, 0.12)');
      centerBeam.addColorStop(1, 'rgba(34, 211, 238, 0.02)');
      ctx.fillStyle = centerBeam;
      ctx.beginPath();
      ctx.moveTo(vpX - aisleHalfFar * 0.48, vpY);
      ctx.lineTo(vpX + aisleHalfFar * 0.48, vpY);
      ctx.lineTo(vpX + aisleHalfNear * 0.34, height);
      ctx.lineTo(vpX - aisleHalfNear * 0.34, height);
      ctx.closePath();
      ctx.fill();

      // 3. Converging Glowing Runway Edge Light Rails
      const railGrad = ctx.createLinearGradient(vpX - aisleHalfFar, vpY, vpX - aisleHalfNear, height);
      railGrad.addColorStop(0, 'rgba(207, 250, 254, 0.3)');
      railGrad.addColorStop(0.5, 'rgba(34, 211, 238, 0.72)');
      railGrad.addColorStop(1, 'rgba(34, 211, 238, 0.95)');

      ctx.strokeStyle = railGrad;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(vpX - aisleHalfFar, vpY);
      ctx.lineTo(vpX - aisleHalfNear, height);
      ctx.moveTo(vpX + aisleHalfFar, vpY);
      ctx.lineTo(vpX + aisleHalfNear, height);
      ctx.stroke();

      // Secondary outer runway track lines
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.18)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(vpX - aisleHalfFar * 1.4, vpY);
      ctx.lineTo(vpX - aisleHalfNear * 1.38, height);
      ctx.moveTo(vpX + aisleHalfFar * 1.4, vpY);
      ctx.lineTo(vpX + aisleHalfNear * 1.38, height);
      ctx.stroke();

      // Overhead ceiling perspective guide beams
      ctx.strokeStyle = 'rgba(165, 243, 252, 0.14)';
      ctx.beginPath();
      ctx.moveTo(vpX - aisleHalfFar, vpY);
      ctx.lineTo(vpX - corridorHalfW, 0);
      ctx.moveTo(vpX + aisleHalfFar, vpY);
      ctx.lineTo(vpX + corridorHalfW, 0);
      ctx.stroke();

      // 4. Advance and Render 3D Runway Light Arches & Floor Guide Lamps (Sorted Far -> Near)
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
        const alpha = (0.14 + 0.45 * persp) * fade;

        // Overhead luminous stage light bar spanning the runway ceiling
        const archGrad = ctx.createLinearGradient(leftX, topY, rightX, topY);
        archGrad.addColorStop(0, `rgba(34, 211, 238, ${(alpha * 0.65).toFixed(3)})`);
        archGrad.addColorStop(0.5, `rgba(224, 247, 255, ${(alpha * 1.0).toFixed(3)})`);
        archGrad.addColorStop(1, `rgba(34, 211, 238, ${(alpha * 0.65).toFixed(3)})`);

        ctx.strokeStyle = archGrad;
        ctx.lineWidth = Math.max(1.1, 2.8 * persp);
        ctx.beginPath();
        ctx.moveTo(leftX, topY);
        ctx.lineTo(rightX, topY);
        ctx.stroke();

        // Downward spotlight cone from each overhead light truss
        if (persp > 0.12) {
          const coneGrad = ctx.createLinearGradient(vpX, topY, vpX, bottomY);
          coneGrad.addColorStop(0, `rgba(207, 250, 254, ${(alpha * 0.16).toFixed(3)})`);
          coneGrad.addColorStop(0.65, `rgba(34, 211, 238, ${(alpha * 0.06).toFixed(3)})`);
          coneGrad.addColorStop(1, 'rgba(34, 211, 238, 0)');
          ctx.fillStyle = coneGrad;
          ctx.beginPath();
          ctx.moveTo(vpX - xOffset * 0.36, topY);
          ctx.lineTo(vpX + xOffset * 0.36, topY);
          ctx.lineTo(vpX + xOffset * 0.72, bottomY);
          ctx.lineTo(vpX - xOffset * 0.72, bottomY);
          ctx.closePath();
          ctx.fill();
        }

        // Translucent Crystal Glass Light Pillars on Left & Right Walls
        ctx.fillStyle = `rgba(14, 116, 144, ${(alpha * 0.24).toFixed(3)})`;
        ctx.fillRect(leftX - pillarWidth * 0.5, topY, pillarWidth, bottomY - topY);
        ctx.fillRect(rightX - pillarWidth * 0.5, topY, pillarWidth, bottomY - topY);

        // Crisp luminous cyan inner edge of crystal light pillars
        ctx.strokeStyle = `rgba(165, 243, 252, ${(alpha * 0.85).toFixed(3)})`;
        ctx.lineWidth = Math.max(0.8, 1.5 * persp);
        ctx.beginPath();
        ctx.moveTo(leftX + pillarWidth * 0.5, topY);
        ctx.lineTo(leftX + pillarWidth * 0.5, bottomY);
        ctx.moveTo(rightX - pillarWidth * 0.5, topY);
        ctx.lineTo(rightX - pillarWidth * 0.5, bottomY);
        ctx.stroke();

        // Runway floor cross-beam reflection & glowing side guide lamps
        const floorHalf = aisleHalfFar + (aisleHalfNear - aisleHalfFar) * persp;
        const floorLineAlpha = alpha * 0.42;
        ctx.strokeStyle = `rgba(34, 211, 238, ${floorLineAlpha.toFixed(3)})`;
        ctx.lineWidth = Math.max(0.6, 1.3 * persp);
        ctx.beginPath();
        ctx.moveTo(vpX - floorHalf, bottomY);
        ctx.lineTo(vpX + floorHalf, bottomY);
        ctx.stroke();

        // Side runway guide bulbs along floor rails
        const lampRadius = Math.max(1.2, 3.2 * persp);
        ctx.fillStyle = `rgba(224, 247, 255, ${Math.min(0.95, alpha * 1.15).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(vpX - floorHalf, bottomY, lampRadius, 0, Math.PI * 2);
        ctx.arc(vpX + floorHalf, bottomY, lampRadius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const renderFrame = (now: number) => {
      rafId = 0;
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const dt = Math.min(rawDt, 0.05);

      const activeMode = prefersReduced ? 'paused' : modeRef.current;
      const isAnimated = activeMode !== 'paused' && !document.hidden;
      const speedScale = activeMode === 'subtle' ? 0.55 : 1.0;

      if (isAnimated) {
        elapsed += dt * speedScale;
      }

      currentPx += (targetPx - currentPx) * 0.055;
      currentPy += (targetPy - currentPy) * 0.055;

      ctx.clearRect(0, 0, width, height);

      const vpX = width * 0.5 - currentPx * 36;
      const vpY = height * 0.42 - currentPy * 18;

      // 1. Render 3D Runway Corridor & Advancing Floor Guide Lights
      drawRunwayCorridor(vpX, vpY, dt, isAnimated, speedScale);

      // 2. Render Sweeping Fashion Runway Spotlights
      const spotlightIntensity = activeMode === 'paused' ? 0.65 : activeMode === 'subtle' ? 0.72 : 1.0;
      drawSweepingSpotlights(vpX, vpY, spotlightIntensity);

      // 3. Render Soft Shimmering Stage Light Dust / Bokeh Motes
      if (isAnimated) {
        const activeCount = activeMode === 'subtle' ? MAX_MOTES_SUBTLE : MAX_MOTES_NORMAL;
        const cx = width * 0.5;
        const cy = height * 0.5;
        const fov = Math.max(width, height) * 0.68;

        for (let i = 0; i < activeCount; i++) {
          const mote = motes[i];
          mote.x += mote.vx * dt * speedScale;
          mote.y += mote.vy * dt * speedScale;
          mote.z -= dt * 0.028 * speedScale;
          mote.phase += dt * 2.2 * speedScale;

          if (mote.z < 0.16 || mote.y < -0.75 || Math.abs(mote.x) > 0.95) {
            motes[i] = spawnMote();
            continue;
          }

          const invZ = 1 / mote.z;
          const screenX = cx + mote.x * fov * invZ * 0.58 - currentPx * 28 * (1.1 - mote.z);
          const screenY = cy + mote.y * fov * invZ * 0.58 - currentPy * 18 * (1.1 - mote.z);

          if (screenX < -40 || screenX > width + 40 || screenY < -40 || screenY > height + 40) {
            continue;
          }

          const shimmer = 0.55 + 0.45 * Math.sin(mote.phase);
          const r = Math.max(0.9, mote.radius * invZ * 0.42);
          const alpha =
            mote.opacity *
            shimmer *
            Math.min(1, (1.1 - mote.z) * 0.8) *
            (activeMode === 'subtle' ? 0.55 : 0.85);

          const glow = ctx.createRadialGradient(screenX, screenY, 0, screenX, screenY, r * 2.6);
          glow.addColorStop(0, `rgba(224, 247, 255, ${alpha.toFixed(3)})`);
          glow.addColorStop(0.45, `rgba(34, 211, 238, ${(alpha * 0.45).toFixed(3)})`);
          glow.addColorStop(1, 'rgba(34, 211, 238, 0)');

          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(screenX, screenY, r * 2.6, 0, Math.PI * 2);
          ctx.fill();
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
