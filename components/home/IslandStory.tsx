import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import SriLanka from '@svg-maps/sri-lanka';
import { useT } from '../../context/LanguageContext';
import { range, runWhileVisible, stickyProgress, useReducedMotion } from '../../lib/motion';

const HOME = { x: 436, y: 493 }; // Sainthamaruthu, on the Ampara coast
const EAST = ['ampara', 'batticaloa', 'trincomalee'];
const YEARS = ['2023', '2024', '2025'];
const COLOURS = ['#FF7A1A', '#FFD21F', '#E3322B', '#2FA84F', '#D9246B'];

const IslandStory: React.FC = () => {
  const reduced = useReducedMotion();
  const { island } = useT();
  const sectionRef = useRef<HTMLElement>(null);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const paths = Array.from<SVGPathElement>(section.querySelectorAll('.district'));
    const order = paths
      .map((el) => {
        const b = el.getBBox();
        const dist = Math.hypot(b.x + b.width / 2 - HOME.x, b.y + b.height / 2 - HOME.y);
        return { el, dist, east: EAST.indexOf(el.id) };
      })
      .sort((a, b) => a.dist - b.dist);
    const rest = order.filter((o) => o.east < 0);
    // When each district lights up, as a share of the section's scroll
    order.forEach((o, i) => { o.el.style.setProperty('--fill', COLOURS[i % COLOURS.length]); });
    const at = new Map<SVGPathElement, number>();
    order.forEach((o) => { if (o.east >= 0) at.set(o.el, o.east === 0 ? 0.03 : 0.33 + o.east * 0.06); });
    rest.forEach((o, i) => at.set(o.el, 0.64 + (i / rest.length) * 0.24));

    if (reduced) {
      paths.forEach((el) => el.classList.add('lit'));
      return;
    }
    const map = section.querySelector<HTMLElement>('.island-map')!;
    return runWhileVisible(section, () => {
      const p = stickyProgress(section);
      paths.forEach((el) => el.classList.toggle('lit', p >= at.get(el)!));
      setStep(p < 0.32 ? 0 : p < 0.62 ? 1 : 2);
      const z = range(p, 0.25, 0.75);
      map.style.transform = `translate3d(0, ${(0.5 - p) * 8}%, 0) scale(${1.18 - z * 0.18}) rotate(${(1 - z) * 5}deg)`;
    });
  }, [reduced]);

  return (
    <section ref={sectionRef} className={`island ${reduced ? 'island-still' : ''}`}>
      <div className="island-stage">
        <div className="island-text">
          {island.steps.map((s, i) => (
            <div key={YEARS[i]} className={`island-step ${i === step ? 'on' : i < step ? 'past' : ''}`}>
              <span className="island-year">{YEARS[i]}</span>
              <h2>{s.title}</h2>
              <p>{s.text}</p>
              {i === 2 && <Link to="/about" className="btn btn-sun" tabIndex={reduced || step === 2 ? undefined : -1}>{island.cta}</Link>}
            </div>
          ))}
        </div>
        <div className="island-map">
          <svg viewBox="-10 -10 480 815" role="img" aria-label={island.map}>
            {SriLanka.locations.map((d: { id: string; path: string }) => (
              <path key={d.id} id={d.id} className="district" d={d.path} />
            ))}
            <circle className="pin-ring" cx={HOME.x} cy={HOME.y} r="12" />
            <circle cx={HOME.x} cy={HOME.y} r="9" fill="#FFF3D6" stroke="#2B1B6B" strokeWidth="4" />
          </svg>
        </div>
      </div>
    </section>
  );
};

export default IslandStory;
