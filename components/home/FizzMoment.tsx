import React, { useEffect, useRef } from 'react';
import { useT } from '../../context/LanguageContext';
import { clamp, fitCanvas, range, runWhileVisible, stickyProgress, useReducedMotion } from '../../lib/motion';

const LIQUID = '#FF7A1A';

const Words: React.FC<{ words: string[] }> = ({ words }) => (
  <>
    {words.map((w, i) => <span key={i} className="fizz-word">{w}</span>)}
  </>
);

/** The page fills up like a glass, and the lettering changes colour where the soda reaches it. */
const FizzMoment: React.FC = () => {
  const reduced = useReducedMotion();
  const { fizz } = useT();
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    const wet = wetRef.current;
    if (reduced || !section || !canvas || !wet) return;

    const words = Array.from<HTMLElement>(section.querySelectorAll('.fizz-word'));
    const bubbles = Array.from({ length: 90 }, () => ({
      x: Math.random(), y: Math.random(), r: 2 + Math.random() ** 3 * 26, v: 0.08 + Math.random() * 0.22, p: Math.random() * 7,
    }));

    return runWhileVisible(section, (time, dt) => {
      const { ctx, w, h } = fitCanvas(canvas);
      const p = stickyProgress(section);
      const fill = range(p, 0.12, 0.92);
      const amp = Math.min(34, h * 0.04) * (1 - range(p, 0.9, 1) * 0.6);
      const level = h * (1.06 - fill * 1.16);
      const wave = (x: number) => level + Math.sin(x * 0.006 + time * 1.7) * amp + Math.sin(x * 0.013 - time * 2.3) * amp * 0.45;

      ctx.clearRect(0, 0, w, h);
      const step = w / 36;
      const poly: string[] = [];
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let i = 0; i <= 36; i++) {
        const x = i * step;
        const y = wave(x);
        ctx.lineTo(x, y);
        poly.push(`${x.toFixed(1)}px ${y.toFixed(1)}px`);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fillStyle = LIQUID;
      ctx.fill();
      wet.style.clipPath = `polygon(${poly.join(',')},${w}px ${h + 2}px,0px ${h + 2}px)`;

      // Foam line, then bubbles rising to the surface
      for (let i = 0; i <= 60; i++) {
        const x = (i / 60) * w;
        const r = 5 + ((i * 37) % 11) + Math.sin(time * 3 + i) * 2;
        ctx.beginPath();
        ctx.arc(x, wave(x) + 3, r, 0, 7);
        ctx.fillStyle = i % 3 ? '#FFD9A8' : '#FFE9C9';
        ctx.fill();
      }
      ctx.lineWidth = 2;
      for (const b of bubbles) {
        b.y -= b.v * dt;
        const x = b.x * w + Math.sin(time * 1.6 + b.p) * 14;
        if (b.y * h < wave(x) + b.r) { b.y = 1.05; b.x = Math.random(); continue; }
        ctx.beginPath();
        ctx.arc(x, b.y * h, b.r, 0, 7);
        ctx.fillStyle = 'rgba(255,255,255,.14)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.5)';
        ctx.stroke();
      }

      // Both copies of the lettering move together
      words.forEach((el, i) => {
        const n = i % (words.length / 2);
        const t = clamp((p - n * 0.2) / 0.16 + (n === 0 ? 1 : 0));
        const e = 1 - (1 - t) ** 3;
        el.style.opacity = t > 0 ? '1' : '0';
        el.style.transform = `translate3d(${(1 - e) * (n % 2 ? 18 : -18) + (p - 0.5) * (n % 2 ? -7 : 7)}vw, 0, 0) rotate(${(1 - e) * (n % 2 ? 9 : -9)}deg)`;
      });
    });
  }, [reduced]);

  return (
    <section ref={sectionRef} className="fizz" style={{ height: reduced ? 'auto' : '360svh' }}>
      <div className="fizz-stage">
        <h2 className="fizz-words" aria-label={fizz.words.join(' ')}><span aria-hidden="true"><Words words={fizz.words} /></span></h2>
        <canvas ref={canvasRef} className="stage-canvas" aria-hidden="true" />
        {!reduced && (
          <div ref={wetRef} className="fizz-wet" aria-hidden="true">
            <div className="fizz-words"><span><Words words={fizz.words} /></span></div>
          </div>
        )}
        <p className="fizz-note">{fizz.note}</p>
      </div>
    </section>
  );
};

export default FizzMoment;
