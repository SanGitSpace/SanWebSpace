'use client';
import { useEffect, useRef } from 'react';

// Shared with SpaceMap so stars drift as the camera pans.
export const camera = { x: 0, y: 0 };

export default function Starfield() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current, ctx = canvas.getContext('2d');
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w, h, stars, frame, mx = 0, my = 0, sx = 0, sy = 0, last = 0, shot = null, next = 4000;
    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = innerWidth; h = innerHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stars = Array.from({ length: Math.min(450, (w * h) / 2800) }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        z: 0.2 + Math.random() * 0.8, t: Math.random() * 6.28,
      }));
      if (still) draw(0);
    };
    const wrap = (v, max) => ((v % max) + max) % max;
    function draw(time) {
      const dt = Math.max(0, Math.min(time - last, 50));
      last = time;
      const ease = 1 - Math.exp(-dt / 700);
      sx += (mx - sx) * ease; sy += (my - sy) * ease;
      ctx.clearRect(0, 0, w, h);
      for (const s of stars) {
        ctx.globalAlpha = still ? s.z : s.z * (0.7 + 0.3 * Math.sin(time / 1800 + s.t));
        ctx.fillStyle = '#e8ecff';
        ctx.beginPath();
        ctx.arc(wrap(s.x - (camera.x * 0.3 + sx * 30 + time * 0.004) * s.z, w),
          wrap(s.y - (camera.y * 0.3 + sy * 30) * s.z, h), s.z * 1.4, 0, 6.29);
        ctx.fill();
      }
      if (!still) {
        shoot(time, dt);
        frame = requestAnimationFrame(draw);
      }
    }
    // An occasional shooting star.
    function shoot(time, dt) {
      if (!shot && time > next) shot = { x: Math.random() * w, y: Math.random() * h * 0.5, age: 0 };
      if (!shot) return;
      shot.age += dt;
      const x = shot.x + shot.age * 0.45, y = shot.y + shot.age * 0.2;
      const tail = ctx.createLinearGradient(x - 90, y - 40, x, y);
      tail.addColorStop(0, 'transparent'); tail.addColorStop(1, '#e8ecff');
      ctx.globalAlpha = Math.sin(Math.PI * Math.min(shot.age / 900, 1));
      ctx.strokeStyle = tail; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(x - 90, y - 40); ctx.lineTo(x, y); ctx.stroke();
      if (shot.age > 900) { shot = null; next = time + 7000 + Math.random() * 8000; }
    }
    const move = (e) => { mx = e.clientX / w - 0.5; my = e.clientY / h - 0.5; };
    resize();
    if (!still) frame = requestAnimationFrame(draw);
    addEventListener('resize', resize);
    addEventListener('pointermove', move);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener('resize', resize);
      removeEventListener('pointermove', move);
    };
  }, []);
  return <canvas ref={ref} className="stars" aria-hidden="true" />;
}
