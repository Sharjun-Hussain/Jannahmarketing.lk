import React, { useEffect, useRef } from 'react';
import { FLAVOURS, packImage } from '../../data/flavours';
import { runWhileVisible, useReducedMotion } from '../../lib/motion';
import mark from '../../assets/sunstar-mark.webp';

// Flavour index, size, left edge, tilt
const LOAD = [[0, '1.5L', 44, -2], [1, '750ml', 134, 2], [3, '250ml', 208, -3], [2, '1.5L', 264, 2], [4, '750ml', 353, -2], [0, '250ml', 428, 4], [3, '1.5L', 484, -2], [1, '250ml', 572, 3], [4, '1.5L', 626, 2], [2, '250ml', 706, 4]] as const;
// Top edge, width and height on the lorry bed
const BOX = { '250ml': [84, 49, 163], '750ml': [40, 68, 247], '1.5L': [8, 82, 290] } as const;
const WHEELS = [190, 640, 985];

const Wheel: React.FC<{ x: number }> = ({ x }) => (
  <g transform={`translate(${x} 362)`}>
    <circle r="62" fill="#1C1150" />
    <g className="lorry-wheel">
      <circle r="34" fill="#FFF3D6" />
      {[0, 72, 144, 216, 288].map((a) => <circle key={a} r="6" cx="20" transform={`rotate(${a})`} fill="#2B1B6B" />)}
      <circle r="8" fill="#FFC21A" />
    </g>
  </g>
);

/** The Sunstar lorry: scrolling drives it along the road, and the wheels turn to match. */
const Lorry: React.FC = () => {
  const reduced = useReducedMotion();
  const roadRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const road = roadRef.current;
    if (reduced || !road) return;
    const lorry = road.querySelector<SVGSVGElement>('.lorry')!;
    const body = road.querySelector<SVGGElement>('.lorry-body')!;
    const wheels = Array.from<SVGGElement>(road.querySelectorAll('.lorry-wheel'));
    let shown = 0;
    return runWhileVisible(road, (time, dt) => {
      const r = road.getBoundingClientRect();
      const seen = 1 - (r.top + r.height * 0.5) / window.innerHeight; // 0 entering, 1 leaving
      const target = Math.max(-0.3, Math.min(1.2, seen));
      shown += (target - shown) * Math.min(1, dt * 7);
      const width = lorry.clientWidth;
      const x = (shown * 2.1 - 1.25) * width * 0.9 + (r.width - width) * 0.5;
      lorry.style.transform = `translate3d(${x}px, 0, 0)`;
      const turn = (x / (width * (62 / 1160))) * (180 / Math.PI);
      wheels.forEach((w) => w.setAttribute('transform', `rotate(${turn})`));
      body.setAttribute('transform', `translate(0 ${Math.sin(time * 9) * 1.6}) rotate(${(target - shown) * -10} 600 360)`);
    });
  }, [reduced]);

  return (
    <div ref={roadRef} className="road" aria-hidden="true">
      <svg className="lorry" viewBox="0 0 1160 426">
        <g className="lorry-body">
          {LOAD.map(([k, size, x, a], i) => {
            const [y, w, h] = BOX[size];
            return <image key={i} href={packImage(FLAVOURS[k], size).src} x={x} y={y} width={w} height={h} transform={`rotate(${a} ${x + w / 2} ${y + h})`} />;
          })}
          <path d="M30 236h730v114H44q-14 0-14-14z" fill="#2B1B6B" />
          <path d="M30 236h730v16H30z" fill="#FFC21A" />
          <image href={mark} x="330" y="242" width="142" height="112" />
          <path d="M760 330h50v28h-50z" fill="#1C1150" />
          <path d="M800 356V122q0-34 34-34h118q34 0 50 30l46 88h54q36 0 36 36v114z" fill="#D81E2C" />
          <path d="M842 128h92v80h-92zM954 128q14 2 20 14l34 66h-54z" fill="#FFF3D6" stroke="#FFF3D6" strokeWidth="10" strokeLinejoin="round" />
          <path d="M842 236h94v104M868 254h26" fill="none" stroke="#2B1B6B" strokeWidth="6" strokeLinecap="round" opacity=".55" />
          <rect x="1106" y="250" width="32" height="42" rx="12" fill="#FFC21A" />
          <rect x="1050" y="330" width="100" height="28" rx="12" fill="#1C1150" />
        </g>
        {WHEELS.map((x) => <Wheel key={x} x={x} />)}
      </svg>
    </div>
  );
};

export default Lorry;
