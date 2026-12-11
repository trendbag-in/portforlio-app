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

      <AtlasEssay />
    </div>
  );
};

const CITES = [
  'Emma Tarlo, Clothing Matters: Dress and Identity in India (Hurst, 1996)',
  'Mukulika Banerjee and Daniel Miller, The Sari (Berg, 2003)',
  'Kamaladevi Chattopadhyay, Handicrafts of India (Indian Council for Cultural Relations, 1975)',
  'Jasleen Dhamija and Jyotindra Jain (eds.), Handwoven Fabrics of India (Mapin, 1989)',
  'Rosemary Crill (ed.), The Fabric of India (V&A Publishing, 2015)',
  'The Geographical Indications of Goods (Registration and Protection) Act, 1999',
  'Roland Barthes, The Fashion System (1967)',
  'Dick Hebdige, Subculture: The Meaning of Style (Methuen, 1979)'
];
const Cite = ({ n }) => <sup className="atlas-cite"><a href={`#cite-${n}`}>[{n}]</a></sup>;
const SECTIONS = ['Why an Atlas', 'Craft, cloth and style', 'How an entry is written', 'Pictures', 'What the Atlas is not', 'Corrections and new entries', 'Citations'];

// the long-form "how it is made" essay under the index
const AtlasEssay = () => (
  <section className="atlas-essay" aria-labelledby="atlas-how">
    <h2 id="atlas-how">How the Atlas is made</h2>

    <nav className="atlas-contents" aria-label="Contents">
      <ol>
        {SECTIONS.map((t, i) => (
          <li key={t}><a href={`#s${i + 1}`}><span>{String(i + 1).padStart(2, '0')}</span>{t}</a></li>
        ))}
      </ol>
    </nav>

    <div className="atlas-essay-body">
      <h3 id="s1"><span>§01</span>Why an Atlas</h3>
      <p>
        Most people in India dress from more than one tradition at once. One wardrobe can hold a mother&rsquo;s
        Kanjeevaram, a block-printed kurta from a crafts fair, jeans and a gym tee, and its owner moves between them in
        the same week. Choosing among them is also choosing how to be seen <Cite n={1} />, and the sari alone carries
        that choice for millions of women every day <Cite n={2} />.
      </p>
      <p>
        The words for these clothes are loose. One cloth is sold under three spellings, a printed polyester borrows the
        name of a handwoven silk, and an internet aesthetic arrives with a name but no history. When the TrendBag app
        reads a look and tags it, it needs names that mean one thing. The Atlas is where those names are written down:
        what each covers, where it comes from, and what the claim rests on.
      </p>

      <h3 id="s2"><span>§02</span>Craft, cloth and style</h3>
      <p>
        There are three kinds of entry. A <em>craft</em> is a way of making: a technique, its tools and materials, and
        the people and places that practise it, such as <Link to="/atlas/ajrakh">ajrakh</Link> block printing or{' '}
        <Link to="/atlas/chikankari">chikankari</Link> embroidery. A <em>textile</em> is a named cloth, usually tied to
        a place, such as <Link to="/atlas/banarasi">Banarasi</Link> brocade or{' '}
        <Link to="/atlas/pochampally">Pochampally</Link> ikat. An <em>aesthetic</em> is a way of putting clothes
        together, from <Link to="/atlas/south-indian-classic">South Indian classic</Link> dressing to{' '}
        <Link to="/atlas/minimalist">minimalism</Link>.
      </p>
      <p>
        Crafts come first because the other two depend on them. A textile is what crafts produce in a particular place,
        and many aesthetics are assembled from those textiles. India&rsquo;s handloom and craft traditions have been
        surveyed and collected for decades <Cite n={3} /> <Cite n={4} /> <Cite n={5} />, and the Atlas builds on that
        work rather than starting again.
      </p>

      <h3 id="s3"><span>§03</span>How an entry is written</h3>
      <dl className="atlas-principles">
        <div>
          <dt>Sources before sentences</dt>
          <dd>Every entry lists the works it rests on. A claim none of them supports is left out, however often it is repeated elsewhere.</dd>
        </div>
        <div>
          <dt>Place and maker</dt>
          <dd>
            An entry names the region, and the community or cluster that practises a craft where the sources say so.
            Where a name is registered as a Geographical Indication, the registry record is cited <Cite n={6} />.
            Registration protects a name; it is not a mark of quality.
          </dd>
        </div>
        <div>
          <dt>The cloth and its look-alikes</dt>
          <dd>Many craft names are also used for machine-made versions. Where the sources allow, an entry says how the handmade cloth is made, so a reader can tell the two apart.</dd>
        </div>
        <div>
          <dt>Description, not praise</dt>
          <dd>Entries say what something looks like, how it is made and when it is worn. Words such as authentic or timeless describe a feeling, not a garment, and are kept out.</dd>
        </div>
        <div>
          <dt>Names as wearers use them</dt>
          <dd>The heading is the name most people use. Other spellings and regional names sit beside it, so a search for any of them finds the entry.</dd>
        </div>
        <div>
          <dt>Styles travel</dt>
          <dd>
            Clothes carry meaning much as words do, and a style changes meaning as it moves from one group to another{' '}
            <Cite n={7} /> <Cite n={8} />. An aesthetic entry records where a style first held together and how it
            changed as it spread.
          </dd>
        </div>
      </dl>

      <h3 id="s4"><span>§04</span>Pictures</h3>
      <p>
        Pictures come from museum open-access collections and Wikimedia Commons, under the licence shown beside each one.
        Most show the object itself, a sari or a printed length, rather than a model, so the cloth is what you look at.
        The Atlas uses no AI-made images.
      </p>

      <h3 id="s5"><span>§05</span>What the Atlas is not</h3>
      <p>
        It is not complete. It starts with the crafts, cloths and styles that turn up most often in looks posted on
        TrendBag, and grows from there. It is not a ruling on who may wear what. And it is not a catalogue: no entry is
        paid for, and entries do not link to products.
      </p>

      <h3 id="s6"><span>§06</span>Corrections and new entries</h3>
      <p>
        Write to <a href="mailto:team@trendbag.in">team@trendbag.in</a>. To correct an entry, say what is wrong and send
        the source that shows it. To propose a new one, send its name and any other names it goes by, a few sentences on
        what it is and where it is made or worn, three to five pictures you have the right to share, and any sources you
        know. A name is added once it is used the same way by more than one group of people and enough has been written
        about it to source an entry.
      </p>

      <h3 id="s7"><span>§07</span>Citations</h3>
      <ol className="atlas-cites">
        {CITES.map((c, i) => (
          <li key={c} id={`cite-${i + 1}`}><span>[{i + 1}]</span>{c}</li>
        ))}
      </ol>
    </div>
  </section>
);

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
          {/* the sourced article replaces the older one-line definition, which some sources contradict */}
          {e.article?.length > 0 ? (
            e.article.map((para, i) => <p key={i} className={i === 0 ? 'atlas-lead' : undefined}>{para}</p>)
          ) : (
            <>
              {e.definition && <p className="atlas-def">{e.definition}</p>}
              {e.context && <p>{e.context}</p>}
            </>
          )}
          {!e.definition && !e.article?.length && (
            <p className="atlas-muted">Definition not written yet. The sources below are in place.</p>
          )}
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
