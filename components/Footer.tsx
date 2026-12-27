import React, { memo, useEffect, useRef } from 'react';
import { ArrowUp, ArrowUpRight } from 'lucide-react';
import { useT } from '../context/LanguageContext';
import { FLAVOURS, packImage } from '../data/flavours';
import { EMAIL, FACEBOOK, MAP_LINK, PHONE, PHONE_LINK, whatsapp } from '../lib/contact';
import { clamp, runWhileVisible, useReducedMotion } from '../lib/motion';
import LanguageSwitch from './LanguageSwitch';
import Link from './LangLink';
import { scrollToY } from './SmoothScroll';

// Flavour and size, left to right: the biggest bottle stands in the middle
const ROW = [[2, '250ml'], [1, '750ml'], [0, '1.5L'], [3, '750ml'], [4, '250ml']] as const;

/** The hero's sunrise, played backwards: the sun goes down behind the bottles as the page ends. */
const Footer: React.FC = () => {
  const t = useT();
  const reduced = useReducedMotion();
  const sceneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scene = sceneRef.current;
    if (reduced || !scene) return;
    const sun = scene.querySelector<HTMLElement>('.foot-sun')!;
    const bottles = Array.from<HTMLElement>(scene.querySelectorAll('img'));
    return runWhileVisible(scene, (time) => {
      const r = scene.getBoundingClientRect();
      const p = clamp((window.innerHeight - r.top) / r.height);
      sun.style.transform = `translate3d(-50%, ${(p - 1) * 18}%, 0)`;
      bottles.forEach((el, i) => {
        const far = Math.abs(i - 2);
        const e = 1 - (1 - clamp(p * 1.5 - far * 0.16)) ** 3;
        el.style.transform = `translate3d(0, ${(1 - e) * 80 + far * 5 + Math.sin(time * 1.1 + i) * 0.7}%, 0) rotate(${(i - 2) * 3}deg)`;
      });
    });
  }, [reduced]);

  return (
    <footer className="foot">
      <div className="foot-top">
        <p className="foot-big">{t.tagline.join(' ')}</p>
        <div className="foot-cols">
          <nav aria-label={t.footer.explore}>
            <h2>{t.footer.explore}</h2>
            <Link to="/">{t.nav.home}</Link>
            <Link to="/shop">{t.nav.shop}</Link>
            <Link to="/about">{t.nav.about}</Link>
            <Link to="/contact">{t.nav.contact}</Link>
          </nav>
          <nav aria-label={t.flavours.label}>
            <h2>{t.footer.flavours}</h2>
            {FLAVOURS.map((f) => <Link key={f.id} to={`/flavours/${f.id}`}>{f.name.join(' ')}</Link>)}
          </nav>
          <address>
            <h2>{t.footer.talk}</h2>
            <a href={PHONE_LINK}>{PHONE}</a>
            <a href={whatsapp()} target="_blank" rel="noopener noreferrer">WhatsApp</a>
            <a href={FACEBOOK} target="_blank" rel="noopener noreferrer">Facebook</a>
            <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            <a href={MAP_LINK} target="_blank" rel="noopener noreferrer">{t.contact.address}</a>
          </address>
          <div>
            <h2>{t.footer.language}</h2>
            <LanguageSwitch />
            <Link to="/distributors" className="btn btn-sun">{t.nav.distributor}</Link>
          </div>
        </div>
      </div>

      <div ref={sceneRef} className="foot-scene" aria-hidden="true">
        <i className="foot-sun" />
        <div className="foot-row">
          {ROW.map(([k, size]) => <img key={k} {...packImage(FLAVOURS[k], size)} className={`foot-${parseInt(size, 10)}`} alt="" loading="lazy" />)}
        </div>
      </div>

      <div className="foot-base">
        <div className="foot-owner">
          <img src="/jannah-logo.webp" alt="" width="44" height="44" loading="lazy" />
          <span>© {new Date().getFullYear()} Jannah Marketing (Pvt) Ltd</span>
        </div>
        <div className="foot-legal">
          <Link to="/privacy-policy">{t.footer.privacy}</Link>
          <Link to="/terms-of-service">{t.footer.terms}</Link>
        </div>
        <a className="foot-credit" href="https://inzeedo.lk" target="_blank" rel="noopener noreferrer" aria-label={`${t.footer.by} inzeedo.lk`}>
          <span>{t.footer.by}</span>
          <b aria-hidden="true">{[...'inzeedo.lk'].map((c, i) => <i key={i} style={{ '--i': i } as React.CSSProperties}>{c}</i>)}</b>
          <ArrowUpRight size={17} strokeWidth={2.75} aria-hidden="true" />
        </a>
        <button type="button" className="foot-up" onClick={() => scrollToY(0)} aria-label={t.footer.top}><ArrowUp size={20} /></button>
      </div>
    </footer>
  );
};

export default memo(Footer);
