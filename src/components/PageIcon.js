import React from 'react';

// one line icon per marketing page, used in the Platform menu and "Keep reading" cards
const PATHS = {
  '/platform/briefs': <><path d="M9 4h6v3H9z" /><path d="M7 5.5H5.5v14h13v-14H17" /><path d="M8.5 11h7M8.5 14.5h7M8.5 18h4" /></>,
  '/platform/product-seeding': <><path d="M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5z" /><path d="M3.5 7.5 12 12l8.5-4.5M12 12v9" /></>,
  '/platform/attribution': <><path d="M4 20h16" /><path d="M6.5 16v-4M11 16V8M15.5 16v-6M20 16V5" /></>,
  '/platform/creator-intelligence': <><circle cx="10.5" cy="10.5" r="6" /><path d="m15 15 5 5" /><circle cx="10.5" cy="9" r="2" /><path d="M7 14c.8-1.4 2-2 3.5-2s2.7.6 3.5 2" /></>,
  '/platform/partnership-ads': <><path d="M4 10v4h3l6 4V6l-6 4z" /><path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a7.5 7.5 0 0 1 0 11" /></>,
  '/find-creators': <><circle cx="9" cy="8.5" r="3" /><path d="M3.5 19c.8-3 3-4.5 5.5-4.5s4.7 1.5 5.5 4.5" /><circle cx="17" cy="9.5" r="2.3" /><path d="M16 14.6c2.2-.2 3.9 1 4.5 3.4" /></>,
  '/creator-audit': <><path d="M4 16a8 8 0 1 1 16 0" /><path d="m12 16 4-5" /><circle cx="12" cy="16" r="1" /></>,
  '/brands': <><path d="M4 9.5 5.5 4h13L20 9.5" /><path d="M4 9.5h16v1a2.7 2.7 0 0 1-5.3 0 2.7 2.7 0 0 1-5.4 0 2.7 2.7 0 0 1-5.3 0z" /><path d="M5.5 13v7h13v-7M10 20v-4h4v4" /></>,
  '/creators': <><rect x="3.5" y="6" width="17" height="13" rx="2" /><path d="M8.5 6 10 4h4l1.5 2" /><circle cx="12" cy="12.5" r="3.5" /></>
};

const PageIcon = ({ path, size = 22 }) =>
  PATHS[path] ? (
    <svg className="page-icon" viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor"
      strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {PATHS[path]}
    </svg>
  ) : null;

export default PageIcon;
