import React, { memo, useMemo, useState } from 'react';
import Link from '../components/LangLink';
import Seo from '../components/Seo';
import { useCart, type BottleSize } from '../context/CartContext';
import { useT } from '../context/LanguageContext';
import { FLAVOURS, PACK_SCALE, SIZES, packImage, productName, type Flavour } from '../data/flavours';
import { SIZE_PRICES } from '../data/prices';
import { splatPath } from '../lib/splat';

const Product: React.FC<{ flavour: Flavour; index: number }> = ({ flavour: f, index }) => {
  const { shop, flavours } = useT();
  const { addToCart } = useCart();
  const [size, setSize] = useState<BottleSize>('750ml');
  const path = useMemo(() => splatPath(41 + index * 97), [index]);
  return (
    <article className="product" style={{ '--bg': f.bg, '--ink': f.ink, '--title': f.title } as React.CSSProperties}>
      <div className="product-pic">
        <svg viewBox="-2 -2 4 4" aria-hidden="true"><path d={path} fill={f.splat} /></svg>
        {/* All three stand here in true proportion; only the chosen one shows */}
        {SIZES.map((s) => (
          <img key={s} {...packImage(f, s)} className={s === size ? 'on' : ''} style={{ '--pack': PACK_SCALE[s] } as React.CSSProperties} alt={s === size ? `${productName(f)} ${s}` : ''} aria-hidden={s !== size} loading={index > 1 || s !== '750ml' ? 'lazy' : 'eager'} />
        ))}
      </div>
      <div className="product-info">
        <h2><Link to={`/flavours/${f.id}`}>{f.name.join(' ')}</Link></h2>
        <p>{flavours[f.id].line}</p>
        <fieldset>
          <legend className="sr-only">{shop.size}</legend>
          <div className="chips">
            {SIZES.map((s) => (
              <label key={s} className="chip"><input type="radio" name={`size-${f.id}`} checked={size === s} onChange={() => setSize(s)} /><span>{s}</span></label>
            ))}
          </div>
        </fieldset>
        <div className="product-buy">
          <strong key={size}>LKR {SIZE_PRICES[size]}</strong>
          <button type="button" className="btn" onClick={() => addToCart({ id: f.sku, name: productName(f), image: packImage(f, size).src }, size)} aria-label={`${shop.add}: ${productName(f)}, ${size}`}>{shop.add}</button>
        </div>
      </div>
    </article>
  );
};

const Shop: React.FC = () => {
  const t = useT();
  return (
    <div className="page shop">
      <Seo title={t.meta.shop.title} desc={t.meta.shop.desc} path="/shop" />
      <header className="shop-head">
        <h1>{t.shop.title}</h1>
        <p>{t.shop.intro}</p>
      </header>
      <section className="products" aria-label={t.flavours.label}>
        {FLAVOURS.map((f, i) => <Product key={f.id} flavour={f} index={i} />)}
      </section>
      <section className="resale">
        <div>
          <h2>{t.shop.resale}</h2>
          <p>{t.shop.resaleText}</p>
        </div>
        <Link to="/distributors" className="btn btn-ink">{t.nav.distributor}</Link>
      </section>
    </div>
  );
};

export default memo(Shop);
