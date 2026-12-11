import React, { useEffect } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import LetterIndex from '../../components/LetterIndex/LetterIndex';
import { useAtlas, KINDS } from '../../hooks/atlas';
import './Atlas.css';

const ext = { target: '_blank', rel: 'noopener noreferrer' };
const kindOf = (k) => KINDS.find((x) => x.kind === k) || KINDS[0];

// /atlas: one kind at a time, lettered, then how the Atlas is made.
export const AtlasIndex = () => {
  const atlas = useAtlas();
  const [params, setParams] = useSearchParams();
  const kind = kindOf(params.get('kind')).kind;
  const entries = atlas?.entries.filter((e) => e.kind === kind) || [];

  useEffect(() => {
    document.title = 'Atlas: Indian and global fashion aesthetics, textiles and crafts | TrendBag';
  }, []);

  return (
    <div className="container atlas-page">
      <header className="atlas-header">
        <h1 className="atlas-h1">Atlas</h1>
        <p className="atlas-intro">
          What people wear says more than they put into words. The Atlas names the aesthetics, textiles and crafts that
          turn up in Indian wardrobes, says where each comes from, and shows the sources it rests on.
        </p>
      </header>

      <nav className="atlas-kinds" aria-label="Atlas sections">
        {KINDS.map((k) => (
          <button
            key={k.kind}
            type="button"
            aria-pressed={k.kind === kind}
            onClick={() => setParams(k.kind === KINDS[0].kind ? {} : { kind: k.kind })}
          >
            {k.label}
          </button>
        ))}
      </nav>

      {atlas === undefined ? (
        <p className="atlas-muted">Loading…</p>
      ) : (
        <LetterIndex key={kind} entries={entries} />
      )}

      <section className="atlas-essay" aria-labelledby="atlas-how">
        <h2 id="atlas-how">How the Atlas is made</h2>
        <ol>
          <li>
            <h3>What an entry is</h3>
            <p>
              Each entry names one aesthetic, textile or craft as people wear it. It describes what it looks like, where it
              comes from and when it is worn, and links to related entries. Looks on TrendBag are tagged with the same
              names, so every entry also leads to real outfits.
            </p>
          </li>
          <li>
            <h3>Sources</h3>
            <p>
              Every entry lists the works it rests on: the Geographical Indications Registry, museum collections, books
              and the fashion press. Where a name is a registered Geographical Indication, the registry record is cited.
              Some entries have their sources but no written definition yet; those are marked.
            </p>
          </li>
          <li>
            <h3>Images</h3>
            <p>
              Pictures come from museum open-access collections and Wikimedia Commons, under the licence shown beside
              each one. The Atlas uses no AI-made images.
            </p>
          </li>
          <li>
            <h3>Corrections and new entries</h3>
            <p>
              Write to <a href="mailto:team@trendbag.in">team@trendbag.in</a>. For a new entry, send the name, a few
              sentences on what it is, three to five pictures you have the right to share, and where the style is worn.
            </p>
          </li>
        </ol>
      </section>
    </div>
  );
};

const credit = (i) => [i.depicts, i.author, i.license].filter(Boolean).join('. ');

// /atlas/:slug
export const AtlasEntry = () => {
  const { slug } = useParams();
  const atlas = useAtlas();
  const e = atlas?.entries.find((x) => x.slug === slug);
  const k = e && kindOf(e.kind);
  const siblings = e ? atlas.entries.filter((x) => x.kind === e.kind) : [];
  const at = siblings.indexOf(e);
  const prev = siblings[at - 1];
  const next = siblings[at + 1];

  useEffect(() => {
    if (e) document.title = `${e.name}: ${k.one.toLowerCase()} | TrendBag Atlas`;
  }, [e, k]);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  if (atlas === undefined) {
    return (
      <div className="container atlas-page">
        <p className="atlas-muted">Loading…</p>
      </div>
    );
  }
  if (!e) {
    return (
      <div className="container atlas-page">
        <p className="atlas-crumb"><Link to="/atlas">Atlas</Link></p>
        <h1 className="atlas-name">Not in the Atlas</h1>
        <p className="atlas-muted">There is no entry at this address. <Link to="/atlas">See all entries</Link>.</p>
      </div>
    );
  }

  return (
    <article className="container atlas-page">
      <p className="atlas-crumb">
        <Link to="/atlas">Atlas</Link>
        <span aria-hidden="true"> / </span>
        <Link to={e.kind === KINDS[0].kind ? '/atlas' : `/atlas?kind=${e.kind}`}>{k.label}</Link>
      </p>

      <h1 className="atlas-name">{e.name}</h1>

      <dl className="atlas-meta">
        <div><dt>Entry</dt><dd>{k.one}</dd></div>
        {e.region.length > 0 && <div><dt>Region</dt><dd>{e.region.join(', ')}</dd></div>}
        {e.aliases.length > 0 && <div><dt>Also</dt><dd>{e.aliases.join(', ')}</dd></div>}
      </dl>

      <div className="atlas-body">
        <div className="atlas-text">
          {e.definition ? (
            <p className="atlas-def">{e.definition}</p>
          ) : (
            <p className="atlas-muted">Definition not written yet. The sources below are in place.</p>
          )}
          {e.context && <p>{e.context}</p>}
          {e.related.length > 0 && (
            <div className="atlas-related">
              <span>Related</span>
              <div className="atlas-related-links">
                {e.related.map((r) => (
                  <Link key={r.slug} to={`/atlas/${r.slug}`}>{r.name}</Link>
                ))}
              </div>
            </div>
          )}
        </div>

        {e.images.length > 0 && (
          <div className="atlas-images">
            {e.images.map((i, idx) => (
              <figure key={i.src} className="atlas-figure" style={{ '--i': idx }}>
                <div className="atlas-frame">
                  <img src={i.src} alt={i.depicts || e.name} loading={idx === 0 ? 'eager' : 'lazy'} decoding="async" />
                </div>
                <figcaption>
                  <a href={i.page} {...ext}>{credit(i)}</a>
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </div>

      {e.references.length > 0 && (
        <section className="atlas-sources" aria-labelledby="atlas-sources">
          <h2 id="atlas-sources">Sources</h2>
          <ol>
            {e.references.map((r) => (
              <li key={r.url}>
                <a href={r.url} {...ext}>{r.title}</a>
                {[r.author, r.publisher, r.year].filter(Boolean).join(', ') && (
                  <span>{[r.author, r.publisher, r.year].filter(Boolean).join(', ')}</span>
                )}
              </li>
            ))}
          </ol>
        </section>
      )}

      <nav className="atlas-pager" aria-label={`Other ${k.label.toLowerCase()}`}>
        {prev ? <Link to={`/atlas/${prev.slug}`}>← {prev.name}</Link> : <span />}
        {next ? <Link to={`/atlas/${next.slug}`}>{next.name} →</Link> : <span />}
      </nav>
    </article>
  );
};
