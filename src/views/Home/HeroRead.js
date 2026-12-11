import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { LOOKS } from '../../data/looks';
import { useHome, PLAY_URL, WEB_APP_URL } from '../../hooks/home';
import { useAtlas } from '../../hooks/atlas';
import { prefersReducedMotion } from '../../hooks/motion';
import './HeroRead.css';

// Hero demo: one real look is "read" on screen: scan, garment pins, measured colours, aesthetics.
const LOCAL = new Set(LOOKS.map((l) => l.id.slice(0, 8)));
const STEPS = [0, 700, 1900, 3100, 3900]; // photo, scan, pins, palette, aesthetics (ms)
const HOLD = 7600;

const ext = { target: '_blank', rel: 'noopener noreferrer' };

export default function HeroRead() {
  const home = useHome();
  const atlas = useAtlas();
  const slugs = useMemo(() => new Set((atlas?.entries || []).map((e) => e.slug)), [atlas]);

  const looks = useMemo(() => (home?.looks || [])
    .map((l) => ({ ...l, id8: l.image.split('/').pop().slice(0, 8) }))
    .filter((l) => LOCAL.has(l.id8) && l.garments?.length >= 2)
    .slice(0, 5)
    .map((l) => ({ ...l, src: `/img/looks/${l.id8}.jpg`, thumb: `/img/looks/${l.id8}-360.jpg` })), [home]);

  const [i, setI] = useState(0);
  const [step, setStep] = useState(0);
  const still = prefersReducedMotion();

  useEffect(() => {
    if (!looks.length) return undefined;
    if (still) { setStep(STEPS.length); return undefined; }
    setStep(0);
    const t = STEPS.map((ms, s) => setTimeout(() => setStep(s + 1), ms));
    t.push(setTimeout(() => setI((v) => (v + 1) % looks.length), HOLD));
    return () => t.forEach(clearTimeout);
  }, [i, looks.length, still]);

  const look = looks[i];

  return (
    <section className="hr container" aria-label="TrendBag">
      <div className="hr-text">
        <h1 className="hr-h1">India’s style, catalogued by the people who wear it</h1>
        <p className="hr-lede">
          Real looks posted on TrendBag. The app reads each one for its pieces, colours and aesthetic, and files it
          under a name in the Atlas.
        </p>
        <div className="hr-actions">
          <a className="hero-action hero-action--primary" href={PLAY_URL} {...ext}>Get the app</a>
          <a className="hero-action" href={WEB_APP_URL} {...ext}>Open in browser</a>
        </div>

        {/* always rendered at full size, so nothing moves when the looks arrive */}
        <div className="hr-strip" role="group" aria-label="Choose a look">
            {looks.length > 1 && looks.map((l, n) => (
              <button key={l.id} type="button" aria-pressed={n === i} onClick={() => setI(n)}
                className={n === i ? 'is-on' : ''} style={n === i ? { '--hold': `${HOLD}ms` } : undefined}>
                <img src={l.thumb} alt="" loading="lazy" />
                <span className="hr-bar" aria-hidden="true" />
              </button>
            ))}
        </div>
      </div>

      {!look && <figure className="hr-read" aria-hidden="true"><div className="hr-photo" /></figure>}
      {look && (
        <figure className="hr-read" data-step={step} key={look.id}>
          <div className="hr-photo">
            <img src={look.src} alt={look.title} />
            <span className="hr-scan" aria-hidden="true" />
            {look.garments.filter((g) => g.point).slice(0, 4).map((g, n) => (
              <span key={g.name} className={`hr-pin ${g.point.x > 0.55 ? 'hr-pin--l' : ''}`}
                style={{ left: `${g.point.x * 100}%`, top: `${g.point.y * 100}%`, '--n': n }}>
                <i aria-hidden="true" />
                <b>{g.name.replace(/^(Women's|Men's|Unisex) /, '').split(' ').slice(-3).join(' ')}</b>
              </span>
            ))}
          </div>

          <figcaption className="hr-meta">
            <div className="hr-row">
              <span className="hr-label">Colours</span>
              <ul className="hr-swatches">
                {look.palette.map((p, n) => (
                  <li key={p.hex} style={{ '--n': n }}>
                    <span style={{ background: p.hex }} />{p.name}
                  </li>
                ))}
              </ul>
            </div>
            <div className="hr-row">
              <span className="hr-label">Aesthetic</span>
              <ul className="hr-tags">
                {look.aesthetics.slice(0, 3).map((a, n) => (
                  <li key={a.slug} style={{ '--n': n }}>
                    {slugs.has(a.slug) ? <Link to={`/atlas/${a.slug}`}>{a.name}</Link> : a.name}
                  </li>
                ))}
              </ul>
            </div>
          </figcaption>
        </figure>
      )}
    </section>
  );
}
