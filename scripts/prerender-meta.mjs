import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const PUBLIC_DIR = path.join(ROOT, 'public');
const SITE = 'https://calpaycheck.online';
const TODAY = '2027-01-02';

const templatePath = path.join(DIST, 'index.html');
if (!fs.existsSync(templatePath)) {
  console.error('dist/index.html not found. Run vite build first.');
  process.exit(1);
}
const baseHtml = fs.readFileSync(templatePath, 'utf8');

// Extract author bios from src/data/authors.ts cleanly without tsx
const authorsSource = fs.readFileSync(path.join(ROOT, 'src', 'data', 'authors.ts'), 'utf8');
const authorBios = {};
for (const m of authorsSource.matchAll(
  /'([^']+)':\s*\{[\s\S]*?role:\s*'([^']+)'[\s\S]*?bio:\s*'([^']+)'/g
)) {
  authorBios[m[1]] = { name: m[1], role: m[2], bio: m[3] };
}

// Extract blog metadata cleanly from src/data/blogPosts.ts without needing tsx at runtime
const blogSource = fs.readFileSync(path.join(ROOT, 'src', 'data', 'blogPosts.ts'), 'utf8');
const blogBlocks = blogSource.split(/\n  \{\n    slug:/).slice(1);
const blogRoutes = blogBlocks
  .map((block) => {
    const slug = block.match(/^\s*'([^']+)'/)?.[1];
    const title = block.match(/title:\s*'([^']+)'/)?.[1];
    const seoTitle = block.match(/seoTitle:\s*'([^']+)'/)?.[1];
    const excerpt = block.match(/excerpt:\s*\n?\s*'([^']+)'/)?.[1];
    const published = block.match(/published:\s*'([^']+)'/)?.[1] || 'December 21, 2026';
    const updated = block.match(/updated:\s*'([^']+)'/)?.[1] || 'December 21, 2026';
    const author = block.match(/author:\s*'([^']+)'/)?.[1] || 'Elena Morales';
    const quickAnswer = block.match(/quickAnswer:\s*\n?\s*'([^']+)'/)?.[1] || excerpt;
    if (!slug || !title || !seoTitle || !excerpt) return null;
    return {
      path: `/blog/${slug}`,
      title: seoTitle,
      description: excerpt,
      heading: title,
      type: 'article',
      priority: '0.85',
      changefreq: 'monthly',
      published,
      updated,
      author,
      quickAnswer,
      breadcrumbs: [
        { name: 'California Paycheck Calculator', path: '/' },
        { name: 'Blog', path: '/blog' },
        { name: title, path: `/blog/${slug}` },
      ],
    };
  })
  .filter(Boolean);

const salaries = [
  30000, 40000, 50000, 60000, 65000, 70000, 75000, 80000, 90000, 100000, 120000, 135000, 150000,
  175000, 200000, 250000,
];

const fmt0 = (n) => `$${n.toLocaleString('en-US')}`;

const salaryRoutes = salaries.map((amt) => ({
  path: `/salary/${amt}`,
  title: `${fmt0(amt)} After Taxes in California (2026)`,
  description: `Exact 2026 take-home pay for a ${fmt0(amt)} salary in California after federal tax, CA income tax, 1.3% SDI, Social Security, and Medicare.`,
  heading: `${fmt0(amt)} After Taxes in California`,
  type: 'website',
  priority: amt === 100000 ? '0.9' : amt === 75000 || amt === 150000 || amt === 200000 ? '0.85' : '0.8',
  changefreq: 'monthly',
  breadcrumbs: [
    { name: 'California Paycheck Calculator', path: '/' },
    { name: 'Salaries', path: '/salaries' },
    { name: `${fmt0(amt)}/year`, path: `/salary/${amt}` },
  ],
  salaryAmount: amt,
}));

const staticRoutes = [
  {
    path: '/salaries',
    title: 'California Salary After Taxes (2026) | CalPaycheck',
    description:
      'Compare 2026 California take-home pay from $30,000 to $250,000 across single, head of household, and married filing jointly statuses.',
    heading: 'California Salary After Taxes',
    type: 'website',
    priority: '0.9',
    changefreq: 'monthly',
    breadcrumbs: [
      { name: 'California Paycheck Calculator', path: '/' },
      { name: 'Salaries', path: '/salaries' },
    ],
  },
  {
    path: '/tax-brackets',
    title: '2026 California & Federal Tax Brackets | CalPaycheck',
    description:
      'Interactive 2026 California FTB Schedules X/Y/Z and IRS federal income tax brackets, standard deductions, exemption credits, and SDI rates.',
    heading: '2026 California & Federal Tax Brackets',
    type: 'website',
    priority: '0.9',
    changefreq: 'monthly',
    breadcrumbs: [
      { name: 'California Paycheck Calculator', path: '/' },
      { name: 'Tax Brackets', path: '/tax-brackets' },
    ],
  },
  {
    path: '/overtime',
    title: 'California Overtime Calculator (1.5x & 2x Daily)',
    description:
      'Calculate daily and weekly overtime pay under California Labor Code § 510, including 1.5x after 8 hours, 2x after 12 hours, and 7th-day rules.',
    heading: 'California Overtime Calculator',
    type: 'website',
    priority: '0.85',
    changefreq: 'monthly',
    breadcrumbs: [
      { name: 'California Paycheck Calculator', path: '/' },
      { name: 'Overtime Calculator', path: '/overtime' },
    ],
  },
  {
    path: '/blog',
    title: 'California Paycheck Blog (2026) | CalPaycheck',
    description:
      'Browse 17 California paycheck guides covering 2026 tax brackets, 2027 changes, raises, hourly pay, bonus withholding, SDI rates, overtime, and W-4 vs DE 4 forms.',
    heading: 'California Paycheck Blog',
    type: 'website',
    priority: '0.9',
    changefreq: 'weekly',
    breadcrumbs: [
      { name: 'California Paycheck Calculator', path: '/' },
      { name: 'Blog', path: '/blog' },
    ],
  },
  {
    path: '/about',
    title: 'About CalPaycheck | California Paycheck Research',
    description:
      'Learn how CalPaycheck calculates 2026 California paycheck estimates from official IRS, SSA, FTB, and EDD publications.',
    heading: 'Independent California Paycheck Research',
    type: 'website',
    priority: '0.5',
    changefreq: 'yearly',
    breadcrumbs: [
      { name: 'California Paycheck Calculator', path: '/' },
      { name: 'About', path: '/about' },
    ],
  },
  {
    path: '/privacy',
    title: 'Privacy Policy | CalPaycheck',
    description:
      'Privacy policy for calpaycheck.online covering client-side calculation privacy, localStorage preferences, and Google AdSense cookies.',
    heading: 'Privacy Policy',
    type: 'website',
    priority: '0.4',
    changefreq: 'yearly',
    breadcrumbs: [
      { name: 'California Paycheck Calculator', path: '/' },
      { name: 'Privacy Policy', path: '/privacy' },
    ],
  },
  {
    path: '/cookie-policy',
    title: 'Cookie Policy & AdSense Privacy | CalPaycheck',
    description:
      'Learn how calpaycheck.online uses local browser storage and Google AdSense cookies, plus California CCPA opt-out choices.',
    heading: 'Cookie Policy',
    type: 'website',
    priority: '0.4',
    changefreq: 'yearly',
    breadcrumbs: [
      { name: 'California Paycheck Calculator', path: '/' },
      { name: 'Cookie Policy', path: '/cookie-policy' },
    ],
  },
  {
    path: '/terms',
    title: 'Terms & Conditions | CalPaycheck',
    description:
      'Terms and conditions and tax estimation disclaimer for CalPaycheck (calpaycheck.online).',
    heading: 'Terms & Conditions',
    type: 'website',
    priority: '0.4',
    changefreq: 'yearly',
    breadcrumbs: [
      { name: 'California Paycheck Calculator', path: '/' },
      { name: 'Terms & Conditions', path: '/terms' },
    ],
  },
  {
    path: '/disclaimer',
    title: 'Tax & Editorial Disclaimer | CalPaycheck',
    description:
      'Important tax, payroll, and advertising disclaimer for CalPaycheck California Paycheck Calculator (calpaycheck.online).',
    heading: 'Tax & Editorial Disclaimer',
    type: 'website',
    priority: '0.4',
    changefreq: 'yearly',
    breadcrumbs: [
      { name: 'California Paycheck Calculator', path: '/' },
      { name: 'Tax Disclaimer', path: '/disclaimer' },
    ],
  },
  {
    path: '/editorial-policy',
    title: 'Editorial Policy & Methodology | CalPaycheck',
    description:
      'How CalPaycheck verifies California paycheck formulas, cites IRS, SSA, FTB, EDD, and DIR sources, and handles corrections.',
    heading: 'Editorial Policy & Methodology',
    type: 'website',
    priority: '0.5',
    changefreq: 'yearly',
    breadcrumbs: [
      { name: 'California Paycheck Calculator', path: '/' },
      { name: 'Editorial Policy', path: '/editorial-policy' },
    ],
  },
  {
    path: '/advertising-disclosure',
    title: 'Advertising Disclosure | CalPaycheck',
    description:
      'How CalPaycheck stays free through Google AdSense advertising while keeping editorial guides and calculators independent.',
    heading: 'Advertising Disclosure',
    type: 'website',
    priority: '0.4',
    changefreq: 'yearly',
    breadcrumbs: [
      { name: 'California Paycheck Calculator', path: '/' },
      { name: 'Advertising Disclosure', path: '/advertising-disclosure' },
    ],
  },
  {
    path: '/contact',
    title: 'Contact Us | CalPaycheck',
    description:
      'Contact the CalPaycheck editorial team for updates, questions, privacy requests, or payroll table feedback.',
    heading: 'Contact CalPaycheck',
    type: 'website',
    priority: '0.5',
    changefreq: 'yearly',
    breadcrumbs: [
      { name: 'California Paycheck Calculator', path: '/' },
      { name: 'Contact Us', path: '/contact' },
    ],
  },
];

function escapeAttr(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

const SSR_CRITICAL_CSS = `<style id="ssr-critical-css">
  html body{background:#070B24;color:#F8FAFC;margin:0}
  .ssr-shell{min-height:100vh;font-family:system-ui,-apple-system,sans-serif;background:radial-gradient(58% 50% at 14% 8%,rgba(67,56,202,.36),transparent 70%),radial-gradient(52% 46% at 88% 10%,rgba(139,92,246,.30),transparent 70%),#070B24;color:#F8FAFC}
  .ssr-header{position:sticky;top:0;padding:.75rem 1rem 0;z-index:40}
  .ssr-nav{max-width:80rem;margin:0 auto;padding:0 1.25rem;height:4rem;border-radius:1rem;border:1px solid rgba(196,181,253,.18);background:rgba(10,14,42,.72);backdrop-filter:blur(22px);display:flex;align-items:center;justify-content:space-between;gap:1.5rem}
  .ssr-brand{font-family:system-ui,-apple-system,sans-serif;font-size:1.2rem;font-weight:700;text-decoration:none;color:inherit;letter-spacing:-.02em}
  .ssr-links{display:flex;gap:1.5rem;flex-wrap:wrap;font-size:.875rem;font-weight:500}
  .ssr-links a{color:inherit;opacity:.82;text-decoration:none}
  .ssr-wrap{max-width:80rem;margin:0 auto;padding:2.5rem 1.25rem 3rem}
  .ssr-crumb{display:flex;flex-wrap:wrap;gap:.5rem;list-style:none;padding:0;margin:0 0 1.25rem;font-size:.75rem;opacity:.78}
  .ssr-crumb a{color:#C4B5FD;text-decoration:none}
  .ssr-shell h1{font-family:system-ui,-apple-system,sans-serif;font-size:clamp(2.2rem,4.5vw,3.5rem);line-height:1.07;margin:0 0 .85rem;font-weight:700;letter-spacing:-.025em}
  .ssr-lead{font-size:1.05rem;line-height:1.6;max-width:42rem;margin:0 0 2rem;opacity:.84}
  .ssr-wb{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:1.75rem;margin-bottom:3rem}
  .ssr-col-5{grid-column:span 5/span 5}
  .ssr-col-7{grid-column:span 7/span 7}
  @media(max-width:900px){.ssr-col-5,.ssr-col-7{grid-column:span 12/span 12}}
  .ssr-card{border:1px solid rgba(196,181,253,.20);border-radius:1rem;background:rgba(25,31,75,.55);padding:1.5rem;margin-top:1.5rem;box-shadow:0 8px 32px rgba(0,0,0,.25)}
  .ssr-hero-band{border-radius:1rem 1rem 0 0;background:linear-gradient(130deg,rgba(67,56,202,.88),rgba(109,40,217,.82) 52%,rgba(139,92,246,.74));padding:1.5rem;color:#F8FAFC}
  .ssr-card h2{font-family:system-ui,-apple-system,sans-serif;font-size:1.25rem;margin:0 0 .85rem;font-weight:600}
  .ssr-bar{height:2.4rem;border-radius:.75rem;background:rgba(196,181,253,.09);margin:.65rem 0}
  .ssr-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:.5rem;list-style:none;padding:0;margin:0}
  .ssr-grid a{display:block;padding:.45rem .65rem;border-radius:.5rem;color:inherit;opacity:.82;text-decoration:none;font-size:.82rem;line-height:1.35}
  .ssr-footer{max-width:80rem;margin:0 auto;padding:1.5rem 1.25rem 2.5rem;border-top:1px solid rgba(196,181,253,.15);font-size:.8rem;display:flex;flex-wrap:wrap;gap:1rem}
  .ssr-footer a{color:inherit;opacity:.72;text-decoration:none}
</style>`;

function buildNavHtml() {
  return `<header class="ssr-header"><nav class="ssr-nav" aria-label="Primary navigation"><a class="ssr-brand" href="/">CalPaycheck</a><div class="ssr-links"><a href="/">Calculators</a><a href="/blog">Guides</a><a href="/blog">Blog</a><a href="/tax-brackets">Tax Information</a><a href="/about">About Us</a></div></nav></header>`;
}

function buildFooterHtml() {
  return `<footer class="ssr-footer"><a href="/about">About Us</a><a href="/contact">Contact Us</a><a href="/privacy">Privacy Policy</a><a href="/cookie-policy">Cookie Policy</a><a href="/terms">Terms &amp; Conditions</a><a href="/disclaimer">Tax Disclaimer</a><a href="/editorial-policy">Editorial Policy</a><a href="/advertising-disclosure">Advertising Disclosure</a></footer>`;
}

function buildBodyContent(route) {
  const safeHeading = escapeAttr(route.heading);
  const safeDesc = escapeAttr(route.description);

  const crumbHtml = route.breadcrumbs
    ? `<nav aria-label="Breadcrumb"><ol class="ssr-crumb">${route.breadcrumbs
        .map((b, idx) =>
          idx < route.breadcrumbs.length - 1
            ? `<li><a href="${b.path}">${escapeAttr(b.name)}</a> ›</li>`
            : `<li>${escapeAttr(b.name)}</li>`
        )
        .join('')}</ol></nav>`
    : '';

  let extra = '';
  if (route.path === '/') {
    const salLinks = salaries
      .map((amt) => `<li><a href="/salary/${amt}">${fmt0(amt)} after taxes in California</a></li>`)
      .join('');
    const postLinks = blogRoutes
      .map((p) => `<li><a href="${p.path}">${escapeAttr(p.heading)}</a></li>`)
      .join('');
    extra = `<div class="ssr-wb"><div class="ssr-card ssr-col-5" style="margin-top:0"><h2>Income &amp; Tax Inputs</h2><div class="ssr-bar"></div><div class="ssr-bar"></div><div class="ssr-bar"></div><div class="ssr-bar"></div></div><div class="ssr-card ssr-col-7" style="margin-top:0;padding:0;overflow:hidden"><div class="ssr-hero-band"><div style="font-size:.75rem;opacity:.9">Estimated Net Income · Biweekly</div><div style="font-family:ui-monospace,monospace;font-size:2.4rem;font-weight:600;margin-top:.4rem">$2,228.94</div><div style="font-size:.75rem;opacity:.88;margin-top:.3rem">Annual net $57,952 · Total tax rate 22.7%</div></div><div style="padding:1.5rem"><div class="ssr-bar"></div><div class="ssr-bar"></div><div class="ssr-bar"></div></div></div></div><section class="ssr-card"><h2>Popular California Salaries (2027 Planning)</h2><ul class="ssr-grid">${salLinks}</ul></section><section class="ssr-card"><h2>Latest California Paycheck Guides</h2><ul class="ssr-grid">${postLinks}</ul></section>`;
  } else if (route.path === '/salaries') {
    extra = `<section class="ssr-card"><ul class="ssr-grid">${salaries
      .map((amt) => `<li><a href="/salary/${amt}">${fmt0(amt)} After Taxes (2026)</a></li>`)
      .join('')}</ul></section>`;
  } else if (route.path === '/blog') {
    extra = `<section class="ssr-card"><ul class="ssr-grid">${blogRoutes
      .map((p) => `<li><a href="${p.path}">${escapeAttr(p.heading)}</a></li>`)
      .join('')}</ul></section>`;
  } else if (route.type === 'article') {
    const author = authorBios[route.author] || { name: route.author, role: 'Editorial Contributor', bio: '' };
    extra = `<section class="ssr-card"><p style="margin:0 0 .75rem"><strong>Quick answer:</strong> ${escapeAttr(route.quickAnswer)}</p><p style="margin:0;opacity:.82;font-size:.9rem">By ${escapeAttr(author.name)}, ${escapeAttr(author.role)}. ${escapeAttr(author.bio)}</p></section>`;
  } else if (route.path === '/about') {
    const authorHtml = Object.values(authorBios)
      .map(
        (a) =>
          `<li><strong>${escapeAttr(a.name)}</strong> — ${escapeAttr(a.role)}. ${escapeAttr(a.bio)}</li>`
      )
      .join('');
    extra = `<section class="ssr-card"><h2>Our Mission &amp; Primary Sources</h2><p>CalPaycheck (calpaycheck.online) is an independent California paycheck calculator and payroll education resource. Every rate and threshold is verified against IRS Rev. Proc. 2025-32, Social Security Administration wage caps ($184,500 in 2026; $192,300 in 2027), California FTB Schedules X/Y/Z, California EDD SDI rates (1.3% in 2026; 1.4% in 2027), and California DIR minimum wage rules ($16.90/hr in 2026; $17.40/hr in 2027). All calculations run privately in your browser.</p><h2>Editorial Team &amp; Contributors</h2><ul class="ssr-grid" style="grid-template-columns:1fr;gap:.75rem">${authorHtml}</ul></section>`;
  } else if (route.path === '/privacy') {
    extra = `<section class="ssr-card"><h2>Calculator Privacy &amp; Local Storage</h2><p>All paycheck, salary, hourly, overtime, and tax-bracket calculations execute locally in your browser. CalPaycheck does not collect, transmit, store, or sell your salary figures, filing status, or deductions. Essential localStorage stores only your saved comparison snapshots and cookie consent choice.</p><h2>Google AdSense &amp; Third-Party Cookies</h2><p>CalPaycheck may use Google AdSense (publisher ca-pub-2709872810064591) to serve ads. Third-party vendors, including Google, use cookies to serve ads based on a user’s prior visits to this website or other websites. We use Google Consent Mode v2 so advertising cookies default to denied until you consent. You can opt out of personalized ads at adssettings.google.com or optout.aboutads.info.</p><h2>California (CCPA/CPRA) &amp; EEA/UK (GDPR) Rights</h2><p>California residents have the right to know, delete, and opt out of the sharing of personal information for cross-context behavioral advertising via Your Privacy &amp; Cookie Choices in our footer. EEA/UK visitors are asked for explicit consent before advertising cookies are placed. CalPaycheck does not knowingly collect data from children under 13. Privacy contact: <a href="mailto:hello@calpaycheck.online" style="color:inherit;text-decoration:underline">hello@calpaycheck.online</a>.</p></section>`;
  } else if (route.path === '/cookie-policy') {
    extra = `<section class="ssr-card"><h2>Browser Storage &amp; Advertising Cookies</h2><p>calpaycheck.online uses essential localStorage keys: calpaycheck_scenarios_v1 (up to 3 local comparison snapshots) and calpaycheck_cookie_consent_v1 (your privacy choice). Optional Google AdSense / DoubleClick advertising cookies are controlled via Google Consent Mode v2 and remain disabled until you consent. You may withdraw consent anytime via Your Privacy &amp; Cookie Choices in our footer or manage browser cookies directly.</p></section>`;
  } else if (route.path === '/terms') {
    extra = `<section class="ssr-card"><h2>Terms of Use</h2><p>By using calpaycheck.online you agree to these Terms &amp; Conditions. All calculators, salary tables, and guides are informational estimates only and do not constitute tax, legal, accounting, or financial advice. Always verify actual withholding with your employer’s payroll system, the IRS, California FTB/EDD, or a licensed CPA. Site content is provided “as is” without warranties and governed by the laws of the State of California, United States. Contact: hello@calpaycheck.online.</p></section>`;
  } else if (route.path === '/disclaimer') {
    extra = `<section class="ssr-card"><h2>Tax &amp; Editorial Disclaimer</h2><p>CalPaycheck is an independent website and is not affiliated with, endorsed by, or sponsored by the IRS, SSA, California FTB, California EDD, or California DIR. Estimates are for educational purposes only and may differ from your actual paystub due to W-4/DE 4 elections, supplemental bonus withholding, benefit plans, imputed income, or local wage ordinances.</p></section>`;
  } else if (route.path === '/editorial-policy') {
    extra = `<section class="ssr-card"><h2>Sourcing, Labeling &amp; Corrections</h2><p>Every tax figure on CalPaycheck is verified against primary government publications and clearly labeled by tax year (2026 vs. 2027). Advertising never influences our formulas or editorial content. Report corrections to hello@calpaycheck.online.</p></section>`;
  } else if (route.path === '/advertising-disclosure') {
    extra = `<section class="ssr-card"><h2>How CalPaycheck Stays Free</h2><p>CalPaycheck displays third-party ads through Google AdSense to support hosting and ongoing tax-table updates. Ads are visually separated and labeled “Advertisement” and never constitute endorsements or influence editorial content.</p></section>`;
  } else if (route.path === '/contact') {
    extra = `<section class="ssr-card"><h2>Contact Our Editorial Team</h2><p>Email: <a href="mailto:hello@calpaycheck.online" style="color:inherit;text-decoration:underline">hello@calpaycheck.online</a>. We respond within 1–2 business days for tax-table corrections, local California minimum wage updates, privacy requests, or general feedback. Please do not send SSNs, W-2s, bank numbers, or tax returns via email.</p></section>`;
  } else if (route.salaryAmount) {
    extra = `<section class="ssr-card"><p style="margin:0">Compare ${fmt0(route.salaryAmount)} across Single, Head of Household, and Married Filing Jointly statuses using official 2026 IRS Rev. Proc. 2025-32 federal brackets, California FTB Schedules X/Y/Z, and 1.3% uncapped CA SDI.</p></section>`;
  }

  return `<div class="ssr-shell">${buildNavHtml()}<main class="ssr-wrap">${crumbHtml}<h1>${safeHeading}</h1><p class="ssr-lead">${safeDesc}</p>${extra}</main>${buildFooterHtml()}</div>`;
}

function buildRouteHtml(route) {
  const canonicalUrl = `${SITE}${route.path}`;
  const safeTitle = escapeAttr(route.title);
  const safeDesc = escapeAttr(route.description);

  let html = baseHtml;

  // Strip homepage-only FAQPage and homepage WebPage JSON-LD on non-homepage routes so schema stays accurate
  if (route.path !== '/') {
    html = html.replace(
      /\s*<!-- Structured Data: FAQPage[\s\S]*?<\/script>/,
      ''
    );
    html = html.replace(
      /\s*<!-- Structured Data: WebPage[\s\S]*?<\/script>/,
      ''
    );
  }

  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${safeTitle}</title>`);
  html = html.replace(
    /<meta\s+name="description"[\s\S]*?\/>/,
    `<meta name="description" content="${safeDesc}" />`
  );
  html = html.replace(
    /<link\s+rel="canonical"[\s\S]*?\/>/,
    `<link rel="canonical" href="${canonicalUrl}" />`
  );
  html = html.replace(
    /<meta\s+property="og:type"[\s\S]*?\/>/,
    `<meta property="og:type" content="${route.type}" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"[\s\S]*?\/>/,
    `<meta property="og:title" content="${safeTitle}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"[\s\S]*?\/>/,
    `<meta property="og:description" content="${safeDesc}" />`
  );
  html = html.replace(
    /<meta\s+property="og:url"[\s\S]*?\/>/,
    `<meta property="og:url" content="${canonicalUrl}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:title"[\s\S]*?\/>/,
    `<meta name="twitter:title" content="${safeTitle}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"[\s\S]*?\/>/,
    `<meta name="twitter:description" content="${safeDesc}" />`
  );

  // Build route-specific JSON-LD @graph
  const graph = [];
  if (route.path !== '/') {
    graph.push({
      '@type': 'WebPage',
      name: route.title,
      url: canonicalUrl,
      description: route.description,
      inLanguage: 'en-US',
      dateModified: TODAY,
      isPartOf: {
        '@type': 'WebSite',
        name: 'CalPaycheck',
        url: `${SITE}/`,
      },
    });
  }
  if (route.breadcrumbs) {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: route.breadcrumbs.map((b, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: b.name,
        item: `${SITE}${b.path}`,
      })),
    });
  }

  if (route.type === 'article') {
    const author = authorBios[route.author] || {
      name: route.author,
      role: 'Editorial Contributor',
      bio: 'Contributor to CalPaycheck covering 2026 California paycheck calculations.',
    };
    graph.push({
      '@type': 'Article',
      headline: route.heading,
      description: route.description,
      datePublished: route.published,
      dateModified: route.updated,
      url: canonicalUrl,
      author: {
        '@type': 'Person',
        name: author.name,
        jobTitle: author.role,
        description: author.bio,
        url: `${SITE}/about`,
        worksFor: {
          '@type': 'Organization',
          name: 'CalPaycheck',
          url: `${SITE}/`,
        },
      },
      publisher: {
        '@type': 'Organization',
        name: 'CalPaycheck',
        url: `${SITE}/`,
      },
      mainEntityOfPage: canonicalUrl,
    });
  }

  if (graph.length > 0) {
    const jsonLd = { '@context': 'https://schema.org', '@graph': graph };
    html = html.replace(
      '</head>',
      `  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>\n  </head>`
    );
  }

  // Preload LCP hero WebP strictly on the homepage with the exact unhashed URL used by CalculatorView
  if (route.path === '/') {
    html = html.replace(
      '</head>',
      `  <link rel="preload" as="image" type="image/webp" href="/src/assets/images/hero_california_skyline_1798804652315.webp" fetchpriority="high" />\n  </head>`
    );
  }

  // Inject critical SSR styles so first paint matches CalPaycheck's Aurora glass theme cleanly
  html = html.replace('</head>', `  ${SSR_CRITICAL_CSS}\n  </head>`);

  // Inject real semantic SSR-equivalent HTML directly inside #root (replaced on React mount)
  html = html.replace(
    '<div id="root"></div>',
    `<div id="root">${buildBodyContent(route)}</div>`
  );

  return html;
}

const homeRoute = {
  path: '/',
  title: 'California Paycheck Calculator (2027) | CalPaycheck',
  description:
    'Free 2027 California Paycheck Calculator. Estimate take home pay with clear breakdowns of federal tax, California state income tax, SDI, Social Security, and Medicare.',
  heading: 'California Paycheck Calculator (2027)',
  type: 'website',
  priority: '1.0',
  changefreq: 'weekly',
};

const allSubRoutes = [...staticRoutes, ...salaryRoutes, ...blogRoutes];

// 1. Pre-render homepage dist/index.html with semantic SSR fallback HTML inside #root
fs.writeFileSync(templatePath, buildRouteHtml(homeRoute), 'utf8');

// 2. Write flat clean-URL HTML files (dist/blog.html, dist/blog/<slug>.html, etc.)
// Works cleanly with Vercel "cleanUrls": true and "trailingSlash": false (HTTP 200, zero redirect chains!)
let count = 1; // counting '/'
for (const route of allSubRoutes) {
  const rel = route.path.replace(/^\/+/, '');
  const htmlPath = path.join(DIST, `${rel}.html`);
  fs.mkdirSync(path.dirname(htmlPath), { recursive: true });
  fs.writeFileSync(htmlPath, buildRouteHtml(route), 'utf8');
  count += 1;
}

// 3. Auto-generate sitemap.xml into both dist/ and public/ from the exact same route list
const sitemapUrls = [homeRoute, ...allSubRoutes]
  .map(
    (r) =>
      `  <url><loc>${SITE}${r.path}</loc><lastmod>${TODAY}</lastmod><changefreq>${r.changefreq}</changefreq><priority>${r.priority}</priority></url>`
  )
  .join('\n');

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls}\n</urlset>\n`;
fs.writeFileSync(path.join(DIST, 'sitemap.xml'), sitemapXml, 'utf8');
if (fs.existsSync(PUBLIC_DIR)) {
  fs.writeFileSync(path.join(PUBLIC_DIR, 'sitemap.xml'), sitemapXml, 'utf8');
}

console.log(
  `Pre-rendered ${count} full-HTML SEO pages (flat cleanUrls) and generated sitemap.xml (${allSubRoutes.length + 1} URLs)`
);
