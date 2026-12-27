import React, { useEffect, useRef, useState } from 'react';
import Link from '../LangLink';
import { useT } from '../../context/LanguageContext';
import { FLAVOURS, BOTTLE_HEIGHT } from '../../data/flavours';
import { range, runWhileVisible, useReducedMotion } from '../../lib/motion';

const LineUp: React.FC = () => {
  const reduced = useReducedMotion();
  const { lineup, flavours, flavourPage } = useT();
  const [pick, setPick] = useState<number | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const flavour = pick === null ? null : FLAVOURS[pick];

  useEffect(() => {
    const section = sectionRef.current;
    if (reduced || !section) return;
    const row = section.querySelector<HTMLElement>('.lineup-row')!;
    const slots = Array.from<HTMLElement>(row.querySelectorAll('.lineup-slot'));
    return runWhileVisible(section, () => {
      const p = 1 - row.getBoundingClientRect().top / window.innerHeight;
      slots.forEach((el, i) => {
        const t = range(p, i * 0.09, 0.55 + i * 0.09);
        el.style.transform = `translate3d(0, ${(1 - t) ** 2 * 75}%, 0) rotate(${(1 - t) * (i % 2 ? 16 : -16)}deg)`;
      });
    });
  }, [reduced]);

  return (
    <section
      ref={sectionRef}
      id="flavours"
      className="lineup"
      style={{ '--bg': flavour?.bg ?? '#FFC21A', '--ink': flavour?.ink ?? '#2B1B6B' } as React.CSSProperties}
    >
      <h2 aria-live="polite"><span key={pick ?? 'none'}>{flavour ? flavours[flavour.id].pick : lineup.ask}</span></h2>
      <div className="lineup-row">
        {FLAVOURS.map((f, i) => (
          <div key={f.id} className="lineup-slot">
            <button
              type="button"
              className={pick !== null && pick !== i ? 'dim' : ''}
              aria-pressed={pick === i}
              aria-label={f.name.join(' ')}
              onClick={() => setPick(pick === i ? null : i)}
            >
              <img src={f.bottle} alt="" loading="lazy" width={f.width} height={BOTTLE_HEIGHT} />
            </button>
          </div>
        ))}
      </div>
      {/* Keeps its place while hidden, so picking a bottle doesn't move the page */}
      <Link className="btn lineup-go" style={{ visibility: flavour ? 'visible' : 'hidden' }} to={`/flavours/${(flavour ?? FLAVOURS[0]).id}`}>{flavourPage.see((flavour ?? FLAVOURS[0]).name.join(' '))}</Link>
    </section>
  );
};

export default LineUp;
