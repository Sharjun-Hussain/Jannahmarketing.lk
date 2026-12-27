import React, { useId, useRef, useState } from 'react';
import SriLanka from '@svg-maps/sri-lanka';
import en, { type DistrictId } from '../../locales/en';
import { useLanguage } from '../../context/LanguageContext';
import { EMAIL, sendMail, whatsapp } from '../../lib/contact';
import Lorry from './Lorry';

type Kind = keyof typeof en.dist.kinds;
const KINDS = Object.keys(en.dist.kinds) as Kind[];
const DISTRICTS = Object.keys(en.districts) as DistrictId[];
const EMPTY = { name: '', phone: '', business: '', note: '' };

/** Big "become a distributor" section: the lorry, the three steps, and a form you fill by tapping the map. */
const Distributor: React.FC = () => {
  const { lang, t } = useLanguage();
  const d = t.dist;
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [form, setForm] = useState(EMPTY);
  const [district, setDistrict] = useState<DistrictId | ''>('');
  const [kind, setKind] = useState<Kind>('distributor');
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');

  const field = (key: keyof typeof EMPTY) => ({
    id: `${id}-${key}`,
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [key]: e.target.value }),
  });

  // The team reads applications in English, whatever language the page is in
  const summary = () => [
    'New distributor application',
    `Name: ${form.name}`,
    `Phone: ${form.phone}`,
    `District: ${district && en.districts[district]}`,
    `Type: ${en.dist.kinds[kind].replace('I’m', 'I am')}`,
    form.business && `Business: ${form.business}`,
    form.note && `Note: ${form.note}`,
    `Website language: ${lang}`,
  ].filter(Boolean).join('\n');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('sending');
    try {
      await sendMail({ name: form.name, email: EMAIL, subject: 'Distributor Application', message: summary() });
      setStatus('done');
      setForm(EMPTY);
      setDistrict('');
    } catch (error) {
      console.error('Application not sent:', error);
      setStatus('error');
    }
  };

  const viaWhatsApp = () => {
    if (formRef.current?.reportValidity()) window.open(whatsapp(summary()), '_blank', 'noopener');
  };

  return (
    <section id="distributor" className="dist">
      <div className="dist-head">
        <h2>{d.title}</h2>
        <p>{d.intro}</p>
      </div>

      <Lorry />

      <div className="dist-body">
        <ol className="dist-steps">
          {d.steps.map((s, i) => (
            <li key={i}><b>{i + 1}</b><div><h3>{s.title}</h3><p>{s.text}</p></div></li>
          ))}
        </ol>

        <div className="dist-apply">
          <div className="dist-map">
            <p aria-live="polite" key={district}>{district ? d.picked(t.districts[district]) : d.tap}</p>
            {/* The District list in the form does the same job for keyboards and screen readers */}
            <svg viewBox="-10 -10 480 815" aria-hidden="true">
              {SriLanka.locations.map((l: { id: DistrictId; path: string }) => (
                <path key={l.id} d={l.path} className={l.id === district ? 'on' : ''} onClick={() => setDistrict(l.id)}>
                  <title>{t.districts[l.id]}</title>
                </path>
              ))}
            </svg>
          </div>

          {status === 'done' ? (
            <div className="form-card form-done" role="status">
              <h3>{d.doneTitle}</h3>
              <p>{d.doneText}</p>
              <button type="button" className="btn btn-ink" onClick={() => setStatus('idle')}>{t.form.again}</button>
            </div>
          ) : (
            <form ref={formRef} className="form-card" onSubmit={submit}>
              <h3>{d.formTitle}</h3>
              <div className="form-pair">
                <label htmlFor={`${id}-name`}>{d.name}<input {...field('name')} type="text" autoComplete="name" required /></label>
                <label htmlFor={`${id}-phone`}>{d.phone}<input {...field('phone')} type="tel" autoComplete="tel" inputMode="tel" pattern="[0-9+\(\) \-]{9,18}" title="077 123 4567" required /></label>
              </div>
              <div className="form-pair">
                <label htmlFor={`${id}-district`}>{d.district}
                  <select id={`${id}-district`} value={district} onChange={(e) => setDistrict(e.target.value as DistrictId)} required>
                    <option value="" disabled>{d.choose}</option>
                    {DISTRICTS.map((k) => <option key={k} value={k}>{t.districts[k]}</option>)}
                  </select>
                </label>
                <label htmlFor={`${id}-business`}>{d.business}<input {...field('business')} type="text" autoComplete="organization" /></label>
              </div>
              <fieldset>
                <legend>{d.kind}</legend>
                <div className="chips">
                  {KINDS.map((k) => (
                    <label key={k} className="chip"><input type="radio" name={`${id}-kind`} checked={kind === k} onChange={() => setKind(k)} /><span>{d.kinds[k]}</span></label>
                  ))}
                </div>
              </fieldset>
              <label htmlFor={`${id}-note`}>{d.note}<textarea {...field('note')} rows={3} placeholder={d.notePlaceholder} /></label>
              {status === 'error' && <p className="form-error" role="alert">{t.form.error}</p>}
              <div className="form-actions">
                <button type="submit" className="btn btn-ink" disabled={status === 'sending'}>{status === 'sending' ? t.form.sending : d.send}</button>
                <button type="button" className="btn btn-line" onClick={viaWhatsApp}>{d.whatsapp}</button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};

export default Distributor;
