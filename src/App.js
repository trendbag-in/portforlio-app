import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { HomeView, AboutUsView, ContactView, FooterView } from './views';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsOfService from './pages/TermsOfService';
import CommunityGuidelines from './pages/CommunityGuidelines';
import RefundPolicy from './pages/RefundPolicy';
import ReturnPolicy from './pages/ReturnPolicy';
import ShippingPolicy from './pages/ShippingPolicy';
import SellerTerms from './pages/SellerTerms';
import CookiePolicy from './pages/CookiePolicy';
import ErrorPage from './pages/ErrorPage';
import MarketingPage from './pages/Marketing/MarketingPage';
import RouteSeo from './pages/Marketing/RouteSeo';
import { PAGES } from './content/pages';
import Navbar from './components/Navbar';
import CookieBanner from './components/CookieBanner/CookieBanner';
import { AtlasIndex, AtlasEntry } from './views/Atlas/Atlas';

import ScrollToTop from './components/ScrollToTop';
import { useSpotlight } from './hooks/motion';

const Landing = () => (
  <>
    <Navbar />
    <main id="main" tabIndex={-1}>
      <HomeView />
    </main>
    <FooterView />
  </>
);

const About = () => (
  <>
    <Navbar />
    <main id="main" tabIndex={-1}>
      <AboutUsView />
      <ContactView />
    </main>
    <FooterView />
  </>
);

const AtlasPage = ({ entry }) => (
  <>
    <Navbar />
    <main id="main" tabIndex={-1}>
      {entry ? <AtlasEntry /> : <AtlasIndex />}
    </main>
    <FooterView />
  </>
);

// Legal pages have no <main>; their heading is the start of the content there.
// the bio aliases land on the static marketing pages with a full load (a client route would render MarketingPage)
const FullLoad = ({ to }) => {
  window.location.replace(to);
  return null;
};

const skipToContent = (e) => {
  e.preventDefault();
  const target = document.getElementById('main') || document.querySelector('h1');
  if (!target) return;
  target.setAttribute('tabindex', '-1');
  target.focus();
  target.scrollIntoView();
};

function App() {
  useSpotlight();
  return (
    <Router>
      <ScrollToTop />
      <RouteSeo />
      <div className="App">
        <a href="#main" className="skip-link" onClick={skipToContent}>Skip to content</a>
        <Routes>
          {/* Main Landing Page */}
          <Route path="/" element={<Landing />} />
          <Route path="/about" element={<About />} />
          <Route path="/atlas" element={<AtlasPage />} />
          <Route path="/atlas/:slug" element={<AtlasPage entry />} />

          {/* Privacy Policy Page */}
          <Route path="/privacy" element={<PrivacyPolicy />} />

          {/* Terms of Service Page */}
          <Route path="/terms" element={<TermsOfService />} />

          {/* Community Guidelines Page */}
          <Route path="/community-guidelines" element={<CommunityGuidelines />} />

          {/* Refund & Cancellation Policy Page */}
          <Route path="/refund" element={<RefundPolicy />} />

          {/* Return & Exchange Policy Page */}
          <Route path="/returns" element={<ReturnPolicy />} />

          {/* Shipping & Delivery Policy Page */}
          <Route path="/shipping" element={<ShippingPolicy />} />

          {/* Seller (brand) payout terms — linked from the Shopify App Store listing */}
          <Route path="/sellers/terms" element={<SellerTerms />} />

          {/* Cookie Policy Page */}
          <Route path="/cookies" element={<CookiePolicy />} />

          {/* Marketing pages: one data-driven template (src/content/pages-*.json) */}
          {PAGES.map((p) => (
            <Route key={p.path} path={p.path} element={<MarketingPage page={p} />} />
          ))}

          {/* Short aliases for Instagram bios and word of mouth */}
          <Route path="/brand" element={<FullLoad to="/brands" />} />
          <Route path="/creator" element={<FullLoad to="/creators" />} />

          {/* Error Page - Catch all unmatched routes */}
          <Route path="*" element={<ErrorPage />} />
        </Routes>
        <CookieBanner />
      </div>
    </Router>
  );
}

export default App;
