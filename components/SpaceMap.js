'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { camera } from './Starfield';

export default function SpaceMap({ planets, site }) {
  const router = useRouter();
  const scene = useRef(null), nodes = useRef([]);
  const s = useRef({ x: 0, y: 0, tx: 0, ty: 0, kx: 1, ky: 1, drag: null, dragged: false, hold: false, timer: 0 });
  const [flying, setFlying] = useState(null);

  const pos = (p) => ({ x: Number(p.x) * s.current.kx, y: Number(p.y) * s.current.ky });
  const focus = (p, amount = 1) => {
    const q = pos(p);
    s.current.tx = q.x * amount; s.current.ty = q.y * amount;
  };

  useEffect(() => {
    const c = s.current;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame, last = performance.now();
    const resize = () => {
      c.kx = Math.max(innerWidth, 640) * 0.0048;
      c.ky = Math.max(innerHeight, 560) * 0.0042;
    };
    const tick = (now = last) => {
      // Time-based easing: same speed on 60 Hz and 144 Hz screens.
      const dt = Math.max(0, Math.min(now - last, 50));
      last = now;
      const ease = still ? 1 : 1 - Math.exp(-dt / (c.drag ? 60 : 450));
      c.x += (c.tx - c.x) * ease; c.y += (c.ty - c.y) * ease;
      camera.x = c.x; camera.y = c.y;
      planets.forEach((p, i) => {
        const q = pos(p), el = nodes.current[i];
        if (el) el.style.transform = `translate(-50%, -50%) translate(${q.x - c.x}px, ${q.y - c.y}px)`;
      });
      frame = requestAnimationFrame(tick);
    };
    const move = (e) => {
      if (c.drag) {
        const dx = e.clientX - c.drag.px, dy = e.clientY - c.drag.py;
        if (Math.hypot(dx, dy) > 8) c.dragged = true;
        if (c.dragged) {
          const limit = (v, k) => Math.max(-100 * k, Math.min(100 * k, v));
          c.tx = limit(c.drag.x - dx, c.kx); c.ty = limit(c.drag.y - dy, c.ky);
        }
      } else if (e.pointerType === 'mouse' && !c.hold) {
        c.tx = (e.clientX / innerWidth - 0.5) * 80 * c.kx;
        c.ty = (e.clientY / innerHeight - 0.5) * 80 * c.ky;
      }
    };
    const up = () => { c.drag = null; };
    resize(); tick();
    addEventListener('resize', resize);
    addEventListener('pointermove', move);
    addEventListener('pointerup', up);
    addEventListener('pointercancel', up);
    return () => {
      cancelAnimationFrame(frame); clearTimeout(c.timer);
      removeEventListener('resize', resize);
      removeEventListener('pointermove', move);
      removeEventListener('pointerup', up);
      removeEventListener('pointercancel', up);
    };
  }, [planets]);

  const down = (e) => {
    const c = s.current;
    c.dragged = false;
    // Mouse users pan by moving; dragging is for touch and pen.
    if (e.pointerType !== 'mouse') c.drag = { px: e.clientX, py: e.clientY, x: c.x, y: c.y };
  };

  const fly = (e, p) => {
    const c = s.current;
    if (c.dragged && e.detail !== 0) return e.preventDefault();
    if (e.metaKey || e.ctrlKey || e.shiftKey || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    e.preventDefault();
    c.hold = true; focus(p); setFlying(p.slug);
    clearTimeout(c.timer);
    c.timer = setTimeout(() => router.push(`/${p.slug}/`), 650);
  };

  return (
    <main ref={scene} className="scene" onPointerDown={down}>
      <header>
        <h1>{site.heading}</h1>
        <p>{site.subheading}</p>
      </header>
      {planets.map((p, i) => (
        <Link key={p.slug} href={`/${p.slug}/`} draggable={false}
          ref={(el) => { nodes.current[i] = el; }}
          className={`planet${flying === p.slug ? ' flying' : ''}`}
          style={{ '--c': p.color, '--size': `${Number(p.size) || 96}px` }}
          onClick={(e) => fly(e, p)}
          onPointerEnter={(e) => { if (e.pointerType === 'mouse') s.current.hold = true; }}
          onPointerLeave={() => { s.current.hold = false; }}
          onFocus={(e) => { if (e.target.matches(':focus-visible')) focus(p); }}>
          <span className={`orb${p.ring === 'yes' ? ' ringed' : ''}`} />
          <strong>{p.title}</strong>
          <small>{p.name}</small>
        </Link>
      ))}
      <nav aria-label="All planets" onPointerDown={(e) => e.stopPropagation()}
        onPointerMove={(e) => e.stopPropagation()}>
        {planets.map((p) => (
          <Link key={p.slug} href={`/${p.slug}/`} onClick={() => { s.current.dragged = false; }}
            onPointerEnter={() => { s.current.hold = true; focus(p); }}
            onPointerLeave={() => { s.current.hold = false; }}>
            {p.title}
          </Link>
        ))}
      </nav>
    </main>
  );
}
