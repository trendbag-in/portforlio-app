import React, { useState, useEffect, useLayoutEffect, useRef, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import LetterIndex from '../../components/LetterIndex/LetterIndex';
import { LOOKS } from '../../data/looks';
import { useHome, PLAY_URL, WEB_APP_URL } from '../../hooks/home';
import { useAtlas, KINDS } from '../../hooks/atlas';
import { prefersReducedMotion } from '../../hooks/motion';
import HeroRead from './HeroRead';
import Wardrobe from '../Wardrobe/Wardrobe';
import Trip from '../Trip/Trip';
import './Home.css';

const ext = { target: '_blank', rel: 'noopener noreferrer' };
const no = (i) => String(i + 1).padStart(2, '0');
const alt = (l) => (l.title ? `${l.title}, posted by @${l.handle}` : 'An outfit posted on TrendBag');

// Fallback founder looks, used only if /data/home.json has not loaded or is missing
const FALLBACK = LOOKS.slice(0, 9).map((l) => ({
  id: l.id,
  image: l.src,
  title: '',
  handle: '',
  href: WEB_APP_URL,
  aesthetics: [],
  garments: [],
  palette: [],
  products: []
}));

/* ---------- 2. Looks Gallery (Scroll reveal + Hover 3D tilt & sheen + FLIP filter) ---------- */

const LookCard = ({ look, index, eager, spanClass, isVisible }) => {
  const tiltRef = useRef(null);
  const rafRef = useRef(0);
  const stateRef = useRef({ rx: 0, ry: 0, sx: 50, sy: 50 });

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  const onPointerMove = (e) => {
    if (e.pointerType !== 'mouse' || prefersReducedMotion()) return;
    const el = tiltRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = Math.min(1, Math.max(0, (e.clientX - r.left) / Math.max(1, r.width)));
    const py = Math.min(1, Math.max(0, (e.clientY - r.top) / Math.max(1, r.height)));
    stateRef.current = {
      rx: (0.5 - py) * 11,
      ry: (px - 0.5) * 12,
      sx: px * 100,
      sy: py * 100
    };
    if (!rafRef.current) {
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = 0;
        const { rx, ry, sx, sy } = stateRef.current;
        el.style.setProperty('--card-rx', `${rx.toFixed(2)}deg`);
        el.style.setProperty('--card-ry', `${ry.toFixed(2)}deg`);
        el.style.setProperty('--sheen-x', `${sx.toFixed(1)}%`);
        el.style.setProperty('--sheen-y', `${sy.toFixed(1)}%`);
      });
    }
  };

  const onPointerLeave = () => {
    cancelAnimationFrame(rafRef.current);
    rafRef.current = 0;
    const el = tiltRef.current;
    if (!el) return;
    el.style.setProperty('--card-rx', '0deg');
    el.style.setProperty('--card-ry', '0deg');
  };

  return (
    <li
      className={`look-card ${spanClass} ${isVisible ? 'is-in' : ''}`}
      data-look-id={look.id}
    >
      <div className="look-reveal">
        <a
          href={look.href || WEB_APP_URL}
          className="look-link"
          {...ext}
          onPointerMove={onPointerMove}
          onPointerLeave={onPointerLeave}
        >
          <div ref={tiltRef} className="look-tilt">
            <div className="look-media">
              <img
                src={look.image}
                alt={alt(look)}
                loading={eager ? 'eager' : 'lazy'}
                decoding="async"
              />
              <span className="look-sheen" aria-hidden="true" />
            </div>
          </div>

          <span className="look-cap">
            <span className="look-n">{no(index)}</span>
            <span className="look-meta">
              <span className="look-title">{look.title}</span>
              <span className="look-sub">
                {[look.aesthetics?.[0]?.name, look.handle && `@${look.handle}`].filter(Boolean).join(' · ')}
              </span>
            </span>
          </span>
        </a>
      </div>
    </li>
  );
};

const PREFERRED_FILTERS = ['Ethnic Traditional', 'Minimalist', 'Resort Wear', 'Boho', 'Kurta Casual'];

const Looks = ({ looks }) => {
  const filters = useMemo(() => {
    const counts = new Map();
    looks.forEach((l) => {
      (l.aesthetics || []).forEach((a) => {
        if (a?.name) counts.set(a.name, (counts.get(a.name) || 0) + 1);
      });
    });
    const eligible = Array.from(counts.entries())
      .filter(([, count]) => count >= 2)
      .map(([name]) => name);
    return eligible.sort((a, b) => {
      const ia = PREFERRED_FILTERS.indexOf(a);
      const ib = PREFERRED_FILTERS.indexOf(b);
      if (ia !== -1 || ib !== -1) return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
      return (counts.get(b) || 0) - (counts.get(a) || 0);
    });
  }, [looks]);

  const [filter, setFilter] = useState('');
  // no "All": one aesthetic at a time keeps the grid to a single row
  const activeFilter = filter || filters[0] || '';
  const [visibleIds, setVisibleIds] = useState(() => new Set());
  const gridRef = useRef(null);
  const prevRectsRef = useRef(null);

  const shown = useMemo(() => {
    if (!activeFilter) return looks.slice(0, 3);
    return looks.filter((l) => l.aesthetics?.some((a) => a.name === activeFilter)).slice(0, 4);
  }, [looks, activeFilter]);

  // Scroll-driven entrance observer fallback (paired with CSS animation-timeline: view())
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return undefined;

    if (prefersReducedMotion()) {
      setVisibleIds(new Set(looks.map((l) => l.id)));
      return undefined;
    }

    const cards = Array.from(grid.querySelectorAll('[data-look-id]'));
    const io = new IntersectionObserver(
      (entries) => {
        const newlyVisible = [];
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('data-look-id');
            if (id) newlyVisible.push(id);
            io.unobserve(entry.target);
          }
        });
        if (newlyVisible.length) {
          setVisibleIds((prev) => {
            const next = new Set(prev);
            newlyVisible.forEach((id) => next.add(id));
            return next;
          });
        }
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.05 }
    );

    cards.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [looks, activeFilter]);

  // Capture bounding rects BEFORE changing filter (FLIP: First)
  const applyFilter = (nextFilter) => {
    if (nextFilter === activeFilter) return;
    if (!prefersReducedMotion() && gridRef.current) {
      const map = new Map();
      gridRef.current.querySelectorAll('[data-look-id]').forEach((el) => {
        map.set(el.getAttribute('data-look-id'), el.getBoundingClientRect());
      });
      prevRectsRef.current = map;
    } else {
      prevRectsRef.current = null;
    }
    setFilter(nextFilter);
  };

  // FLIP: Last -> Invert -> Play
  useLayoutEffect(() => {
    const prevRects = prevRectsRef.current;
    const grid = gridRef.current;
    if (!prevRects || !grid || prefersReducedMotion()) return undefined;
    prevRectsRef.current = null;

    const items = Array.from(grid.querySelectorAll('[data-look-id]'));
    const animated = [];
    let enterIndex = 0;

    items.forEach((el) => {
      const id = el.getAttribute('data-look-id');
      const next = el.getBoundingClientRect();
      const prev = prevRects.get(id);

      if (prev) {
        const dx = prev.left - next.left;
        const dy = prev.top - next.top;
        const sx = prev.width / Math.max(1, next.width);
        const sy = prev.height / Math.max(1, next.height);
        if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5 || Math.abs(sx - 1) > 0.01) {
          el.style.transition = 'none';
          el.style.transformOrigin = 'top left';
          el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;
          animated.push({ el, delay: 0 });
        }
      } else {
        el.style.transition = 'none';
        el.style.opacity = '0';
        el.style.transformOrigin = 'center center';
        el.style.transform = 'translate3d(0, 20px, 0) scale(0.96)';
        animated.push({ el, delay: Math.min(enterIndex * 35, 160) });
        enterIndex += 1;
      }
    });

    if (!animated.length) return undefined;

    void grid.offsetHeight;

    animated.forEach(({ el, delay }) => {
      el.style.transition = `transform 480ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms, opacity 360ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms`;
      el.style.transform = 'translate3d(0, 0, 0) scale(1)';
      el.style.opacity = '1';
    });

    const timer = setTimeout(() => {
      animated.forEach(({ el }) => {
        el.style.transition = '';
        el.style.transform = '';
        el.style.transformOrigin = '';
        el.style.opacity = '';
      });
    }, 700);

    return () => clearTimeout(timer);
  }, [activeFilter]);

  const spanClass = shown.length === 4 ? 'look-card--3' : 'look-card--4';

  return (
    <section id="looks" className="container h-section h-section--looks">
      <div className="looks-head">
        <h2 className="h-heading">Looks</h2>
        {filters.length > 0 && (
          <div className="h-filter" role="group" aria-label="Filter looks by aesthetic">
            {filters.map((name) => (
              <button
                key={name}
                type="button"
                aria-pressed={activeFilter === name}
                onClick={() => applyFilter(name)}
              >
                {name}
              </button>
            ))}
          </div>
        )}
      </div>

      <ol ref={gridRef} className={`looks-grid ${shown.length === 2 ? 'looks-grid--2' : ''}`}>
        {shown.map((l, i) => (
          <LookCard
            key={l.id}
            look={l}
            index={i}
            eager={i < 4}
            spanClass={spanClass}
            isVisible={visibleIds.has(l.id) || Boolean(filter)}
          />
        ))}
      </ol>
    </section>
  );
};

/* ---------- 3. Theme of the Week (conditional on snapshot data) ---------- */

const Theme = ({ t }) => {
  const pics = t.entries.length ? t.entries : t.moodboard.map((src) => ({ id: src, image: src }));
  return (
    <section id="theme" className="container h-section">
      <div className="theme-head">
        <p className="h-sublabel">Theme of the week · {t.issue}</p>
        <h2 className="h-heading">{t.title}</h2>
        {t.lede && <p className="h-p">{t.lede}</p>}
      </div>
      {pics.length > 0 && (
        <ol className="theme-grid">
          {pics.slice(0, 4).map((p) => (
            <li key={p.id} className="theme-item">
              {p.href ? (
                <a href={p.href} {...ext}>
                  <img src={p.image} alt={`Entry by @${p.handle}`} loading="lazy" decoding="async" />
                  <span className="look-sub">@{p.handle}</span>
                </a>
              ) : (
                <img src={p.image} alt="" loading="lazy" decoding="async" />
              )}
            </li>
          ))}
        </ol>
      )}
      <a className="h-link" href={t.href} {...ext}>
        Enter from the app
      </a>
    </section>
  );
};

/* ---------- 4. Indian Craftsmanship & Atlas Preview ---------- */

const CRAFT_FEATURE_SLUGS = [
  'banarasi',
  'ajrakh',
  'patola',
  'kalamkari',
  'bandhani',
  'phulkari',
  'sozni',
  'kantha'
];

const CraftPlate = ({ entry }) => {
  const tiltRef = useRef(null);
  const rafRef = useRef(0);
  const stateRef = useRef({ rx: 0, ry: 0, sx: 50, sy: 50 });

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  const onPointerMove = (e) => {
    if (e.pointerType !== 'mouse' || prefersReducedMotion()) return;
    const el = tiltRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = Math.min(1, Math.max(0, (e.clientX - r.left) / Math.max(1, r.width)));
    const py = Math.min(1, Math.max(0, (e.clientY - r.top) / Math.max(1, r.height)));
    stateRef.current = {
      rx: (0.5 - py) * 8,
      ry: (px - 0.5) * 9,
      sx: px * 100,
      sy: py * 100
    };
    if (!rafRef.current) {
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = 0;
        const { rx, ry, sx, sy } = stateRef.current;
        el.style.setProperty('--card-rx', `${rx.toFixed(2)}deg`);
        el.style.setProperty('--card-ry', `${ry.toFixed(2)}deg`);
        el.style.setProperty('--sheen-x', `${sx.toFixed(1)}%`);
        el.style.setProperty('--sheen-y', `${sy.toFixed(1)}%`);
      });
    }
  };

  const onPointerLeave = () => {
    cancelAnimationFrame(rafRef.current);
    rafRef.current = 0;
    const el = tiltRef.current;
    if (!el) return;
    el.style.setProperty('--card-rx', '0deg');
    el.style.setProperty('--card-ry', '0deg');
  };

  const img = entry.images?.[0];

  return (
    <li className="craft-plate">
      <Link
        to={`/atlas/${entry.slug}`}
        className="craft-link"
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
      >
        <div ref={tiltRef} className="craft-tilt">
          <div className="craft-media">
            {img && (
              <img
                src={img.src}
                alt={img.depicts || entry.name}
                loading="lazy"
                decoding="async"
              />
            )}
            <span className="look-sheen" aria-hidden="true" />
          </div>
        </div>
        <div className="craft-meta">
          <div className="craft-head">
            <span className="craft-name">{entry.name}</span>
            {entry.region?.[0] && <span className="craft-region">{entry.region[0]}</span>}
          </div>
          {entry.definition && <p className="craft-def">{entry.definition}</p>}
        </div>
      </Link>
    </li>
  );
};

const AtlasSection = () => {
  const atlas = useAtlas();
  const [kind, setKind] = useState(KINDS[0].kind);

  const featuredCrafts = useMemo(() => {
    if (!atlas?.entries) return [];
    const bySlug = new Map(atlas.entries.map((e) => [e.slug, e]));
    return CRAFT_FEATURE_SLUGS.map((s) => bySlug.get(s)).filter((e) => e && e.images?.length);
  }, [atlas]);

  const activeEntries = useMemo(
    () => (atlas?.entries ? atlas.entries.filter((e) => e.kind === kind) : []),
    [atlas, kind]
  );

  return (
    <section id="atlas" className="container h-section">
      <div className="atlas-preview-head">
        <h2 className="h-heading">Indian craft &amp; textile Atlas</h2>
        <p className="h-p">
          The weaves, prints, embroideries and aesthetics worn across India. Every entry names the craft, its region
          and the museum and registry sources behind it.
        </p>
      </div>

      {featuredCrafts.length > 0 && (
        <ol className="craft-grid" aria-label="Featured Indian crafts and textiles">
          {featuredCrafts.map((entry) => (
            <CraftPlate key={entry.slug} entry={entry} />
          ))}
        </ol>
      )}

      <div className="atlas-index-wrap">
        <div className="atlas-home-kinds" role="group" aria-label="Atlas sections">
          {KINDS.map((k) => (
            <button
              key={k.kind}
              type="button"
              aria-pressed={k.kind === kind}
              onClick={() => setKind(k.kind)}
            >
              {k.label}
            </button>
          ))}
        </div>
        {activeEntries.length > 0 && <LetterIndex key={kind} entries={activeEntries} />}
      </div>

      <Link className="h-link" to="/atlas">
        All entries
      </Link>
    </section>
  );
};

/* ---------- Page ---------- */

const Home = () => {
  const home = useHome();
  const looks = home?.looks?.length ? home.looks : FALLBACK;

  return (
    <>
      <HeroRead />
      <Looks looks={looks} />
      <Wardrobe />
      <Trip />
      {home?.theme && <Theme t={home.theme} />}
      <AtlasSection />
    </>
  );
};

export default Home;
