import React, { memo, useEffect, useRef } from 'react';
import { Minus, Plus, Trash2, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useCart, type CartItem } from '../context/CartContext';
import { useLanguage, useT } from '../context/LanguageContext';
import { withLang } from '../lib/lang';
import { FLAVOURS, packImage } from '../data/flavours';

/** Saved carts keep old image addresses, so look the bottle up by product first. */
const flavourOf = (item: CartItem) => FLAVOURS.find((f) => f.sku === item.productId);

export const CartLine: React.FC<{ item: CartItem }> = ({ item }) => {
  const { updateQuantity, removeFromCart } = useCart();
  const { cart: t } = useT();
  const flavour = flavourOf(item);
  return (
    <li className="cart-line">
      <span className="cart-pic" style={{ background: flavour?.bg ?? 'var(--sun)' }}>
        <img src={flavour ? packImage(flavour, item.size).src : item.image} alt="" />
      </span>
      <div className="cart-info">
        <h3>{item.productName}</h3>
        <p>{item.size}, LKR {item.price} {t.each}</p>
        <div className="cart-qty">
          <button type="button" onClick={() => updateQuantity(item.productId, item.size, -1)} aria-label={`${t.less}: ${item.productName}`}><Minus size={16} /></button>
          <b>{item.quantity}</b>
          <button type="button" onClick={() => updateQuantity(item.productId, item.size, 1)} aria-label={`${t.more}: ${item.productName}`}><Plus size={16} /></button>
          <button type="button" className="cart-remove" onClick={() => removeFromCart(item.productId, item.size)} aria-label={`${t.remove}: ${item.productName}`}><Trash2 size={17} /></button>
        </div>
      </div>
      <strong>LKR {(item.price * item.quantity).toLocaleString('en')}</strong>
    </li>
  );
};

const CartDrawer: React.FC = () => {
  const { cart, totalPrice, totalItems, isDrawerOpen, setIsDrawerOpen } = useCart();
  const { lang, t: { cart: t, flavours } } = useLanguage();
  const navigate = useNavigate();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isDrawerOpen) return;
    const before = document.activeElement as HTMLElement | null;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setIsDrawerOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
      before?.focus?.();
    };
  }, [isDrawerOpen, setIsDrawerOpen]);

  const go = (to: string) => {
    setIsDrawerOpen(false);
    navigate(withLang(lang, to));
  };

  return (
    <div className={`cart ${isDrawerOpen ? 'cart-open' : ''}`} inert={!isDrawerOpen}>
      <div className="cart-shade" onClick={() => setIsDrawerOpen(false)} />
      <div className="cart-panel page" role="dialog" aria-modal="true" aria-label={t.title}>
        <header>
          <div>
            <h2>{t.title}</h2>
            {totalItems > 0 && <p>{t.items(totalItems)}</p>}
          </div>
          <button ref={closeRef} type="button" className="cart-close" onClick={() => setIsDrawerOpen(false)} aria-label={t.close}><X size={22} /></button>
        </header>

        {cart.length > 0 ? (
          <>
            <ul className="cart-list" data-lenis-prevent>
              {cart.map((item) => <CartLine key={`${item.productId}-${item.size}`} item={item} />)}
            </ul>
            <footer>
              <p className="cart-total"><span>{t.total}</span><strong>LKR {totalPrice.toLocaleString('en')}</strong></p>
              <p>{t.delivery}</p>
              <button type="button" className="btn btn-ink" onClick={() => go('/checkout')}>{t.checkout}</button>
            </footer>
          </>
        ) : (
          <div className="cart-empty">
            <img src={FLAVOURS[0].bottle} alt="" />
            <h3>{t.empty}</h3>
            <p>{t.emptyText}</p>
            <button type="button" className="btn btn-ink" onClick={() => go('/#flavours')}>{flavours.choose}</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default memo(CartDrawer);
