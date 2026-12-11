import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Logo from '../../components/Logo';
import Icon from '../../components/Icon';
import { openConsent } from '../../hooks/consent';
import './Footer.css';

const PRODUCT_LINKS = [
  { label: 'For brands', to: '/brands' },
  { label: 'For creators', to: '/creators' },
  { label: 'Briefs', to: '/platform/briefs' },
  { label: 'Product seeding', to: '/platform/product-seeding' },
  { label: 'Attribution', to: '/platform/attribution' },
  { label: 'Creator intelligence', to: '/platform/creator-intelligence' },
  { label: 'Partnership ads', to: '/platform/partnership-ads' },
  { label: 'Find creators', to: '/find-creators' },
  { label: 'Creator audit', to: '/creator-audit' },
  { label: 'Open the app', href: 'https://app.trendbag.in', external: true }
];

// /brands and /creators are React routes; the other product pages are static kit pages
const STATIC_PAGES = new Set(PRODUCT_LINKS.filter((l) => l.to && !['/brands', '/creators'].includes(l.to)).map((l) => l.to));

const COMPANY_LINKS = [
  { label: 'About', to: '/about' },
  { label: 'Book a demo', to: '/brands#contact' },
  { label: 'Contact', href: '#contact' }
];

const LEGAL_LINKS = [
  { label: 'Privacy', to: '/privacy' },
  { label: 'Terms', to: '/terms' },
  { label: 'Community guidelines', to: '/community-guidelines' },
  { label: 'Refunds', to: '/refund' },
  { label: 'Cookies', to: '/cookies' },
  { label: 'Returns', to: '/returns' },
  { label: 'Shipping', to: '/shipping' },
  { label: 'Seller terms', to: '/sellers/terms' }
];

const SOCIALS = [
  { name: 'Instagram', icon: 'instagram', url: 'https://instagram.com/trendbag.in' },
  { name: 'Instagram for creators', icon: 'instagram', url: 'https://instagram.com/trendbag.creators' },
  { name: 'X', icon: 'x', url: 'https://x.com/trendbag_in' },
  { name: 'LinkedIn', icon: 'linkedin', url: 'https://linkedin.com/company/trendbag' },
  { name: 'YouTube', icon: 'youtube', url: 'https://youtube.com/@trendbag' }
];

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const navigate = useNavigate();

  const goToAnchor = (e, href) => {
    e.preventDefault();
    const id = href.replace('#', '');
    // A section on this page scrolls in place; otherwise go to /about, where the contact form lives.
    if (!document.getElementById(id)) {
      navigate('/about');
      setTimeout(() => {
        const el = document.getElementById(id);
        window.scrollTo({ top: el ? el.offsetTop : 0, behavior: 'smooth' });
      }, 100);
      return;
    }
    const el = document.getElementById(id);
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.pageYOffset, behavior: 'smooth' });
  };

  // the marketing pages are static pages (scripts/landing-pages.js): a full page load, not a client route
  const renderLink = (link) =>
    link.to && STATIC_PAGES.has(link.to.split('#')[0]) ? (
      <a href={link.to} className="footer-link">{link.label}</a>
    ) : link.to ? (
      <Link to={link.to} className="footer-link">{link.label}</Link>
    ) : link.external ? (
      <a href={link.href} target="_blank" rel="noopener noreferrer" className="footer-link">
        {link.label}
      </a>
    ) : (
      <a href={link.href} className="footer-link" onClick={(e) => goToAnchor(e, link.href)}>
        {link.label}
      </a>
    );

  return (
    <footer id="footer" className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <div className="footer-mark">
              <Logo size={28} />
              <span className="footer-wordmark">TrendBag</span>
            </div>
            <p className="footer-tagline">
              Looks, aesthetics and a weekly theme from people who get dressed and post.
              Every piece links to the brand.
            </p>
            <div className="footer-socials">
              {SOCIALS.map((s) => (
                <a
                  key={s.name}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-social"
                  aria-label={s.name}
                >
                  <Icon name={s.icon} size={18} />
                </a>
              ))}
            </div>
          </div>

          <div className="footer-col">
            <p className="tb-overline footer-col-title">Product</p>
            <ul>{PRODUCT_LINKS.map((l) => <li key={l.label}>{renderLink(l)}</li>)}</ul>
          </div>

          <div className="footer-col">
            <p className="tb-overline footer-col-title">Company</p>
            <ul>{COMPANY_LINKS.map((l) => <li key={l.label}>{renderLink(l)}</li>)}</ul>
          </div>

          <div className="footer-col">
            <p className="tb-overline footer-col-title">Contact</p>
            <ul>
              <li><a href="tel:+918005377342" className="footer-link">+91 80053 77342</a></li>
              <li><a href="mailto:team@trendbag.in" className="footer-link">team@trendbag.in</a></li>
            </ul>
            <address className="footer-address">
              Holygrims Private Limited<br />
              D-9 Sector 3, Noida<br />
              Gautam Buddha Nagar 201301<br />
              Uttar Pradesh, India
            </address>
          </div>
        </div>

        <div className="footer-bottom">
          <p className="footer-copy">© {currentYear} Holygrims Private Limited. TrendBag is a brand of Holygrims Private Limited.</p>
          <nav className="footer-legal" aria-label="Legal">
            {LEGAL_LINKS.map((l) => (
              <Link key={l.to} to={l.to} className="footer-legal-link">{l.label}</Link>
            ))}
            <button type="button" className="footer-legal-link footer-legal-btn" onClick={openConsent}>Cookie settings</button>
          </nav>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
