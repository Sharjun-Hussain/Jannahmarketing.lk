import React, { memo } from 'react';
import Seo from '../components/Seo';
import Link from '../components/LangLink';
import PageHero from '../components/PageHero';
import { useT } from '../context/LanguageContext';

const NotFound: React.FC = () => {
  const { nav, flavours, notFound } = useT();
  return (
    <div className="page">
      <Seo title={`${notFound.title} | Sunstar`} path="/" hidden />
      <PageHero flavour="cola" title={notFound.title} intro={notFound.text}>
        <div className="hero-actions">
          <Link to="/" className="btn btn-cream">{nav.home}</Link>
          <Link to="/#flavours" className="btn btn-sun">{flavours.choose}</Link>
        </div>
      </PageHero>
    </div>
  );
};

export default memo(NotFound);
