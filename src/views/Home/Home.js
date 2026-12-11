import React, { useState, useEffect, useLayoutEffect, useRef, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import LetterIndex from '../../components/LetterIndex/LetterIndex';
import { LOOKS } from '../../data/looks';
import { useHome, PLAY_URL, WEB_APP_URL } from '../../hooks/home';
import { useAtlas, KINDS } from '../../hooks/atlas';
import { prefersReducedMotion } from '../../hooks/motion';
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

// Curated editorial trio for the layered hero fallback (until public/img/hero/layer-1..5.png exist)
const HERO_IDS = ['102344867975172099', '102647927410692096', '102390736883716096'];
const READ_ID = '119331920429043712';

const HERO_SWATCH_DEFS = [
  { src: '/img/hero/layer-1.png', label: 'Banarasi silk swatch', depth: 'back', slot: 'swatch-1' },
  { src: '/img/hero/layer-2.png', label: 'Ajrakh block-print swatch', depth: 'back', slot: 'swatch-2' },
  { src: '/img/hero/layer-3.png', label: 'Chikankari embroidery swatch', depth: 'front', slot: 'swatch-3' },
  { src: '/img/hero/layer-4.png', label: 'Bandhani tie-dye swatch', depth: 'front', slot: 'swatch-4' },
  { src: '/img/hero/layer-5.png', label: 'Kutch mirror-work swatch', depth: 'front', slot: 'swatch-5' }
];

// Probes public/img/hero/layer-1.png … layer-5.png via Image decoding so SPA HTML fallbacks
// are rejected cleanly. Falls back to the 3 lead looks from home.json until swatches exist.
function useHeroSwatches() {
  const [swatches, setSwatches] = useState(null);

  useEffect(() => {
    let alive = true;
    const probe = (def) =>
      new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve(img.naturalWidth > 0 ? def : null);
        img.onerror = () => resolve(null);
        img.src = def.src;
      });

    Promise.all(HERO_SWATCH_DEFS.map(probe)).then((results) => {
      if (!alive) return;
      const loaded = results.filter(Boolean);
      setSwatches(loaded.length >= 2 ? loaded : []);
    });

    return () => {
      alive = false;
    };
  }, []);

  return swatches;
}

/* ---------- 1. Layered 3D Hero ---------- */

const LayeredHero = ({ lead }) => {
  const runwayRef = useRef(null);
  const stageRef = useRef(null);
  const stackRef = useRef(null);
  const frontRef = useRef(null);
  const cornerRefs = useRef([]);
  const overRef = useRef(null);
  const overStackRef = useRef(null);
  const swatches = useHeroSwatches();

  useEffect(() => {
    const runway = runwayRef.current;
    const stage = stageRef.current;
    const stack = stackRef.current;
    if (!runway || !stage || !stack) return undefined;

    // Clips the white overlay headline to the exact 3D perspective-projected
    // 4 corners of the foreground photo so overlapped letters invert cleanly on top.
    const syncOverlayClip = () => {
      const over = overRef.current;
      const front = frontRef.current;
      if (!over || !front) return;
      const corners = cornerRefs.current;
      if (corners.length < 4 || corners.some((c) => !c)) {
        over.style.clipPath = 'inset(100% 0 0 0)';
        return;
      }
      const oRect = over.getBoundingClientRect();
      const pts = corners.map((c) => {
        const r = c.getBoundingClientRect();
        return `${(r.left - oRect.left).toFixed(1)}px ${(r.top - oRect.top).toFixed(1)}px`;
      });
      over.style.clipPath = `polygon(${pts.join(', ')})`;
    };

    if (prefersReducedMotion()) {
      stage.style.setProperty('--sp', '0');
      stack.style.setProperty('--rx', '0deg');
      stack.style.setProperty('--ry', '0deg');
      if (overStackRef.current) {
        overStackRef.current.style.setProperty('--rx', '0deg');
        overStackRef.current.style.setProperty('--ry', '0deg');
      }
      syncOverlayClip();
      window.addEventListener('resize', syncOverlayClip);
      return () => window.removeEventListener('resize', syncOverlayClip);
    }

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    let targetRx = 0;
    let targetRy = 0;
    let curRx = 0;
    let curRy = 0;
    let sp = 0;
    let raf = 0;

    const readScroll = () => {
      const rect = runway.getBoundingClientRect();
      const travel = Math.max(1, rect.height - window.innerHeight);
      sp = Math.min(1, Math.max(0, -rect.top / travel));
      // no fade-out: a fully faded stage left a blank screen before the looks
      stage.style.setProperty('--sp', sp.toFixed(4));
      // Touch devices receive scroll-driven 3D tilt instead of hover tilt.
      if (!finePointer) {
        const wave = Math.sin(sp * Math.PI);
        targetRx = (sp - 0.35) * -7;
        targetRy = wave * 5.5;
      }
    };

    const tick = () => {
      raf = 0;
      const lerp = finePointer ? 0.085 : 0.14;
      curRx += (targetRx - curRx) * lerp;
      curRy += (targetRy - curRy) * lerp;
      const rxVal = `${curRx.toFixed(3)}deg`;
      const ryVal = `${curRy.toFixed(3)}deg`;
      stack.style.setProperty('--rx', rxVal);
      stack.style.setProperty('--ry', ryVal);
      if (overStackRef.current) {
        overStackRef.current.style.setProperty('--rx', rxVal);
        overStackRef.current.style.setProperty('--ry', ryVal);
      }
      syncOverlayClip();

      if (Math.abs(targetRx - curRx) > 0.01 || Math.abs(targetRy - curRy) > 0.01) {
        raf = requestAnimationFrame(tick);
      }
    };

    const wake = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      readScroll();
      wake();
    };

    const onPointerMove = (e) => {
      if (!finePointer || e.pointerType !== 'mouse') return;
      const r = stage.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / Math.max(1, r.width)) * 2 - 1;
      const ny = ((e.clientY - r.top) / Math.max(1, r.height)) * 2 - 1;
      targetRy = nx * 8.5;
      targetRx = -ny * 6.5;
      wake();
    };

    const onPointerLeave = () => {
      targetRx = 0;
      targetRy = 0;
      wake();
    };

    readScroll();
    requestAnimationFrame(syncOverlayClip);
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => requestAnimationFrame(syncOverlayClip));
    }

    const ro = new ResizeObserver(() => requestAnimationFrame(syncOverlayClip));
    ro.observe(stage);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    if (finePointer) {
      stage.addEventListener('pointermove', onPointerMove, { passive: true });
      stage.addEventListener('pointerleave', onPointerLeave, { passive: true });
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (finePointer) {
        stage.removeEventListener('pointermove', onPointerMove);
        stage.removeEventListener('pointerleave', onPointerLeave);
      }
    };
  }, [swatches, lead]);

  const useSwatches = swatches && swatches.length >= 2;
  const backSwatches = useSwatches ? swatches.filter((s) => s.depth === 'back') : [];
  const frontSwatches = useSwatches ? swatches.filter((s) => s.depth === 'front') : [];

  const backLooks = lead.slice(0, 2);
  const frontLook = lead[2] || null;
  const headline = 'India’s style, catalogued by the people who wear it';

  return (
    <section id="hero" ref={runwayRef} className="hero-runway">
      <div ref={stageRef} className="hero-sticky">
        <div className="hero-scene">
          <div ref={stackRef} className="hero-stack">
            {/* Back depth layers (behind headline) */}
            {useSwatches
              ? backSwatches.map((s) => (
                  <div
                    key={s.slot}
                    className={`hero-layer hero-layer--swatch hero-layer--${s.slot}`}
                    aria-hidden="true"
                  >
                    <img src={s.src} alt="" decoding="async" />
                  </div>
                ))
              : backLooks.map((l, idx) => (
                  <figure
                    key={l.id}
                    className={`hero-layer hero-layer--look hero-layer--back-${idx + 1}`}
                  >
                    <img src={l.image} alt={alt(l)} loading="eager" decoding="async" />
                  </figure>
                ))}

            {/* Middle plane: Display Headline */}
            <div className="hero-type-plane">
              <div className="hero-type-inner">
                <h1 className="hero-h1">{headline}</h1>
              </div>
            </div>

            {/* Front depth layers (in front of headline) */}
            {useSwatches
              ? frontSwatches.map((s) => (
                  <div
                    key={s.slot}
                    className={`hero-layer hero-layer--swatch hero-layer--${s.slot}`}
                    aria-hidden="true"
                  >
                    <img src={s.src} alt="" decoding="async" />
                  </div>
                ))
              : frontLook && (
                  <figure
                    ref={frontRef}
                    className="hero-layer hero-layer--look hero-layer--front-1"
                  >
                    <img src={frontLook.image} alt={alt(frontLook)} loading="eager" decoding="async" />
                    <span ref={(el) => { cornerRefs.current[0] = el; }} className="hero-c hero-c--tl" aria-hidden="true" />
                    <span ref={(el) => { cornerRefs.current[1] = el; }} className="hero-c hero-c--tr" aria-hidden="true" />
                    <span ref={(el) => { cornerRefs.current[2] = el; }} className="hero-c hero-c--br" aria-hidden="true" />
                    <span ref={(el) => { cornerRefs.current[3] = el; }} className="hero-c hero-c--bl" aria-hidden="true" />
                  </figure>
                )}
          </div>

          {/* Synchronized contrasting headline slice clipped to the foreground photo's exact 3D quad */}
          {!useSwatches && frontLook && (
            <div ref={overRef} className="hero-type-over" aria-hidden="true">
              <div ref={overStackRef} className="hero-stack hero-stack--over">
                <div className="hero-type-plane">
                  <div className="hero-type-inner">
                    <p className="hero-h1 hero-h1--over">{headline}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Grounded editorial footer strip inside the sticky hero */}
        <div className="container hero-foot">
          <p className="hero-lede">
            Real looks posted on TrendBag. The app reads each one for its pieces, aesthetics and colours, and files it
            under a name in the Atlas.
          </p>
          <div className="hero-actions">
            <a className="hero-action hero-action--primary" href={PLAY_URL} {...ext}>
              Get the app
            </a>
            <a className="hero-action" href={WEB_APP_URL} {...ext}>
              Open in browser
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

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

/* ---------- 5. "One look, read by the app" with animated SVG leader lines ---------- */

function useCountUp(target, active, delay = 0, duration = 620) {
  const [val, setVal] = useState(() => (prefersReducedMotion() ? target : 0));

  useEffect(() => {
    if (!active) return undefined;
    if (prefersReducedMotion()) {
      setVal(target);
      return undefined;
    }

    let raf = 0;
    let start = 0;
    const timer = setTimeout(() => {
      const step = (ts) => {
        if (!start) start = ts;
        const p = Math.min(1, (ts - start) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        setVal(Math.round(target * eased));
        if (p < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }, delay);

    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [target, active, delay, duration]);

  return val;
}

const MetricPct = ({ value, active, delay }) => {
  const n = useCountUp(value, active, delay);
  return <span className="read-pct">{n}%</span>;
};

const ReadSection = ({ look }) => {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const frameRef = useRef(null);
  const pinRefs = useRef([]);
  const rowRefs = useRef([]);

  const [inView, setInView] = useState(() => prefersReducedMotion());
  const [activeIdx, setActiveIdx] = useState(null);
  const [lines, setLines] = useState([]);

  const garments = look.garments || [];

  const measureLines = useCallback(() => {
    const stage = stageRef.current;
    const frame = frameRef.current;
    if (!stage || !frame) return;

    const stageRect = stage.getBoundingClientRect();
    const frameRect = frame.getBoundingClientRect();
    if (stageRect.width < 10 || frameRect.height < 10) return;

    const stacked = window.innerWidth <= 820;
    const nextLines = [];

    garments.forEach((g, i) => {
      const pinEl = pinRefs.current[i];
      const rowEl = rowRefs.current[i];
      if (!pinEl || !rowEl || !g.point) return;

      const pinRect = pinEl.getBoundingClientRect();
      const rowRect = rowEl.getBoundingClientRect();

      // Start cleanly at the pin's outer right rim so the line never crosses the digit inside
      const px = pinRect.right - stageRect.left + 1;
      const py = pinRect.top + pinRect.height / 2 - stageRect.top;

      if (!stacked) {
        const rx = rowRect.left - stageRect.left - 8;
        const ry = rowRect.top + rowRect.height / 2 - stageRect.top;
        const photoRight = frameRect.right - stageRect.left;
        const gutter = Math.max(24, rx - photoRight);
        // Distinct vertical lane in the gutter per garment so lines never overlap
        const frac = garments.length === 1 ? 0.5 : 0.22 + (i / (garments.length - 1)) * 0.56;
        const laneX = photoRight + gutter * frac;
        const r = Math.min(8, Math.abs(ry - py) / 2, Math.abs(laneX - px) / 2, Math.abs(rx - laneX) / 2);
        const dirY = ry >= py ? 1 : -1;

        const d =
          r > 1
            ? `M ${px.toFixed(1)} ${py.toFixed(1)} L ${(laneX - r).toFixed(1)} ${py.toFixed(1)} Q ${laneX.toFixed(1)} ${py.toFixed(1)} ${laneX.toFixed(1)} ${(py + dirY * r).toFixed(1)} L ${laneX.toFixed(1)} ${(ry - dirY * r).toFixed(1)} Q ${laneX.toFixed(1)} ${ry.toFixed(1)} ${(laneX + r).toFixed(1)} ${ry.toFixed(1)} L ${rx.toFixed(1)} ${ry.toFixed(1)}`
            : `M ${px.toFixed(1)} ${py.toFixed(1)} L ${laneX.toFixed(1)} ${py.toFixed(1)} L ${laneX.toFixed(1)} ${ry.toFixed(1)} L ${rx.toFixed(1)} ${ry.toFixed(1)}`;

        nextLines.push({ d, x2: rx, y2: ry, index: i });
      } else {
        // Stacked mobile: route neatly down a dedicated right margin channel
        const rx = rowRect.right - stageRect.left + 6;
        const ry = rowRect.top + rowRect.height / 2 - stageRect.top;
        const laneX = stageRect.width - 4 - (garments.length - 1 - i) * 7;
        const r = 5;
        const d = `M ${px.toFixed(1)} ${py.toFixed(1)} L ${(laneX - r).toFixed(1)} ${py.toFixed(1)} Q ${laneX.toFixed(1)} ${py.toFixed(1)} ${laneX.toFixed(1)} ${(py + r).toFixed(1)} L ${laneX.toFixed(1)} ${(ry - r).toFixed(1)} Q ${laneX.toFixed(1)} ${ry.toFixed(1)} ${(laneX - r).toFixed(1)} ${ry.toFixed(1)} L ${rx.toFixed(1)} ${ry.toFixed(1)}`;
        nextLines.push({ d, x2: rx, y2: ry, index: i });
      }
    });

    setLines(nextLines);
  }, [garments]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || inView) return undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.16 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [inView]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;

    const ro = new ResizeObserver(() => measureLines());
    ro.observe(stage);
    if (frameRef.current) ro.observe(frameRef.current);
    window.addEventListener('resize', measureLines);
    if (document.fonts?.ready) {
      document.fonts.ready.then(measureLines);
    }
    measureLines();

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measureLines);
    };
  }, [measureLines, look.id]);

  return (
    <section
      id="read"
      ref={sectionRef}
      className={`container h-section read-section ${inView ? 'is-active' : ''}`}
    >
      <div className="read-head">
        <h2 className="h-heading">One look, read by the app</h2>
        <p className="h-p">
          Every uploaded outfit is broken down into individual garments, weighted aesthetics and its colour palette.
        </p>
      </div>

      <div ref={stageRef} className="read-stage">
        <svg className="read-svg" aria-hidden="true">
          {lines.map((line, i) => {
            const dimmed = activeIdx !== null && activeIdx !== i;
            const focused = activeIdx === i;
            return (
              <g
                key={i}
                className={`read-leader ${focused ? 'is-focused' : ''} ${dimmed ? 'is-dimmed' : ''}`}
                style={{ '--i': i }}
              >
                <path className="read-leader-halo" d={line.d} pathLength="1" />
                <path className="read-leader-path" d={line.d} pathLength="1" />
                <circle className="read-leader-dot" cx={line.x2} cy={line.y2} r="3" />
              </g>
            );
          })}
        </svg>

        <figure className="read-photo">
          <div ref={frameRef} className="read-frame">
            <img
              src={look.image}
              alt={alt(look)}
              loading="lazy"
              decoding="async"
              onLoad={measureLines}
            />
            {garments.map((g, i) =>
              g.point ? (
                <button
                  key={i}
                  ref={(el) => {
                    pinRefs.current[i] = el;
                  }}
                  type="button"
                  className={`read-pin ${activeIdx === i ? 'is-focused' : ''}`}
                  style={{
                    left: `${g.point.x * 100}%`,
                    top: `${g.point.y * 100}%`,
                    '--i': i
                  }}
                  aria-label={`Piece ${i + 1}: ${g.name}`}
                  onMouseEnter={() => setActiveIdx(i)}
                  onMouseLeave={() => setActiveIdx(null)}
                  onFocus={() => setActiveIdx(i)}
                  onBlur={() => setActiveIdx(null)}
                  onClick={() => setActiveIdx((cur) => (cur === i ? null : i))}
                >
                  {i + 1}
                </button>
              ) : null
            )}
          </div>
          <figcaption className="read-caption">
            <span>{look.title}</span>
            <a href={look.href} {...ext}>
              @{look.handle}
            </a>
          </figcaption>
        </figure>

        <div className="read-data">
          <div className="read-block">
            <h3>Pieces</h3>
            <ol className="read-rows read-rows--pieces">
              {garments.map((g, i) => (
                <li
                  key={i}
                  ref={(el) => {
                    rowRefs.current[i] = el;
                  }}
                  className={`read-piece-row ${activeIdx === i ? 'is-focused' : ''} ${
                    activeIdx !== null && activeIdx !== i ? 'is-dimmed' : ''
                  }`}
                  style={{ '--i': i }}
                  onMouseEnter={() => setActiveIdx(i)}
                  onMouseLeave={() => setActiveIdx(null)}
                >
                  <span className="read-n">{no(i)}</span>
                  <span className="read-val">{g.name}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="read-block">
            <h3>Aesthetics</h3>
            <ol className="read-rows read-rows--metrics">
              {(look.aesthetics || []).map((a, i) => (
                <li key={a.slug || a.name} className="read-metric-row" style={{ '--i': i }}>
                  <div className="read-metric-top">
                    <span className="read-val">{a.name}</span>
                    <MetricPct value={a.weight} active={inView} delay={620 + i * 110} />
                  </div>
                  <div className="read-bar-track" aria-hidden="true">
                    <span
                      className="read-bar-fill"
                      style={{ '--pct': `${a.weight}%`, '--delay': `${620 + i * 110}ms` }}
                    />
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="read-block">
            <h3>Colours</h3>
            <div className="read-palette-strip" aria-hidden="true">
              {(look.palette || []).map((c, i) => (
                <span
                  key={i}
                  className="read-palette-seg"
                  style={{
                    flexGrow: c.percentage,
                    background: c.hex,
                    '--delay': `${900 + i * 110}ms`
                  }}
                />
              ))}
            </div>
            <ol className="read-rows read-rows--colours">
              {(look.palette || []).map((c, i) => (
                <li key={i} className="read-colour-row" style={{ '--i': i }}>
                  <span
                    className="read-swatch"
                    style={{ background: c.hex, '--delay': `${920 + i * 110}ms` }}
                    aria-hidden="true"
                  />
                  <span className="read-val">{c.name}</span>
                  <span className="read-hex">{c.hex}</span>
                  <MetricPct value={c.percentage} active={inView} delay={920 + i * 110} />
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
};

/* ---------- Page ---------- */

const Home = () => {
  const home = useHome();
  const looks = home?.looks?.length ? home.looks : FALLBACK;
  const byId = (id) => looks.find((l) => l.id === id);
  const picked = HERO_IDS.map(byId).filter(Boolean);
  const lead = picked.length === 3 ? picked : looks.slice(0, 3);
  const rich = (l) => l && l.garments?.length >= 2 && l.aesthetics?.length >= 2 && l.palette?.length;
  const read = rich(byId(READ_ID)) ? byId(READ_ID) : looks.find(rich);

  return (
    <>
      <LayeredHero lead={lead} />
      <Looks looks={looks} />
      <Wardrobe />
      <Trip />
      {home?.theme && <Theme t={home.theme} />}
      <AtlasSection />
      {read && <ReadSection look={read} />}
    </>
  );
};

export default Home;
