import React from 'react';
import { Helmet } from 'react-helmet-async';

const SITE = 'https://jannahmarketing.lk';

const Seo: React.FC<{ title: string; desc?: string; path: string }> = ({ title, desc, path }) => (
  <Helmet>
    <title>{title}</title>
    {desc && <meta name="description" content={desc} />}
    <link rel="canonical" href={SITE + path} />
    <meta property="og:title" content={title} />
    {desc && <meta property="og:description" content={desc} />}
    <meta property="og:url" content={SITE + path} />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Jannah Marketing" />
  </Helmet>
);

export default Seo;
