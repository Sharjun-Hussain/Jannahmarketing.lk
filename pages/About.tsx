import React, { memo, useEffect, useRef } from 'react';
import Link from '../components/LangLink';
import Seo from '../components/Seo';
import PageHero from '../components/PageHero';
import { useT } from '../context/LanguageContext';
import { BOTTLE_HEIGHT, FLAVOURS } from '../data/flavours';
import { range, runWhileVisible, useReducedMotion } from '../lib/motion';

/** Flavour colours for each year card */
const YEAR_FLAVOUR = [0, 1, 2, 4];

/** The story colours itself in, word by word, at reading pace. */
const Story: React.FC<{ text: string }> = ({ text }) => {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (reduced || !el) return;
    const p = el.querySelector('p')!;
    const words = Array.from<HTMLElement>(el.querySelectorAll('p span'));
    return runWhileVisible(el, () => {
      const r = p.getBoundingClientRect();
      const read = range(window.innerHeight * 0.78 - r.top, 0, r.height + window.innerHeight * 0.22) * (words.length + 3);
      words.forEach((w, i) => { w.style.opacity = String(0.2 + 0.8 * range(read, i, i + 3)); });
    });
  }, [reduced, text]);
  return (
    <section ref={ref} className="story">
      <p>{text.split(' ').map((w, i) => <React.Fragment key={i}><span>{w}</span> </React.Fragment>)}</p>
    </section>
  );
};

const Years: React.FC = () => {
  const { about } = useT();
  const reduced = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (reduced || !el) return;
    const cards = Array.from<HTMLElement>(el.querySelectorAll('.year'));
    return runWhileVisible(el, () => {
      const vh = window.innerHeight;
      const top = el.getBoundingClientRect().top;
      cards.forEach((card, i) => {
        const inside = range(-top, (i - 1) * vh, i * vh);
        const covered = i < cards.length - 1 ? range(-top, i * vh, (i + 1) * vh) : 0;
        card.querySelector<HTMLElement>('img')!.style.transform = `translate3d(0, ${(1 - inside) * 45 - covered * 25}%, 0) rotate(${(i % 2 ? -1 : 1) * (22 - inside * 13)}deg)`;
        card.querySelector<HTMLElement>('.year-in')!.style.transform = `translate3d(0, ${covered * -18}vh, 0)`;
      });
    });
  }, [reduced]);
  return (
    <section ref={ref} className="years">
      {about.years.map((y, i) => {
        const f = FLAVOURS[YEAR_FLAVOUR[i]];
        return (
          <article key={y.year} className="year" style={{ '--bg': f.bg, '--ink': f.ink, '--title': f.title, '--splat': f.splat } as React.CSSProperties}>
            <div className="year-in">
              <span className="year-num">{y.year}</span>
              <h2>{y.title}</h2>
              <p>{y.text}</p>
            </div>
            <img src={f.bottle} alt="" width={f.width} height={BOTTLE_HEIGHT} loading="lazy" />
          </article>
        );
      })}
    </section>
  );
};

const About: React.FC = () => {
  const t = useT();
  const a = t.about;
  return (
    <div className="page">
      <Seo title={t.meta.about.title} desc={t.meta.about.desc} path="/about" />
      <PageHero flavour="cream-soda" title={a.title} intro={a.intro} />
      <Story text={a.story} />
      <Years />
      <section className="values">
        <h2>{a.valuesTitle}</h2>
        <dl>
          {a.values.map((v) => <div key={v.title}><dt>{v.title}</dt><dd>{v.text}</dd></div>)}
        </dl>
      </section>
      <section className="about-end">
        <h2>{a.endTitle}</h2>
        <div className="hero-actions">
          <Link to="/#flavours" className="btn btn-ink">{t.flavours.choose}</Link>
          <Link to="/distributors" className="btn btn-cream">{t.nav.distributor}</Link>
        </div>
      </section>
    </div>
  );
};

export default memo(About);
