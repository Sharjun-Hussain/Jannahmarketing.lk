import React, { memo, useId, useRef, useState } from 'react';
import Link from '../components/LangLink';
import Seo from '../components/Seo';
import { CartLine } from '../components/CartDrawer';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { UNIQUE_CITIES } from '../data/cities';
import { FLAVOURS } from '../data/flavours';
import { mailto, whatsapp } from '../lib/contact';

const EMPTY = { name: '', phone: '', email: '', city: '', note: '' };

const Checkout: React.FC = () => {
  const { cart, totalPrice } = useCart();
  const { lang, t } = useLanguage();
  const c = t.checkout;
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [form, setForm] = useState(EMPTY);

  const field = (key: keyof typeof EMPTY) => ({
    id: `${id}-${key}`,
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [key]: e.target.value }),
  });

  // Orders are written in English so the team can read every one
  const order = (bold: string) => [
    `${bold}New order from ${form.name}${bold}`,
    '',
    `Phone: ${form.phone}`,
    form.email && `Email: ${form.email}`,
    `City: ${form.city}`,
    form.note && `Note: ${form.note}`,
    '',
    ...cart.map((i) => `- ${i.productName} (${i.size}) x ${i.quantity} = LKR ${i.price * i.quantity}`),
    '',
    `${bold}Total: LKR ${totalPrice.toLocaleString('en')}${bold}`,
  ].filter((line) => typeof line === 'string').join('\n');

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    window.open(whatsapp(order('*')), '_blank', 'noopener');
  };
  const byEmail = () => {
    if (formRef.current?.reportValidity()) window.location.href = mailto(`New order from ${form.name}`, order(''));
  };

  if (cart.length === 0) {
    return (
      <div className="page checkout checkout-empty">
        <Seo title={t.meta.checkout.title} path="/checkout" hidden />
        <img src={FLAVOURS[0].bottle} alt="" />
        <h1>{t.cart.empty}</h1>
        <p>{t.cart.emptyText}</p>
        <Link to="/#flavours" className="btn btn-ink">{t.flavours.choose}</Link>
      </div>
    );
  }

  return (
    <div className="page checkout">
      <Seo title={t.meta.checkout.title} path="/checkout" hidden />
      <Link to="/#flavours" className="checkout-back">← {c.back}</Link>
      <h1>{c.title}</h1>
      <div className="checkout-grid">
        <section>
          <h2>{c.summary}</h2>
          <ul className="cart-list">
            {cart.map((item) => <CartLine key={`${item.productId}-${item.size}`} item={item} />)}
          </ul>
          <p className="cart-total"><span>{t.cart.total}</span><strong>LKR {totalPrice.toLocaleString('en')}</strong></p>
          <p>{t.cart.delivery}</p>
        </section>

        <form ref={formRef} className="form-card" onSubmit={submit}>
          <h2>{c.details}</h2>
          <div className="form-pair">
            <label htmlFor={`${id}-name`}>{c.name}<input {...field('name')} type="text" autoComplete="name" required /></label>
            <label htmlFor={`${id}-phone`}>{c.phone}<input {...field('phone')} type="tel" autoComplete="tel" inputMode="tel" pattern="[0-9+\(\) \-]{9,18}" title="077 123 4567" required /></label>
          </div>
          <div className="form-pair">
            <label htmlFor={`${id}-city`}>{c.city}<input {...field('city')} type="text" list={`${id}-cities`} autoComplete="address-level2" required /></label>
            <label htmlFor={`${id}-email`}>{c.email}<input {...field('email')} type="email" autoComplete="email" /></label>
          </div>
          <datalist id={`${id}-cities`}>
            {lang !== 'en' && Object.values(t.districts).map((d) => <option key={d} value={d} />)}
            {UNIQUE_CITIES.map((city) => <option key={city} value={city} />)}
          </datalist>
          <label htmlFor={`${id}-note`}>{c.note}<textarea {...field('note')} rows={3} placeholder={c.notePlaceholder} /></label>
          <div className="form-actions">
            <button type="submit" className="btn btn-ink">{c.whatsapp}</button>
            <button type="button" className="btn btn-line" onClick={byEmail}>{c.byEmail}</button>
          </div>
          <p className="form-small">{c.how}</p>
          <p className="form-small">{c.terms} <Link to="/terms-of-service">{t.footer.terms}</Link> {c.and} <Link to="/privacy-policy">{t.footer.privacy}</Link></p>
        </form>
      </div>
    </div>
  );
};

export default memo(Checkout);
