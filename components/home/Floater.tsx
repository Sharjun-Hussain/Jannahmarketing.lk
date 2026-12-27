import React, { useId } from 'react';
import type { FloaterKind } from '../../data/flavours';

const SEGMENTS = Array.from({ length: 10 }, (_, i) => i * 36);
const CITRUS = {
  orange: ['#FFB13B', '#F26A00', '#FFE9C4', '#FF8A0A'],
  lemon: ['#FFE95A', '#E9B800', '#FFFBE0', '#FFDB2E'],
};

/** Shaded garnish that drifts past at different depths. */
const Floater: React.FC<{ kind: FloaterKind }> = ({ kind }) => {
  const id = useId();
  const fill = `url(#${id})`;
  if (kind === 'orange' || kind === 'lemon') {
    const [light, rind, pith, flesh] = CITRUS[kind];
    return (
      <svg viewBox="-50 -50 100 100" aria-hidden="true">
        <defs><radialGradient id={id} gradientUnits="userSpaceOnUse" cx="0" cy="0" r="42"><stop offset=".1" stopColor={light} /><stop offset="1" stopColor={flesh} /></radialGradient></defs>
        <circle r="49" fill={rind} />
        <circle r="45.5" fill={pith} />
        {SEGMENTS.map((a) => (
          <path key={a} d="M0 -4C4 -13 10 -27 11 -35C7 -42 -7 -42 -11 -35C-10 -27 -4 -13 0 -4Z" fill={fill} transform={`rotate(${a})`} />
        ))}
        <path d="M-34 -22A41 41 0 0 1 -8 -40" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" opacity=".6" />
      </svg>
    );
  }
  if (kind === 'berry') {
    return (
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <defs><radialGradient id={id} cx=".35" cy=".3" r=".8"><stop offset="0" stopColor="#8A5BC0" /><stop offset=".4" stopColor="#3A1660" /><stop offset="1" stopColor="#160526" /></radialGradient></defs>
        <circle cx="50" cy="54" r="42" fill={fill} />
        <path d="M50 16L41 5L49 9L52 1L55 9L63 6L54 17Z" fill="#5E4326" />
        <ellipse cx="34" cy="38" rx="9" ry="6" fill="#fff" opacity=".55" transform="rotate(-38 34 38)" />
      </svg>
    );
  }
  if (kind === 'ice') {
    return (
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".75" /><stop offset=".5" stopColor="#fff" stopOpacity=".16" /><stop offset="1" stopColor="#fff" stopOpacity=".5" /></linearGradient></defs>
        <path d="M22 14Q50 4 80 16Q90 20 89 34L85 72Q84 84 72 87Q46 95 24 86Q13 82 12 68L10 30Q10 18 22 14Z" fill={fill} />
        <path d="M14 28Q46 42 87 27M47 37L49 89" stroke="#fff" strokeWidth="2" fill="none" opacity=".45" strokeLinecap="round" />
        <path d="M21 42L23 64" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" opacity=".9" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <defs><radialGradient id={id} cx=".38" cy=".6" r=".6"><stop offset="0" stopColor="#FBFF9A" /><stop offset=".6" stopColor="#E3EA1C" /><stop offset="1" stopColor="#A9B400" /></radialGradient></defs>
      <path d="M50 4C58 26 82 42 82 64A32 32 0 0 1 18 64C18 42 42 26 50 4Z" fill={fill} />
      <ellipse cx="37" cy="58" rx="5" ry="10" fill="#fff" opacity=".85" transform="rotate(14 37 58)" />
    </svg>
  );
};

export default Floater;
