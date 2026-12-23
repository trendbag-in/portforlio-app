import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Navbar from '../../components/Navbar/Navbar';
import { ContactView, FooterView } from '..';
import '../../pages/Marketing/MarketingPage.css';
import './FindCreators.css';

const CTA = { label: 'Request early access', href: '#contact' };

// build/data/creators.json: written by scripts/seo-build.js from the public directory API
let cache;
const useDirectory = () => {
  const [data, setData] = useState(cache);
  useEffect(() => {
    if (cache) return;
    fetch('/data/creators.json')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setData((cache = d || { pages: [], niches: [] })))
      .catch(() => setData((cache = { pages: [], niches: [] })));
  }, []);
  return data;
};

const lower = (s) => s.charAt(0).toLowerCase() + s.slice(1);
const countText = (n) => (n === 1 ? '1 creator listed' : n ? `${n} creators listed` : 'Joining now');
const initials = (c) => (c.name || c.handle).replace(/[^\p{L}\p{N}]/gu, '').slice(0, 2).toUpperCase();

const CreatorCard = ({ c }) => {
  const meta = [c.formats.join(', '), c.languages.join(', ')].filter(Boolean).join(' · ');
  return (
    <li className="fc-card">
      <div className="fc-head">
        <span className="fc-av" aria-hidden="true">
          {c.avatar ? <img src={c.avatar} alt="" width="40" height="40" loading="lazy" /> : initials(c)}
        </span>
        <div>
          <h3>{c.handle}</h3>
          {c.name && <span className="fc-muted">{c.name}</span>}
        </div>
        {c.tier && <span className="fc-chip">{c.tier}</span>}
      </div>
      <div className="fc-posts">
        {[0, 1, 2].map((k) =>
          c.posts[k] ? <img key={k} src={c.posts[k]} alt="Recent post" loading="lazy" /> : <span key={k} aria-hidden="true" />
        )}
      </div>
      {c.niches.length > 0 && <p className="fc-tags">{c.niches.join(' · ')}</p>}
      {meta && <p className="fc-muted">{meta}</p>}
      <div className="fc-foot">
        {c.band ? <span>Engagement <b>{c.band}</b></span> : <span />}
        <a href="#contact" aria-label={`Contact ${c.handle} through TrendBag`}>Contact</a>
      </div>
    </li>
  );
};

const Niches = ({ niches, skip, heading }) => (
  <section id="niches" className="mk-section section-block">
    <div className="container">
      <div className="section-head"><h2>{heading}</h2></div>
      <ul className="fc-niches">
        {niches.filter((n) => n.slug !== skip).map((n) => (
          <li key={n.slug}>
            <Link to={`/find-creators/${n.slug}`}>
              <span>{n.label}</span>
              <span className="fc-muted">{countText(n.count)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

// /find-creators and /find-creators/:niche
const FindCreators = () => {
  const { niche: slug } = useParams();
  const data = useDirectory();
  const path = slug ? `/find-creators/${slug}` : '/find-creators';
  const page = data?.pages.find((p) => p.path === path);
  const niche = slug && data?.niches.find((n) => n.slug === slug);
  // an empty niche page talks to creators (join and get listed); everything else talks to brands
  const forCreators = Boolean(niche && !niche.creators.length);

  useEffect(() => {
    if (page) document.title = page.title;
  }, [page]);

  return (
    <>
      <Navbar cta={CTA} />
      <main id="main" tabIndex={-1} className="mk-page">
        {!data ? (
          <div className="container fc-loading">Loading…</div>
        ) : !page ? (
          <div className="container fc-loading">
            There is no such niche. <Link to="/find-creators">See all niches</Link>.
          </div>
        ) : (
          <>
            <header id="top" className="mk-hero section-block">
              <div className="container">
                <nav className="mk-crumbs" aria-label="Breadcrumb">
                  <Link to="/">Home</Link>
                  <span aria-hidden="true">/</span>
                  {slug ? <Link to="/find-creators">Find creators</Link> : <span>Find creators</span>}
                  {niche && <><span aria-hidden="true">/</span><span>{niche.label}</span></>}
                </nav>
                <p className="tb-kicker tb-kicker--start">Creator directory</p>
                <h1 className="tb-display mk-h1">{page.h1}</h1>
                <p className="section-lede mk-lede">{page.lede}</p>
                {forCreators ? (
                  <a className="tb-btn tb-btn--primary mk-hero-cta" href={data.signup}>Join as a creator</a>
                ) : (
                  <a className="tb-btn tb-btn--primary mk-hero-cta" href="#contact">{CTA.label}</a>
                )}
              </div>
            </header>

            {niche && niche.creators.length > 0 && (
              <section id="creators" className="mk-section section-block">
                <div className="container">
                  <div className="section-head"><h2>{niche.label} creators listed on TrendBag</h2></div>
                  <ul className="fc-grid">
                    {niche.creators.map((c) => <CreatorCard key={c.id || c.handle} c={c} />)}
                  </ul>
                </div>
              </section>
            )}

            {niche && !niche.creators.length && (
              <section id="creators" className="mk-section section-block">
                <div className="container">
                  <div className="section-head">
                    <h2>Creators in {lower(niche.label)} are joining now</h2>
                    <p className="section-lede">
                      No {lower(niche.label)} creator has turned on the listing yet. Creators appear here once they join
                      TrendBag and choose to be shown to brands.
                    </p>
                  </div>
                  <ol className="mk-grid mk-grid--steps">
                    {[
                      ['Join the creator waitlist', 'Free to join. Access opens on 26 January for creators with 2,000+ Instagram followers.'],
                      ['Connect your Instagram', 'TrendBag reads your public posts to work out your niches, formats and languages.'],
                      ['Turn on the brand directory', 'In Account & privacy, switch on Show me in the brand directory. You can switch it off at any time.']
                    ].map(([t, b], i) => (
                      <li key={t} className="tb-card mk-card">
                        <span className="tb-num mk-step">{String(i + 1).padStart(2, '0')}</span>
                        <h3>{t}</h3>
                        <p>{b}</p>
                      </li>
                    ))}
                  </ol>
                  <a className="tb-btn tb-btn--primary fc-join" href={data.signup}>Join as a creator</a>
                </div>
              </section>
            )}

            {!slug && <Niches niches={data.niches} heading="Creators by niche" />}

            <section id={data.contact.id} className="mk-section section-block">
              <div className="container">
                <div className="section-head"><h2>{data.contact.heading}</h2></div>
                <ol className="mk-grid">
                  {data.contact.items.map((it) => (
                    <li key={it.title} className="tb-card mk-card">
                      <h3>{it.title}</h3>
                      <p>{it.body}</p>
                    </li>
                  ))}
                </ol>
              </div>
            </section>

            {slug ? (
              <Niches niches={data.niches} skip={slug} heading="Browse other niches" />
            ) : (
              <section id="faq" className="mk-section section-block">
                <div className="container">
                  <div className="mk-faq">
                    <h2>Frequently asked questions</h2>
                    {data.faq.map((f) => (
                      <details key={f.q} className="mk-faq-item">
                        <summary>{f.q}</summary>
                        <p>{f.a}</p>
                      </details>
                    ))}
                  </div>
                </div>
              </section>
            )}
          </>
        )}
        <ContactView key={forCreators ? 'creator' : 'brand'} defaultRole={forCreators ? 'creator' : 'brand'} />
      </main>
      <FooterView />
    </>
  );
};

export default FindCreators;
