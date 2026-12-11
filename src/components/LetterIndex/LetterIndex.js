import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import './LetterIndex.css';

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const first = (e) => e.name[0].toUpperCase();

// Search, an A–Z bar (empty letters disabled), a 3D-flipping letter specimen,
// and one letter's entries cascading in at a time.
const LetterIndex = ({ entries }) => {
  const has = new Set(entries.map(first));
  const [letter, setLetter] = useState(() => LETTERS.find((l) => has.has(l)) || 'A');
  const [prevLetter, setPrevLetter] = useState(null);
  const [flipDir, setFlipDir] = useState(1);
  const [flipTick, setFlipTick] = useState(0);
  const [q, setQ] = useState('');
  const prevRef = useRef(letter);

  const query = q.trim().toLowerCase();
  const shown = query
    ? entries.filter(
        (e) =>
          e.name.toLowerCase().includes(query) ||
          (e.aliases && e.aliases.some((a) => a.toLowerCase().includes(query)))
      )
    : entries.filter((e) => first(e) === letter);

  const sample = entries
    .slice(0, 2)
    .map((e) => e.name.toLowerCase())
    .join(', ');

  const selectLetter = (next) => {
    if (next === letter && !query) return;
    const oldIdx = LETTERS.indexOf(prevRef.current);
    const newIdx = LETTERS.indexOf(next);
    setPrevLetter(prevRef.current);
    setFlipDir(newIdx >= oldIdx ? 1 : -1);
    setLetter(next);
    prevRef.current = next;
    setFlipTick((t) => t + 1);
    if (query) setQ('');
  };

  const listKey = query ? `q:${query}` : `l:${letter}:${flipTick}`;

  return (
    <div className="lx">
      <div className="lx-controls">
        <div className="lx-search-wrap">
          <input
            className="lx-search"
            type="search"
            placeholder={sample ? `Search ${sample}…` : 'Search entries…'}
            aria-label="Search entries"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          {q && (
            <button
              type="button"
              className="lx-clear"
              onClick={() => setQ('')}
              aria-label="Clear search"
            >
              Clear
            </button>
          )}
        </div>

        <div className="lx-letters" role="group" aria-label="Entries by first letter">
          {LETTERS.map((l) => (
            <button
              key={l}
              type="button"
              disabled={!has.has(l)}
              aria-pressed={!query && letter === l}
              onClick={() => selectLetter(l)}
            >
              {l}
            </button>
          ))}
        </div>
      </div>

      <div className="lx-stage">
        <div className="lx-specimen" aria-hidden="true">
          {query ? (
            <div className="lx-glyph-box">
              <span className="lx-glyph lx-glyph--search">{shown.length}</span>
              <span className="lx-count">
                {shown.length === 1 ? 'Match' : 'Matches'}
              </span>
            </div>
          ) : (
            <div className="lx-glyph-box">
              <div className="lx-flip-stage">
                {prevLetter && flipTick > 0 && (
                  <span
                    key={`out-${flipTick}`}
                    className={`lx-glyph lx-glyph--out ${flipDir < 0 ? 'is-rev' : ''}`}
                  >
                    {prevLetter}
                  </span>
                )}
                <span
                  key={`in-${letter}-${flipTick}`}
                  className={`lx-glyph ${flipTick > 0 ? 'lx-glyph--in' : ''} ${flipDir < 0 ? 'is-rev' : ''}`}
                >
                  {letter}
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="lx-results">
          {shown.length ? (
            <ol key={listKey} className="lx-list">
              {shown.map((e, i) => (
                <li
                  key={e.slug}
                  className="lx-item"
                  style={{ '--i': Math.min(i, 16) }}
                >
                  <Link to={`/atlas/${e.slug}`} className="lx-row">
                    <span className="lx-n">{String(i + 1).padStart(2, '0')}</span>
                    <span className="lx-name">{e.name}</span>
                    {e.region?.length > 0 && (
                      <span className="lx-region">{e.region[0]}</span>
                    )}
                    <span className="lx-arrow" aria-hidden="true">↗</span>
                  </Link>
                </li>
              ))}
            </ol>
          ) : (
            <p className="lx-empty">No entry by that name yet.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default LetterIndex;
