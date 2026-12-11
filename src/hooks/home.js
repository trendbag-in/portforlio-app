import { useEffect, useState } from 'react';

export const PLAY_URL = 'https://play.google.com/store/apps/details?id=com.vishwejeetsingh.userapp';
export const WEB_APP_URL = 'https://app.trendbag.in';

// public/data/home.json, written by scripts/snapshot-home.js; fetched once per page load
let loading;
const load = () =>
  (loading ||= fetch('/data/home.json')
    .then((r) => (r.ok ? r.json() : null))
    .catch(() => null));

// undefined while loading, null if the snapshot is missing
export function useHome() {
  const [home, setHome] = useState();
  useEffect(() => {
    let alive = true;
    load().then((d) => alive && setHome(d));
    return () => { alive = false; };
  }, []);
  return home;
}
