import React, { useEffect, useMemo, useRef } from 'react';
import { BOTTLE_HEIGHT, FLAVOURS, type FlavourId } from '../data/flavours';
import { runWhileVisible, useReducedMotion } from '../lib/motion';
import { splatPath } from '../lib/splat';
import Floater from './home/Floater';

// left %, top %, size (share of hero height), depth
const SPOTS = [[52, 16, 0.12, 0.5], [93, 30, 0.17, 1.2], [56, 84, 0.14, 0.9], [90, 86, 0.22, 1.6]] as const;

/** Opening of an inner page: one flavour's colours, its label splat and its bottle. */
const PageHero: React.FC<{ flavour: FlavourId; title: string; intro: string; children?: React.ReactNode }> = ({ flavour, title, intro, children }) => {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const index = FLAVOURS.findIndex((x) => x.id === flavour);
  const f = FLAVOURS[index];
  const path = useMemo(() => splatPath(41 + index * 97), [index]);

  useEffect(() => {
    const el = ref.current;
    if (reduced || !el) return;
    const splat = el.querySelector<SVGElement>('.hero-splat path')!;
    const bottle = el.querySelector<HTMLElement>('.hero-bottle')!;
    const bits = Array.from<HTMLElement>(el.querySelectorAll('.floater'));
    const text = el.querySelector<HTMLElement>('.page-hero-text')!;
    let mx = 0;
    let x = 0;
    const onMove = (e: PointerEvent) => { if (e.pointerType === 'mouse') mx = e.clientX / window.innerWidth - 0.5; };
    window.addEventListener('pointermove', onMove, { passive: true });
    const stop = runWhileVisible(el, (time, dt) => {
      const h = el.offsetHeight;
      const p = -el.getBoundingClientRect().top / h;
      x += (mx - x) * Math.min(1, dt * 5);
      splat.style.transform = `rotate(${time * 2 + p * 60}deg)`;
      bottle.style.transform = `translate3d(${x * 30}px, ${p * h * -0.12 + Math.sin(time * 1.1) * 6}px, 0) rotate(${9 + x * 7 + p * 14}deg)`;
      text.style.transform = `translate3d(0, ${p * h * 0.18}px, 0)`;
      bits.forEach((b, i) => {
        const d = SPOTS[i][3];
        b.style.transform = `translate3d(${x * d * -50}px, ${-p * h * d * 0.7 + Math.sin(time * 0.8 + i * 2) * 9}px, 0) rotate(${i * 40 + p * 140 * d}deg)`;
      });
    });
    return () => {
      stop();
      window.removeEventListener('pointermove', onMove);
    };
  }, [reduced, flavour]);

  return (
    <section ref={ref} className="page-hero" style={{ '--bg': f.bg, '--ink': f.ink, '--title': f.title } as React.CSSProperties}>
      <svg className="hero-splat" viewBox="-2 -2 4 4" aria-hidden="true"><path d={path} fill={f.splat} /></svg>
      {SPOTS.map(([left, top, size], i) => (
        <div key={i} className={`floater floater-${i} ${i > 1 ? 'floater-front' : ''}`} style={{ left: `${left}%`, top: `${top}%`, '--s': size } as React.CSSProperties}><Floater kind={f.floater} /></div>
      ))}
      <div className="hero-rise"><img className="hero-bottle" src={f.bottle} alt="" width={f.width} height={BOTTLE_HEIGHT} fetchPriority="high" /></div>
      <div className="page-hero-text">
        <h1>{title}</h1>
        <p>{intro}</p>
        {children}
      </div>
    </section>
  );
};

export default PageHero;
