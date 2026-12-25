'use strict';
/**
 * Junk hauling landing-page generator: one landing page per site.
 *
 * Usage: node build/generate-hauling-pages.js [--site burbank|builders|palmcrest|all]   (default: all)
 *
 *   burbank    -> hauling.html                    burbankroofing.com (generate-city.js clones this page for the city
 *                                                 microsites) and the hauling entry in sitemap.xml
 *   builders   -> palmcrestbuilders/hauling.html  palmcrestbuildersinc.com (run `python palmcrestbuilders/build/build.py`
 *                                                 afterwards for its sitemap and the shared nav/footer labels)
 *   palmcrest  -> palmcrest/hauling.html          palmcrestroofing.com (separate repo; only this file is written)
 *
 * All copy and prices live in build/hauling-pages.json. Copy supports the tokens
 * {price} {loadHelp} {total} {trailer} {phone}.
 *
 * The burbank page keeps its city-specific block between HAULING_LOCAL_START/END so that
 * generate-city.js can swap in each city's own text.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DATA = JSON.parse(fs.readFileSync(path.join(__dirname, 'hauling-pages.json'), 'utf8'));
const OFFER = DATA.offer;
const COMMON = DATA.common;

const PHONE = '818.252.9422';
const TEL = '8182529422';
const TEL164 = '+1-818-252-9422';

const TOKENS = {
  price: `$${OFFER.price}`,
  loadHelp: `$${OFFER.loadHelp}`,
  total: `$${OFFER.total}`,
  trailer: OFFER.trailer,
  phone: PHONE,
};
const fill = (s) => String(s).replace(/\{(\w+)\}/g, (m, k) => (k in TOKENS ? TOKENS[k] : m));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const t = (s) => esc(fill(s));

// ---------------------------------------------------------------------------
// Site profiles
// ---------------------------------------------------------------------------
const SITES = {
  burbank: {
    key: 'burbank',
    brand: 'Burbank Roofing',
    domain: 'https://burbankroofing.com',
    out: 'hauling.html',
    css: 'css/styles.css?v=4',
    ogImage: true,
    twitterCard: 'summary_large_image',
    provider: {
      '@type': 'RoofingContractor',
      name: 'Burbank Roofing',
      url: 'https://burbankroofing.com',
      telephone: TEL164,
      address: { '@type': 'PostalAddress', addressLocality: 'Burbank', addressRegion: 'CA', addressCountry: 'US' },
    },
  },
  builders: {
    key: 'builders',
    brand: 'Palm Crest Builders',
    domain: 'https://palmcrestbuildersinc.com',
    out: 'palmcrestbuilders/hauling.html',
    css: 'css/styles.css?v=2',
    ogImage: false,
    twitterCard: 'summary',
    provider: {
      '@type': 'GeneralContractor',
      name: 'Palm Crest Builders',
      url: 'https://palmcrestbuildersinc.com/',
      telephone: TEL164,
      address: {
        '@type': 'PostalAddress',
        streetAddress: '1812 W. Burbank Blvd #5996',
        addressLocality: 'Burbank',
        addressRegion: 'CA',
        postalCode: '91506',
        addressCountry: 'US',
      },
    },
  },
  palmcrest: {
    key: 'palmcrest',
    brand: 'Palm Crest Roofing',
    domain: 'https://palmcrestroofing.com',
    out: 'palmcrest/hauling.html',
    css: 'css/styles.css?v=2',
    ogImage: true,
    twitterCard: 'summary_large_image',
    provider: {
      '@type': 'RoofingContractor',
      name: 'Palm Crest Roofing',
      url: 'https://palmcrestroofing.com',
      telephone: TEL164,
    },
  },
};

// ---------------------------------------------------------------------------
// Header / footer partials (mirror each site's existing pages)
// ---------------------------------------------------------------------------
function trustSpans(C, indent) {
  return C.trust.map((x) => `${indent}<span>${esc(x)}</span>`).join('\n');
}

function burbankHeader(C) {
  return `    <header class="header">
        <div class="header-top">
            <div class="container">
                <div class="header-promo">${t(C.promo)}</div>
                <div class="header-trust">
${trustSpans(C, '                    ')}
                </div>
                <a href="tel:${TEL}" class="phone-link">📞 ${PHONE}</a>
            </div>
        </div>
        <nav class="navbar">
            <div class="container">
                <a href="index.html" class="logo">BurbankRoofing.com</a>
                <button class="nav-toggle" aria-label="Toggle navigation">
                    <span></span>
                    <span></span>
                    <span></span>
                </button>
                <ul class="nav-menu">
                    <li><a href="about.html">About</a></li>
                    <li><a href="faqs.html">FAQS</a></li>
                    <li><a href="gallery.html">Photos</a></li>
                    <li><a href="reviews.html">Reviews</a></li>
                    <li><a href="contact.html">Contact</a></li>
                    <li><a href="hauling.html" class="nav-hauling active">Junk Hauling</a></li>
                    <li><a href="roofcheck.html" class="nav-highlight">RoofCheck AI</a></li>
                    <li><a href="free-inspection.html" class="btn btn-primary">Free Inspection</a></li>
                </ul>
            </div>
        </nav>
    </header>`;
}

function burbankFooter() {
  return `    <footer class="footer">
        <div class="container">
            <div class="footer-content">
                <div class="footer-brand">
                    <h3>Burbank Roofing</h3>
                    <p>Quality roofing built to last, one home at a time.</p>
                </div>
                <div class="footer-links">
                    <h4>Quick Links</h4>
                    <ul>
                        <li><a href="about.html">About</a></li>
                        <li><a href="faqs.html">FAQs</a></li>
                        <li><a href="gallery.html">Photos</a></li>
                        <li><a href="reviews.html">Reviews</a></li>
                        <li><a href="contact.html">Contact</a></li>
                        <li><a href="hauling.html">Junk Hauling</a></li>
                    </ul>
                </div>
                <div class="footer-contact">
                    <h4>Contact Us</h4>
                    <p><a href="tel:${TEL}">${PHONE}</a></p>
                </div>
            </div>
            <div class="footer-bottom">
                <p>&copy; 2026 Burbank Roofing. All rights reserved. | CA License #1109337</p>
            </div>
        </div>
    </footer>`;
}

function buildersHeader(C) {
  return `    <header class="header">
        <div class="header-top"><div class="container">
            <div class="header-promo">${t(C.promo)}</div>
            <div class="header-trust">${trustSpans(C, '').replace(/\n/g, '')}</div>
            <a href="tel:${TEL}" class="phone-link">📞 ${PHONE}</a>
        </div></div>
        <nav class="navbar"><div class="container">
            <a href="index.html" class="logo-link"><img src="images/logo-white.svg" alt="Palm Crest Builders" height="64"></a>
            <button class="nav-toggle" aria-label="Toggle menu"><span></span><span></span><span></span></button>
            <ul class="nav-menu">
                <li><a href="index.html">Home</a></li>
                <li><a href="about.html">About</a></li>
                <li><a href="index.html#services">Services</a></li>
                <li><a href="areas/">Service Areas</a></li>
                <li><a href="gallery.html">Gallery</a></li>
                <li><a href="reviews.html">Reviews</a></li>
                <li><a href="faqs.html">FAQs</a></li>
                <li><a href="hauling.html" class="active">Junk Hauling</a></li>
                <li><a href="roofcheck.html">RoofCheck AI</a></li>
                <li><a href="contact.html" class="btn btn-primary">Get Quote</a></li>
            </ul>
        </div></nav>
    </header>`;
}

function buildersFooter() {
  return `    <footer class="footer">
        <div class="container">
            <div class="footer-content">
                <div class="footer-brand"><img src="images/logo-white.svg" alt="Palm Crest Builders"><p>Southern California design-build &amp; construction project management. License Application Pending with CSLB.</p></div>
                <div class="footer-links"><h4>Services</h4><ul>
                    <li><a href="services/whole-home-remodeling.html">Whole-Home Remodeling</a></li>
                    <li><a href="services/kitchen-remodeling.html">Kitchen Remodeling</a></li>
                    <li><a href="services/bathroom-remodeling.html">Bathroom Remodeling</a></li>
                    <li><a href="services/room-additions.html">Room Additions</a></li>
                    <li><a href="services/adus.html">ADUs</a></li>
                    <li><a href="services/new-home-construction.html">New Home Construction</a></li>
                    <li><a href="services/spf-foam-silicone-roof-system.html">SPF Foam Insulation &amp; Silicone Coating</a></li>
                    <li><a href="services/commercial-silicone-roof-coating.html">Commercial Silicone Roof Coating</a></li>
                    <li><a href="services/commercial-tenant-improvements.html">Commercial Tenant Improvements</a></li>
                    <li><a href="hauling.html">Junk Hauling &amp; Construction Trash Pickup</a></li>
                </ul></div>
                <div class="footer-links"><h4>Company</h4><ul>
                    <li><a href="about.html">About</a></li>
                    <li><a href="areas/">Service Areas</a></li>
                    <li><a href="gallery.html">Gallery</a></li>
                    <li><a href="reviews.html">Reviews</a></li>
                    <li><a href="faqs.html">FAQs</a></li>
                    <li><a href="roofcheck.html">RoofCheck AI</a></li>
                    <li><a href="contact.html">Contact</a></li>
                </ul></div>
                <div class="footer-contact"><h4>Contact</h4>
                    <p>📞 <a href="tel:${TEL}">${PHONE}</a></p>
                    <p>📧 <a href="mailto:info@palmcrestbuildersinc.com">info@palmcrestbuildersinc.com</a></p>
                    <p>📍 1812 W. Burbank Blvd #5996, Burbank, CA 91506</p>
                    <p>Serving all of Los Angeles County</p>
                    <p>License Application Pending with CSLB</p>
                </div>
            </div>
            <div class="footer-bottom"><p>&copy; 2025 Palm Crest Builders. All rights reserved.</p></div>
        </div>
    </footer>`;
}

function palmcrestHeader(C) {
  return `    <header class="header">
        <div class="header-top"><div class="container">
            <div class="header-promo">${t(C.promo)}</div>
            <div class="header-trust">${trustSpans(C, '').replace(/\n/g, '')}</div>
            <a href="tel:${TEL}" class="phone-link">📞 ${PHONE}</a>
        </div></div>
        <nav class="navbar"><div class="container">
            <a href="index.html" class="logo-link"><img src="images/logo-white.svg" alt="Palm Crest Roofing" width="220" height="42"></a>
            <button class="nav-toggle" aria-label="Toggle menu"><span></span><span></span><span></span></button>
            <ul class="nav-menu">
                <li><a href="index.html">Home</a></li>
                <li><a href="about.html">About</a></li>
                <li><a href="index.html#services">Services</a></li>
                <li><a href="areas/">Service Areas</a></li>
                <li><a href="gallery.html">Gallery</a></li>
                <li><a href="reviews.html">Reviews</a></li>
                <li><a href="faqs.html">FAQs</a></li>
                <li><a href="hauling.html" class="active">${esc(C.navLabel || 'Hauling')}</a></li>
                <li><a href="roofcheck.html" class="nav-highlight">RoofCheck AI</a></li>
                <li><a href="contact.html" class="btn btn-primary">Get Quote</a></li>
            </ul>
        </div></nav>
    </header>`;
}

function palmcrestFooter() {
  return `    <footer class="footer">
        <div class="container">
            <div class="footer-content">
                <div class="footer-brand"><img src="images/logo-white.svg" alt="Palm Crest Roofing"><p>Licensed Los Angeles County roofing contractor. CA Lic. #1109337.</p></div>
                <div class="footer-links"><h4>Services</h4><ul>
                    <li><a href="services/residential-roofing.html">Residential Roofing</a></li>
                    <li><a href="services/commercial-roofing.html">Commercial Roofing</a></li>
                    <li><a href="services/roof-repair.html">Roof Repair</a></li>
                    <li><a href="services/tile-roof.html">Tile Roofing</a></li>
                    <li><a href="hauling.html">Junk Hauling &amp; Debris Pickup</a></li>
                </ul></div>
                <div class="footer-links"><h4>Company</h4><ul>
                    <li><a href="about.html">About</a></li>
                    <li><a href="areas/">Service Areas</a></li>
                    <li><a href="reviews.html">Reviews</a></li>
                    <li><a href="faqs.html">FAQs</a></li>
                    <li><a href="contact.html">Contact</a></li>
                </ul></div>
                <div class="footer-contact"><h4>Contact</h4>
                    <p>📞 <a href="tel:${TEL}">${PHONE}</a></p>
                    <p>📧 <a href="mailto:info@palmcrestroofing.com">info@palmcrestroofing.com</a></p>
                    <p>Serving all of Los Angeles County</p>
                    <p>CA Lic. #1109337</p>
                </div>
            </div>
            <div class="footer-bottom"><p>&copy; 2026 Palm Crest Roofing. All rights reserved.</p></div>
        </div>
    </footer>`;
}

const HEADERS = { burbank: burbankHeader, builders: buildersHeader, palmcrest: palmcrestHeader };
const FOOTERS = { burbank: burbankFooter, builders: buildersFooter, palmcrest: palmcrestFooter };

// ---------------------------------------------------------------------------
// <head>
// ---------------------------------------------------------------------------
function head(S, C, url, ld) {
  const title = t(C.title);
  const description = t(C.description);
  const og = S.ogImage
    ? `
    <meta property="og:image" content="${S.domain}/images/og-image.jpg">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">`
    : '';
  const twitterImage = S.ogImage ? `\n    <meta name="twitter:image" content="${S.domain}/images/og-image.jpg">` : '';
  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="icon" type="image/svg+xml" href="images/favicon.svg">
    <title>${title}</title>
    <meta name="description" content="${description}">
    <meta name="robots" content="index, follow, max-image-preview:large">
    <link rel="canonical" href="${url}">
    <meta property="og:title" content="${title}">
    <meta property="og:description" content="${description}">
    <meta property="og:url" content="${url}">
    <meta property="og:type" content="website">${og}
    <meta property="og:site_name" content="${S.brand}">
    <meta name="twitter:card" content="${S.twitterCard}">
    <meta name="twitter:title" content="${title}">
    <meta name="twitter:description" content="${description}">${twitterImage}
    <link rel="stylesheet" href="${S.css}">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700&display=swap" rel="stylesheet">
    <script type="application/ld+json">
${JSON.stringify(ld, null, 2)}
    </script>
</head>
<body class="has-callbar">`;
}

// ---------------------------------------------------------------------------
// Structured data
// ---------------------------------------------------------------------------
function allCityNames() {
  return COMMON.areaGroups.flatMap((g) => g.cities.map((c) => c[1]));
}

function offerLd(url, name, description, price) {
  return {
    '@type': 'Offer',
    name,
    description,
    price: String(price),
    priceCurrency: 'USD',
    url,
    availability: 'https://schema.org/InStock',
    priceSpecification: {
      '@type': 'UnitPriceSpecification',
      price: String(price),
      priceCurrency: 'USD',
      unitText: 'full load',
    },
  };
}

function buildLd(S, C, url, faqs) {
  const areaServed = C.areaServed && C.areaServed.length ? C.areaServed : allCityNames();
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Service',
        name: 'Junk Hauling, Junk Cleanouts & Construction Site Trash Pickup',
        serviceType: ['Junk hauling', 'Junk cleanout', 'Construction site trash pickup'],
        description: fill(C.serviceDescription),
        url,
        areaServed,
        provider: S.provider,
        offers: [
          offerLd(url, 'Full load, hauled away', fill('You load the trailer or have everything ready to load. Hauling and disposal included.'), OFFER.price),
          offerLd(url, 'Full load, we load it', fill('We load the trailer for you. Hauling and disposal included.'), OFFER.total),
        ],
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: 'Junk hauling services',
          itemListElement: C.sections.map((sec) => ({
            '@type': 'Offer',
            itemOffered: { '@type': 'Service', name: sec.serviceName, description: fill(sec.serviceDesc) },
          })),
        },
      },
      {
        '@type': 'FAQPage',
        mainEntity: faqs.map(([q, a]) => ({
          '@type': 'Question',
          name: fill(q),
          acceptedAnswer: { '@type': 'Answer', text: fill(a) },
        })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${S.domain}/` },
          { '@type': 'ListItem', position: 2, name: C.breadcrumb, item: url },
        ],
      },
    ],
  };
}

// ---------------------------------------------------------------------------
// Body blocks
// ---------------------------------------------------------------------------
function actions() {
  return `            <div class="jr-actions">
                <a href="tel:${TEL}" class="btn btn-primary btn-lg">📞 Call ${PHONE}</a>
                <a href="sms:${TEL}" class="btn btn-outline btn-lg">💬 Text a Photo</a>
            </div>`;
}

function jumpLinks(C) {
  const links = C.sections.map((s) => `<a href="#${s.id}">${esc(s.jump)}</a>`);
  links.push('<a href="#faqs">FAQs</a>');
  return `            <div class="jr-jump">
                ${links.join('\n                ')}
            </div>`;
}

function priceCards(C) {
  const cards = C.cards.map((c) => {
    const bullets = c.bullets.map((b) => `                        <li>${t(b)}</li>`).join('\n');
    return `                <div class="jr-price-card${c.featured ? ' featured' : ''}">
                    <h3>${t(c.title)}</h3>
                    <div class="jr-price${c.text ? ' text' : ''}">${t(c.price)}</div>
                    <div class="jr-price-sub">${t(c.sub)}</div>
                    <ul>
${bullets}
                    </ul>
                </div>`;
  }).join('\n');
  return `            <div class="jr-prices three">
${cards}
            </div>
            <p class="jr-note">${t(C.note)} <a href="sms:${TEL}">${esc(C.noteLink)}</a>${esc(C.noteAfter)}</p>`;
}

function serviceBlock(sec) {
  const paras = sec.p.map((p) => `                    <p>${t(p)}</p>`).join('\n');
  const items = sec.list.map((i) => `                        <li>${t(i)}</li>`).join('\n');
  return `            <div class="jr-two-col text-left">
                <div class="jr-text">
                    <h2>${t(sec.h2)}</h2>
${paras}
                </div>
                <div class="jr-checks">
                    <h3>${t(sec.listTitle)}</h3>
                    <ul class="jr-list">
${items}
                    </ul>
                </div>
            </div>`;
}

function loadBlock(C) {
  const L = { ...COMMON.loadSection, ...(C.loadSection || {}) };
  const not = COMMON.notHauled.map((i) => `                        <li>${esc(i)}</li>`).join('\n');
  return `            <h2 class="section-title">${t(L.h2)}</h2>
            <div class="jr-two-col">
                <div>
                    <h3>${t(L.fullTitle)}</h3>
                    <p class="jr-note left">${t(L.fullText)}</p>
                </div>
                <div>
                    <h3>${t(L.cantTitle)}</h3>
                    <ul class="jr-list no">
${not}
                    </ul>
                    <p class="jr-note left">${t(L.heavy)}</p>
                </div>
            </div>`;
}

function stepsBlock(C) {
  const cards = C.steps.map(([h, p], i) => `                <div class="jr-step">
                    <div class="jr-step-num">${i + 1}</div>
                    <h3>${t(h)}</h3>
                    <p>${t(p)}</p>
                </div>`).join('\n');
  return `            <h2 class="section-title">${t(C.stepsTitle)}</h2>
            <div class="jr-steps">
${cards}
            </div>`;
}

function audienceBlock(C) {
  const cards = C.audience.map(([h, p]) => `                <div class="jr-audience-card">
                    <h3>${t(h)}</h3>
                    <p>${t(p)}</p>
                </div>`).join('\n');
  return `            <h2 class="section-title">${t(C.audienceTitle)}</h2>
            <div class="jr-audience">
${cards}
            </div>`;
}

function localBlock(S, C) {
  const L = C.local;
  if (S.key === 'burbank') {
    const also = L.also.map(esc).join(' &bull; ');
    return `<!-- HAULING_LOCAL_START -->
            <h2 class="section-title">${esc(L.h2)}</h2>
            <p class="jr-lead">${esc(L.intro)}</p>
            <p class="jr-areas"><strong>${esc(L.alsoLabel)}:</strong> ${also}</p>
            <!-- HAULING_LOCAL_END -->`;
  }
  const groups = COMMON.areaGroups.map((g) => {
    const links = g.cities.map(([slug, name]) => `<a href="areas/${slug}/">${esc(name)}</a>`).join(' &bull; ');
    return `            <p class="jr-areas"><strong>${esc(g.label)}:</strong> ${links}</p>`;
  }).join('\n');
  return `            <h2 class="section-title">${esc(L.h2)}</h2>
            <p class="jr-lead">${esc(L.intro)}</p>
${groups}`;
}

function faqBlock(C) {
  const items = C.faqs.map(([q, a]) => `                <div class="faq-item">
                    <div class="faq-question">${t(q)}</div>
                    <div class="faq-answer"><p>${t(a)}</p></div>
                </div>`).join('\n');
  return `            <h2 class="section-title">${t(C.faqTitle)}</h2>
            <div class="faq-list">
${items}
            </div>`;
}

function ctaBlock(C) {
  return `    <section class="cta section">
        <div class="container">
            <h2>${t(C.cta.h2)}</h2>
            <p>${t(C.cta.p)}</p>
            <a href="tel:${TEL}" class="btn btn-primary btn-lg">Call ${PHONE}</a>
            <a href="sms:${TEL}" class="btn btn-outline btn-lg">Text a Photo</a>
        </div>
    </section>`;
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------
function buildPage(S) {
  const C = DATA.sites[S.key];
  const url = `${S.domain}/hauling.html`;
  const ld = buildLd(S, C, url, C.faqs);

  let band = 0;
  const section = (inner, id) => {
    const gray = band++ % 2 === 1;
    const cls = ['section', gray ? 'section-gray' : '', id ? 'jr-anchor' : ''].filter(Boolean).join(' ');
    return `    <section${id ? ` id="${id}"` : ''} class="${cls}">
        <div class="container">
${inner}
        </div>
    </section>`;
  };

  const blocks = [
    section(`${actions()}
${jumpLinks(C)}
            <h2 class="section-title">${t(C.pricingTitle)}</h2>
            <p class="jr-lead">${t(C.lead)}</p>
${priceCards(C)}`, 'pricing'),
    ...C.sections.map((sec) => section(serviceBlock(sec), sec.id)),
    section(loadBlock(C)),
    section(stepsBlock(C)),
    section(audienceBlock(C)),
    section(localBlock(S, C)),
    section(faqBlock(C), 'faqs'),
  ];

  return `${head(S, C, url, ld)}
${HEADERS[S.key](C)}

    <section class="page-header jr-page-header">
        <div class="container">
            <h1>${t(C.h1)}</h1>
            <p>${t(C.subtitle)}</p>
        </div>
    </section>

${blocks.join('\n\n')}

${ctaBlock(C)}

${FOOTERS[S.key]()}
    <div class="jr-callbar"><a href="tel:${TEL}">📞 Call Now</a><a href="sms:${TEL}">💬 Text a Photo</a></div>
    <script src="js/main.js"></script>
</body>
</html>
`;
}

// ---------------------------------------------------------------------------
// Output
// ---------------------------------------------------------------------------
function updateSitemap(url) {
  const file = path.join(ROOT, 'sitemap.xml');
  let xml = fs.readFileSync(file, 'utf8');
  const eol = xml.includes('\r\n') ? '\r\n' : '\n';
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const block = [
    '    <!-- JUNK-HAULING:START -->',
    '    <url>',
    `        <loc>${url}</loc>`,
    `        <lastmod>${today}</lastmod>`,
    '        <changefreq>monthly</changefreq>',
    '        <priority>0.9</priority>',
    '    </url>',
    '    <!-- JUNK-HAULING:END -->',
  ].join(eol) + eol;
  xml = xml.replace(/[ \t]*<!-- JUNK-(?:REMOVAL|HAULING):START -->[\s\S]*?<!-- JUNK-(?:REMOVAL|HAULING):END -->\s*/g, '');
  xml = xml.replace(/[ \t]*<url>\s*<loc>[^<]*\/hauling\.html<\/loc>[\s\S]*?<\/url>\s*/, '');
  xml = xml.replace('</urlset>', `${block}</urlset>`);
  fs.writeFileSync(file, xml);
  console.log('  ~ sitemap.xml');
}

function warn(S, C) {
  const title = fill(C.title);
  const desc = fill(C.description);
  if (title.length > 65) console.warn(`  ! ${S.key}: title is ${title.length} chars`);
  if (desc.length > 160) console.warn(`  ! ${S.key}: description is ${desc.length} chars`);
}

const arg = process.argv.indexOf('--site');
const requested = arg > -1 ? process.argv[arg + 1] : 'all';
const keys = requested === 'all' ? Object.keys(SITES) : [requested];
for (const key of keys) {
  if (!SITES[key]) {
    console.error(`Unknown --site "${requested}". Use one of: ${Object.keys(SITES).join(', ')}, all`);
    process.exit(1);
  }
}

for (const key of keys) {
  const S = SITES[key];
  warn(S, DATA.sites[key]);
  fs.writeFileSync(path.join(ROOT, S.out), buildPage(S));
  console.log('  +', S.out);
  if (key === 'burbank') updateSitemap(`${S.domain}/hauling.html`);
}
console.log('Done.');
