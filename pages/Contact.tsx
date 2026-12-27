import React, { memo, useId, useState } from 'react';
import Seo from '../components/Seo';
import PageHero from '../components/PageHero';
import Distributor from '../components/distributor/Distributor';
import { useT } from '../context/LanguageContext';
import { organisation } from '../lib/site';
import { EMAIL, MAP_EMBED, MAP_LINK, PHONE, PHONE_LINK, sendMail, whatsapp } from '../lib/contact';

// Subjects the team already receives by email
const SUBJECTS = { general: 'General Inquiry', order: 'Order', support: 'Support', feedback: 'Feedback' } as const;
type Topic = keyof typeof SUBJECTS;
const EMPTY = { name: '', email: '', message: '' };

const Contact: React.FC = () => {
  const t = useT();
  const c = t.contact;
  const id = useId();
  const [form, setForm] = useState(EMPTY);
  const [topic, setTopic] = useState<Topic>('general');
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');

  const field = (key: keyof typeof EMPTY) => ({
    id: `${id}-${key}`,
    value: form[key],
    required: true,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [key]: e.target.value }),
  });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('sending');
    try {
      await sendMail({ ...form, subject: SUBJECTS[topic] });
      setStatus('done');
      setForm(EMPTY);
    } catch (error) {
      console.error('Message not sent:', error);
      setStatus('error');
    }
  };

  return (
    <div className="page">
      <Seo title={t.meta.contact.title} desc={t.meta.contact.desc} path="/contact" data={organisation} />
      <PageHero flavour="lemon-up" title={c.title} intro={c.intro}>
        <div className="hero-actions">
          <a className="btn btn-green" href={PHONE_LINK}>{PHONE}</a>
          <a className="btn btn-cream" href={whatsapp()} target="_blank" rel="noopener noreferrer">{c.whatsapp}</a>
        </div>
      </PageHero>

      <section className="talk">
        <dl className="talk-list">
          <div><dt>{c.call}</dt><dd><a href={PHONE_LINK}>{PHONE}</a></dd></div>
          <div><dt>{c.whatsapp}</dt><dd><a href={whatsapp()} target="_blank" rel="noopener noreferrer">{c.chat}</a></dd></div>
          <div><dt>{c.email}</dt><dd><a href={`mailto:${EMAIL}`}>{EMAIL}</a><a href="mailto:inquiry@jannahmarketing.lk">inquiry@jannahmarketing.lk</a></dd></div>
          <div><dt>{c.hours}</dt><dd><span>{c.weekdays}</span><span>{c.saturday}</span></dd></div>
        </dl>

        {status === 'done' ? (
          <div className="form-card form-done" role="status">
            <h2>{c.doneTitle}</h2>
            <p>{c.doneText}</p>
            <button type="button" className="btn btn-green" onClick={() => setStatus('idle')}>{t.form.again}</button>
          </div>
        ) : (
          <form className="form-card" onSubmit={submit}>
            <h2>{c.formTitle}</h2>
            <fieldset>
              <legend>{c.topic}</legend>
              <div className="chips">
                {(Object.keys(SUBJECTS) as Topic[]).map((k) => (
                  <label key={k} className="chip"><input type="radio" name={`${id}-topic`} checked={topic === k} onChange={() => setTopic(k)} /><span>{c.topics[k]}</span></label>
                ))}
              </div>
            </fieldset>
            <div className="form-pair">
              <label htmlFor={`${id}-name`}>{c.name}<input {...field('name')} type="text" autoComplete="name" /></label>
              <label htmlFor={`${id}-email`}>{c.emailField}<input {...field('email')} type="email" autoComplete="email" /></label>
            </div>
            <label htmlFor={`${id}-message`}>{c.message}<textarea {...field('message')} rows={5} /></label>
            {status === 'error' && <p className="form-error" role="alert">{t.form.error}</p>}
            <div className="form-actions">
              <button type="submit" className="btn btn-green" disabled={status === 'sending'}>{status === 'sending' ? t.form.sending : c.send}</button>
            </div>
          </form>
        )}
      </section>

      <Distributor />

      <section className="place">
        <iframe src={MAP_EMBED} title={c.map} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
        <div className="place-card">
          <h2>{c.visit}</h2>
          <p>{c.address}</p>
          <a className="btn btn-sun" href={MAP_LINK} target="_blank" rel="noopener noreferrer">{c.directions}</a>
        </div>
      </section>
    </div>
  );
};

export default memo(Contact);
