import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FLAVOURS, BOTTLE_HEIGHT, PACK_SCALE, SIZES, packImage, productName, type Flavour } from '../../data/flavours';
import { splatPath } from '../../lib/splat';
import { clamp, fitCanvas, lerp, range, runWhileVisible, smooth, stickyProgress, useReducedMotion } from '../../lib/motion';
import { scrollToY } from '../SmoothScroll';
import { useT } from '../../context/LanguageContext';
import Floater from './Floater';

const HERO_BG = '#2B1B6B';
/** Hero line-up, left to right around the first bottle: flavour index and slot */
const CREW = [[2, -2], [1, -1], [3, 1], [4, 2]] as const;
const easeOut = (t: number) => 1 - (1 - t) ** 4;
const COUNT = FLAVOURS.length;
/** Leaves the 1.5L clear of the menu */
const FAMILY = 0.92;
/** Scroll distance per flavour, in viewport heights */
const STEP = 1.35;
/** Extra hold on the last flavour before the page moves on */
const TAIL = 0.45;
const TOTAL = COUNT * STEP + TAIL;

// x, y (share of stage), size (share of stage height), depth, starting angle
const FLOATER_SPOTS = [
  [0.07, 0.17, 0.13, 0.5, -20],
  [0.52, 0.1, 0.08, 0.3, 30],
  [0.9, 0.24, 0.17, 1.1, 12],
  [0.44, 0.88, 0.12, 0.8, -40],
  [0.95, 0.82, 0.24, 1.7, 24],
] as const;

interface Bubble { x: number; y: number; r: number; v: number; phase: number; burst: number; vx: number }

const newBubble = (w: number, h: number, anywhere: boolean): Bubble => ({
  x: Math.random() * w,
  y: anywhere ? Math.random() * h : h + 20,
  r: 1.5 + Math.random() ** 3 * 13,
  v: 40 + Math.random() * 110,
  phase: Math.random() * 7,
  burst: 0,
  vx: 0,
});

const HeroCopy: React.FC<{ onExplore: () => void }> = ({ onExplore }) => {
  const { hero } = useT();
  return (
    <div className="hero-copy">
      <p>{hero.text}</p>
      <button type="button" className="btn btn-cream" onClick={onExplore}>{hero.cta}</button>
    </div>
  );
};

const HeroTitle = () => {
  const { tagline } = useT();
  return (
    <h1 className="hero-title" aria-label={`Sunstar. ${tagline.join(' ')}`}>
      {tagline.map((w, i) => (
        <React.Fragment key={i}><span className="hero-word" aria-hidden="true"><span style={{ animationDelay: `${0.35 + i * 0.12}s` }}>{w}</span></span>{' '}</React.Fragment>
      ))}
    </h1>
  );
};

const WorldCopy: React.FC<{ flavour: Flavour }> = ({ flavour }) => {
  const { flavours } = useT();
  const { line, blurb } = flavours[flavour.id];
  return (
    <div className="world-copy">
      <p className="lead">{line}</p>
      <p>{blurb}</p>
      <ul className="sizes" aria-label={flavours.sizes}>{SIZES.map((s) => <li key={s}>{s}</li>)}</ul>
    </div>
  );
};

const Name: React.FC<{ lines: string[] }> = ({ lines }) => (
  <h2 className="world-name" aria-label={lines.join(' ')}>
    {lines.map((l) => (
      <span key={l} className="world-line" aria-hidden="true">
        {[...l].map((c, i) => <span key={i} className="ch">{c}</span>)}
      </span>
    ))}
  </h2>
);

const FlavourJourney: React.FC = () => {
  const { flavours } = useT();
  const reduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // The small and big bottles only appear further down, so let the opening load first
  const [late, setLate] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setLate(true), 1200);
    return () => window.clearTimeout(timer);
  }, []);
  const splats = useMemo(() => FLAVOURS.map((_, i) => splatPath(41 + i * 97)), []);

  const goTo = (index: number) => {
    const el = sectionRef.current;
    if (!el) return;
    if (reduced) {
      el.querySelectorAll('.still-world')[index]?.scrollIntoView();
      return;
    }
    const top = el.getBoundingClientRect().top + window.scrollY;
    scrollToY(top + ((index + 1) * STEP * (el.offsetHeight - window.innerHeight)) / TOTAL);
  };

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (reduced || !section || !stage || !canvas) return;

    const all = <T extends Element>(sel: string, root: Element = stage) => Array.from(root.querySelectorAll<T & HTMLElement>(sel));
    const bottles = all('.bottle');
    const smalls = all('.pack-small');
    const bigs = all('.pack-big');
    const worlds = all('.world').map((el) => ({
      el,
      chars: all('.ch', el),
      copy: all('.world-copy', el)[0],
      floaters: all('.floater', el),
    }));
    const crew = all('.crew');
    const heroTitle = all('.hero-title')[0];
    const started = performance.now();
    const heroCopy = all('.hero-copy')[0];
    const dots = all('.dots button');
    const paths = splats.map((d) => new Path2D(d));

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      pointer.tx = e.clientX / window.innerWidth - 0.5;
      pointer.ty = e.clientY / window.innerHeight - 0.5;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    const bubbles: Bubble[] = [];
    const onTap = (e: MouseEvent) => {
      const r = stage.getBoundingClientRect();
      for (let i = 0; i < 36; i++) {
        const b = newBubble(1, 1, true);
        const a = Math.random() * Math.PI * 2;
        const p = 120 + Math.random() * 420;
        Object.assign(b, { x: e.clientX - r.left, y: e.clientY - r.top, vx: Math.cos(a) * p, burst: Math.sin(a) * p - 160 });
        bubbles.push(b);
      }
    };
    bottles.forEach((b) => b.addEventListener('click', onTap));

    let activeDot = -2;

    const stop = runWhileVisible(section, (time, dt) => {
      const { ctx, w, h } = fitCanvas(canvas);
      const portrait = w / h < 0.85;

      // raw follows the scroll exactly; q rests on each flavour, then moves fast between them
      const raw = Math.min(COUNT, (stickyProgress(section) * TOTAL) / STEP);
      const base = Math.min(COUNT - 1, Math.floor(raw));
      const q = base + smooth(range(raw - base, 0.24, 0.84));
      const drift = raw - q;

      // Opening: the sun comes up, then the bottles rise in front of it
      const age = (performance.now() - started) / 1000;
      const dawn = easeOut(clamp(age / 1.8));
      const riseOf = (slot: number) => easeOut(clamp((age - 0.45 - Math.abs(slot) * 0.14) / 1.3));
      const heroY = portrait ? h * 0.27 : h * 0.33;
      const heroScale = portrait ? 0.94 : 1.06;

      pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 5);
      pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 5);

      // Where the bottle rests in each world (0 = hero)
      const full = h * (portrait ? 0.52 : 0.8); // height of a 1.5L bottle
      const side = Math.min(0.27 * w, w / 2 - full * 0.42);
      const restX = (k: number) => (portrait || k === 0 ? 0 : k % 2 ? side : -side);
      const restY = portrait ? h * -0.03 : h * 0.025;

      // ---- Background: each colour floods in as a growing label splat
      const i = Math.min(COUNT, Math.floor(q));
      const f = q - i;
      const bgOf = (k: number) => (k === 0 ? HERO_BG : FLAVOURS[k - 1].bg);
      const drawSplat = (k: number, x: number, y: number, size: number, rot: number, color: string) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot);
        ctx.scale(size, size);
        ctx.fillStyle = color;
        ctx.fill(paths[k]);
        ctx.restore();
      };
      const labelSplat = (k: number) => {
        if (k < 1) return;
        const u = q - k;
        const s = smooth(range(u, -0.45, 0));
        if (s <= 0) return;
        const size = Math.min(w * (portrait ? 0.34 : 0.24), h * 0.36) * s;
        drawSplat(k - 1, w / 2 + restX(k), h / 2 + restY - drift * h * 0.12, size, k + raw * 0.25, FLAVOURS[k - 1].splat);
      };
      ctx.fillStyle = bgOf(i);
      ctx.fillRect(0, 0, w, h);
      if (i === 0) {
        // Sunrise in the logo's own colours
        const sky = ctx.createLinearGradient(0, h * (0.1 + (1 - dawn) * 0.9), 0, h * (1.05 + (1 - dawn) * 0.9));
        sky.addColorStop(0, '#2B1B6B');
        sky.addColorStop(0.38, '#7D1F62');
        sky.addColorStop(0.68, '#E23A2B');
        sky.addColorStop(1, '#FF8A1F');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, w, h);
        const sunR = Math.min(w * 0.5, h * (portrait ? 0.31 : 0.4)) * (1 + q * 0.5);
        const sunY = h * (0.8 + (1 - dawn) * 0.75) - raw * h * 0.15;
        for (const [k, a] of [[1.75, 0.1], [1.36, 0.16]] as const) {
          ctx.fillStyle = `rgba(255,190,60,${a})`;
          ctx.beginPath();
          ctx.arc(w / 2, sunY, sunR * (k + Math.sin(time * 0.7 + k * 4) * 0.02), 0, 7);
          ctx.fill();
        }
        const disc = ctx.createLinearGradient(0, sunY - sunR, 0, sunY + sunR);
        disc.addColorStop(0, '#FFE14D');
        disc.addColorStop(1, '#FF9A1F');
        ctx.fillStyle = disc;
        ctx.beginPath();
        ctx.arc(w / 2, sunY, sunR, 0, 7);
        ctx.fill();
      }
      labelSplat(i);
      if (f > 0 && i < COUNT) {
        const cx = w / 2 + lerp(restX(i), restX(i + 1), f);
        drawSplat(i, cx, i === 0 ? h * 0.7 : h * 0.55, Math.hypot(w, h) * 1.02 * f ** 1.7, 0.6 - f * 0.8, bgOf(i + 1));
        labelSplat(i + 1);
      }

      // ---- Fizz
      const target = portrait ? 34 : 70;
      while (bubbles.length < target) bubbles.push(newBubble(w, h, true));
      const speed = 1 + Math.abs(f > 0 ? Math.sin(f * Math.PI) : 0) * 5;
      ctx.lineWidth = 1.5;
      for (let n = bubbles.length - 1; n >= 0; n--) {
        const b = bubbles[n];
        b.y -= b.v * dt * speed - b.burst * dt;
        b.x += (Math.sin(time * 2 + b.phase) * 12 + b.vx) * dt;
        b.burst *= 1 - 2.5 * dt;
        b.vx *= 1 - 2.5 * dt;
        if (b.y < -20) {
          if (bubbles.length > target) { bubbles.splice(n, 1); continue; }
          Object.assign(b, newBubble(w, h, false));
        }
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, 7);
        ctx.fillStyle = 'rgba(255,255,255,.16)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.55)';
        ctx.stroke();
      }

      // ---- Hero: title lifts away, the crew parts and sinks behind the first bottle
      stage.style.setProperty('--hero', q < 0.6 ? 'visible' : 'hidden');
      const heroFade = 1 - range(raw, 0.08, 0.36);
      heroTitle.style.transform = `translate3d(${pointer.x * -18}px, ${-raw * h * 0.55}px, 0)`;
      heroTitle.style.opacity = String(1 - range(raw, 0.25, 0.5));
      heroCopy.style.transform = `translate3d(0, ${raw * -h * (portrait ? 0.55 : 0.3)}px, 0)`;
      heroCopy.style.opacity = String(heroFade);
      heroCopy.style.visibility = heroFade > 0 ? 'visible' : 'hidden';
      const gap = portrait ? w * 0.215 : Math.min(h * 0.25, w * 0.16);
      crew.forEach((el, n) => {
        const slot = CREW[n][1];
        const far = Math.abs(slot);
        const x = slot * gap * (1 + raw * 0.9) + pointer.x * (30 - far * 9);
        const y = heroY + far * h * 0.05 + (1 - riseOf(slot)) * h * 0.9 + raw * h * (0.75 + far * 0.35) + Math.sin(time * 1.1 + n * 1.7) * h * 0.006;
        el.style.transform = `translate3d(-50%, -50%, 0) translate3d(${x}px, ${y}px, 0) rotate(${slot * 3 + raw * slot * 14 + pointer.x * 3}deg) scale(${heroScale * (1 - far * 0.09)})`;
      });

      // ---- Bottles
      bottles.forEach((el, n) => {
        const k = n + 1;
        const u = q - k;
        const first = n === 0;
        const visible = u > (first ? -1.01 : -0.91) && u < 0.75;
        el.style.visibility = visible ? 'visible' : 'hidden';
        // The other two sizes step out from behind once the flavour has landed
        const out = u < 0 ? smooth(range(u, -0.22, 0)) : 1 - smooth(range(u, 0.04, 0.34));
        for (const p of [smalls[n], bigs[n]]) p.style.visibility = visible && out > 0.01 ? 'visible' : 'hidden';
        if (!visible) return;
        let x = restX(k);
        let y = restY;
        let rot = k % 2 ? 9 : -9;
        const rest = PACK_SCALE['750ml'] * FAMILY;
        let scale: number = rest;
        if (u < 0) {
          if (first) {
            const t = 1 + u;
            x = lerp(0, x, t);
            y = lerp(heroY + (1 - riseOf(0)) * h * 0.9, y, t);
            rot = lerp(0, rot, t) + Math.sin(t * Math.PI) * -26;
            scale = lerp(heroScale, rest, t);
          } else {
            const t = smooth(range(u, -0.9, -0.18));
            y += (1 - t) * h * 1.05;
            x = lerp(restX(k - 1) * 0.4, x, t);
            rot += (1 - t) * (k % 2 ? 70 : -70);
          }
        } else if (u > 0) {
          const t = range(u, 0, 0.7) ** 1.6;
          y -= t * h * 1.1;
          rot += t * (k % 2 ? -50 : 50);
        }
        y += -drift * h * 0.1 + Math.sin(time * 1.1 + n) * h * 0.008 + pointer.y * 16;
        x += pointer.x * 26;
        rot += pointer.x * 7 + Math.sin(time * 0.9 + n) * 0.8;
        el.style.transform = `translate3d(-50%, -50%, 0) translate3d(${x}px, ${y}px, 0) rotate(${rot}deg) scale(${scale})`;
        if (out > 0.01) {
          const away = restX(k) < 0 ? -1 : 1;
          for (const [p, dir, gapX, size] of [[bigs[n], away, 0.235, 1], [smalls[n], -away, 0.195, PACK_SCALE['250ml']]] as const) {
            const px = x + dir * full * gapX * out;
            const py = y + ((rest - size * FAMILY) * full * out) / 2 + Math.sin(time * 1.1 + n + dir) * h * 0.005;
            p.style.opacity = String(Math.min(1, out * 2.5));
            p.style.transform = `translate3d(-50%, -50%, 0) translate3d(${px}px, ${py}px, 0) rotate(${rot * 0.5 + dir * 5 * out}deg) scale(${lerp(0.55, FAMILY, out)})`;
          }
        }
      });

      // ---- Flavour lettering, copy and floaters
      worlds.forEach((wd, n) => {
        const u = q - (n + 1);
        const on = u > -0.6 && u < 0.6;
        wd.el.style.visibility = on ? 'visible' : 'hidden';
        if (!on) return;
        const dir = n % 2 ? 1 : -1;
        wd.chars.forEach((c, m) => {
          const t = u < 0
            ? 1 - smooth(range(u, -0.42 + m * 0.03, -0.12 + m * 0.03 - (m > 3 ? (m - 3) * 0.015 : 0)))
            : -smooth(range(u, 0.02 + m * 0.02, 0.4 + m * 0.02));
          c.style.transform = `translate3d(0, ${t * h * 0.9}px, 0) rotate(${t * 40 * dir}deg)`;
        });
        const c = u < 0 ? range(u, -0.14, 0) : 1 - range(u, 0, 0.16);
        wd.copy.style.opacity = String(c);
        wd.copy.style.transform = `translate3d(0, ${(1 - c) * (u < 0 ? 50 : -50) - drift * h * 0.08}px, 0)`;
        wd.floaters.forEach((el, j) => {
          const [, , , d, a] = FLOATER_SPOTS[j];
          const y = -(u + drift) * h * (0.7 + d) + Math.sin(time * 0.8 + j * 2) * 10;
          el.style.transform = `translate3d(${pointer.x * d * -50}px, ${y}px, 0) rotate(${a + (u + drift) * 140 * d}deg)`;
        });
      });

      const near = Math.round(q) - 1;
      if (near !== activeDot) {
        activeDot = near;
        dots.forEach((d, n) => {
          if (n === near) d.setAttribute('aria-current', 'true');
          else d.removeAttribute('aria-current');
        });
        stage.style.setProperty('--ui', near >= 0 ? FLAVOURS[near].ink : '#FFF3D6');
        stage.classList.toggle('at-hero', near < 0);
      }
    });

    return () => {
      stop();
      window.removeEventListener('pointermove', onMove);
      bottles.forEach((b) => b.removeEventListener('click', onTap));
    };
  }, [reduced, splats]);

  if (reduced) {
    return (
      <section ref={sectionRef} aria-label={flavours.label}>
        <div className="still still-hero" >
          <HeroTitle />
          <HeroCopy onExplore={() => goTo(0)} />
          <div className="still-crew">
            {[2, 1, 0, 3, 4].map((k) => <img key={k} src={FLAVOURS[k].bottle} alt="" width={FLAVOURS[k].width} height={BOTTLE_HEIGHT} />)}
          </div>
        </div>
        {FLAVOURS.map((fl, i) => (
          <div key={fl.id} className="still still-world" style={{ background: fl.bg, color: fl.ink }}>
            <svg className="still-splat" viewBox="-2 -2 4 4" aria-hidden="true"><path d={splats[i]} fill={fl.splat} /></svg>
            <div className="still-family">
              {SIZES.map((s) => <img key={s} {...packImage(fl, s)} style={{ '--pack': PACK_SCALE[s] } as React.CSSProperties} alt="" loading="lazy" />)}
            </div>
            <div className="still-text" style={{ '--bg': fl.bg, '--title': fl.title } as React.CSSProperties}>
              <Name lines={fl.name} />
              <WorldCopy flavour={fl} />
            </div>
          </div>
        ))}
      </section>
    );
  }

  return (
    <section ref={sectionRef} aria-label={flavours.label} style={{ height: `${(TOTAL + 1) * 100}svh` }}>
      <div ref={stageRef} className="stage at-hero" style={{ background: HERO_BG }}>
        <canvas ref={canvasRef} className="stage-canvas" aria-hidden="true" />

        <HeroTitle />

        {FLAVOURS.map((fl, i) => (
          <article
            key={fl.id}
            className={`world ${i % 2 ? 'world-right' : ''} ${fl.name.length > 1 ? 'world-two' : ''}`}
            style={{ color: fl.ink, '--bg': fl.bg, '--title': fl.title, '--len': Math.max(...fl.name.map((l) => l.length)) } as React.CSSProperties}
          >
            <Name lines={fl.name} />
            <WorldCopy flavour={fl} />
            {FLOATER_SPOTS.map(([x, y, size], n) => (
              <div key={n} className={`floater floater-${n} ${n > 2 ? 'floater-front' : ''}`} style={{ left: `${(i % 2 ? 1 - x : x) * 100}%`, top: `${y * 100}%`, '--s': size } as React.CSSProperties}>
                <Floater kind={fl.floater} />
              </div>
            ))}
          </article>
        ))}

        {CREW.map(([k, slot]) => (
          <img key={k} className="crew" style={{ zIndex: 3 - Math.abs(slot) }} src={FLAVOURS[k].bottle} alt="" width={FLAVOURS[k].width} height={BOTTLE_HEIGHT} draggable={false} />
        ))}

        {FLAVOURS.map((fl) => (['1.5L', '250ml'] as const).map((s) => {
          const { src, ...box } = packImage(fl, s);
          return <img key={fl.id + s} className={`pack ${s === '1.5L' ? 'pack-big' : 'pack-small'}`} src={late ? src : undefined} {...box} alt="" draggable={false} />;
        }))}

        {FLAVOURS.map((fl, i) => (
          <img
            key={fl.id}
            className="bottle"
            src={fl.bottle}
            alt={productName(fl)}
            width={fl.width}
            height={BOTTLE_HEIGHT}
            fetchPriority={i === 0 ? 'high' : 'auto'}
            draggable={false}
          />
        ))}

        <HeroCopy onExplore={() => goTo(0)} />

        <nav className="dots" aria-label={flavours.jump}>
          {FLAVOURS.map((fl, i) => (
            <button key={fl.id} type="button" onClick={() => goTo(i)} aria-label={fl.name.join(' ')}>
              <i style={{ background: fl.cap }} />
            </button>
          ))}
        </nav>
      </div>
    </section>
  );
};

export default FlavourJourney;
