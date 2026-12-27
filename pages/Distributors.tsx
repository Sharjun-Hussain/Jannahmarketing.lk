import React, { memo } from 'react';
import Seo from '../components/Seo';
import PageHero from '../components/PageHero';
import Distributor from '../components/distributor/Distributor';
import { useT } from '../context/LanguageContext';
import { PHONE, PHONE_LINK, whatsapp } from '../lib/contact';

const Distributors: React.FC = () => {
  const t = useT();
  const p = t.distPage;
  return (
    <div className="page">
      <Seo title={t.meta.distributors.title} desc={t.meta.distributors.desc} path="/distributors" />
      <PageHero flavour="nesta" title={p.title} intro={p.intro}>
        <div className="hero-actions">
          <a className="btn btn-sun" href="#distributor">{t.dist.formTitle}</a>
          <a className="btn btn-cream" href={whatsapp()} target="_blank" rel="noopener noreferrer">WhatsApp</a>
        </div>
      </PageHero>

      <Distributor />

      <section className="asks">
        <h2>{p.asksTitle}</h2>
        <dl>
          {p.asks.map((a) => <div key={a.q}><dt>{a.q}</dt><dd>{a.a}</dd></div>)}
        </dl>
        <a className="btn btn-ink" href={PHONE_LINK}>{PHONE}</a>
      </section>
    </div>
  );
};

export default memo(Distributors);
