import { useEffect, useState } from 'react';

// public/data/atlas.json, written by scripts/build-atlas.js from ml/ontology
let loading;
const load = () =>
  (loading ||= fetch('/data/atlas.json')
    .then((r) => (r.ok ? r.json() : null))
    .catch(() => null));

// undefined while loading, null if the file is missing
export function useAtlas() {
  const [atlas, setAtlas] = useState();
  useEffect(() => {
    let alive = true;
    load().then((d) => alive && setAtlas(d));
    return () => { alive = false; };
  }, []);
  return atlas;
}

export const KINDS = [
  { kind: 'craft', label: 'Crafts', one: 'Craft' },
  { kind: 'textile', label: 'Textiles', one: 'Textile' },
  { kind: 'aesthetic', label: 'Aesthetics', one: 'Aesthetic' }
];
