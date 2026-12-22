import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const PUBLIC_DIR = path.join(ROOT, 'public');
const SITE = 'https://calpaycheck.online';
const TODAY = '2026-12-21';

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
      'Browse 14 California paycheck guides covering 2026 tax brackets, hourly pay, bonus withholding, SDI rates, overtime, and W-4 vs DE 4 forms.',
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
    title: 'Terms of Use | CalPaycheck',
    description:
      'Terms of use and tax estimation disclaimer for CalPaycheck (calpaycheck.online).',
    heading: 'Terms of Use & Disclaimer',
    type: 'website',
    priority: '0.4',
    changefreq: 'yearly',
    breadcrumbs: [
      { name: 'California Paycheck Calculator', path: '/' },
      { name: 'Terms of Use', path: '/terms' },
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
    path: '/contact',
    title: 'Contact | CalPaycheck',
    description:
      'Contact the CalPaycheck editorial team for updates, questions, or payroll table feedback.',
    heading: 'Contact CalPaycheck',
    type: 'website',
    priority: '0.5',
    changefreq: 'yearly',
    breadcrumbs: [
      { name: 'California Paycheck Calculator', path: '/' },
      { name: 'Contact', path: '/contact' },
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

function buildNavHtml() {
  return `<nav aria-label="Primary navigation"><a href="/">CalPaycheck</a> · <a href="/salaries">Salaries</a> · <a href="/tax-brackets">Tax Brackets</a> · <a href="/overtime">Overtime</a> · <a href="/blog">Blog</a></nav>`;
}

function buildFooterHtml() {
  return `<footer><p><a href="/about">About</a> · <a href="/privacy">Privacy Policy</a> · <a href="/cookie-policy">Cookie Policy</a> · <a href="/terms">Terms of Use</a> · <a href="/disclaimer">Tax Disclaimer</a> · <a href="/contact">Contact</a></p></footer>`;
}

function buildBodyContent(route) {
  const safeHeading = escapeAttr(route.heading);
  const safeDesc = escapeAttr(route.description);

  const crumbHtml = route.breadcrumbs
    ? `<nav aria-label="Breadcrumb"><ol>${route.breadcrumbs
        .map((b, idx) =>
          idx < route.breadcrumbs.length - 1
            ? `<li><a href="${b.path}">${escapeAttr(b.name)}</a></li>`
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
    extra = `<section><h2>Popular California Salaries (2026)</h2><ul>${salLinks}</ul></section><section><h2>Latest California Paycheck Guides</h2><ul>${postLinks}</ul></section>`;
  } else if (route.path === '/salaries') {
    extra = `<ul>${salaries
      .map((amt) => `<li><a href="/salary/${amt}">${fmt0(amt)} After Taxes in California (2026)</a></li>`)
      .join('')}</ul>`;
  } else if (route.path === '/blog') {
    extra = `<ul>${blogRoutes
      .map(
        (p) =>
          `<li><a href="${p.path}">${escapeAttr(p.heading)}</a> — ${escapeAttr(p.description)}</li>`
      )
      .join('')}</ul>`;
  } else if (route.type === 'article') {
    const author = authorBios[route.author] || { name: route.author, role: 'Editorial Contributor', bio: '' };
    extra = `<p><strong>Quick answer:</strong> ${escapeAttr(route.quickAnswer)}</p><p>By ${escapeAttr(author.name)}, ${escapeAttr(author.role)}. ${escapeAttr(author.bio)}</p><p><a href="/">Open the California Paycheck Calculator</a> · <a href="/blog">Browse all guides</a></p>`;
  } else if (route.path === '/about') {
    const authorHtml = Object.values(authorBios)
      .map(
        (a) =>
          `<li><strong>${escapeAttr(a.name)}</strong> (${escapeAttr(a.role)}): ${escapeAttr(a.bio)}</li>`
      )
      .join('');
    extra = `<h2>Editorial Team &amp; Contributors</h2><ul>${authorHtml}</ul>`;
  } else if (route.salaryAmount) {
    extra = `<p>Compare ${fmt0(route.salaryAmount)} across Single, Head of Household, and Married Filing Jointly statuses using official 2026 IRS Rev. Proc. 2025-32 federal brackets, California FTB Schedules X/Y/Z, and 1.3% uncapped CA SDI.</p><p><a href="/salaries">View all California salaries</a> · <a href="/">Open interactive calculator</a></p>`;
  }

  return `<div class="ssr-shell" style="padding:2rem 1.25rem;max-width:72rem;margin:0 auto;font-family:system-ui,sans-serif;color:#e6f3f5;">${buildNavHtml()}${crumbHtml}<main><h1>${safeHeading}</h1><p>${safeDesc}</p>${extra}</main>${buildFooterHtml()}</div>`;
}

function buildRouteHtml(route) {
  const canonicalUrl = `${SITE}${route.path}`;
  const safeTitle = escapeAttr(route.title);
  const safeDesc = escapeAttr(route.description);

  let html = baseHtml;

  // Strip homepage-only FAQPage JSON-LD on non-homepage routes so schema stays accurate
  if (route.path !== '/') {
    html = html.replace(
      /\s*<!-- Structured Data: FAQPage[\s\S]*?<\/script>/,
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

  // Inject real semantic SSR-equivalent HTML directly inside #root (replaced on React mount)
  html = html.replace(
    '<div id="root"></div>',
    `<div id="root">${buildBodyContent(route)}</div>`
  );

  return html;
}

const homeRoute = {
  path: '/',
  title: 'California Paycheck Calculator (2026) | CalPaycheck',
  description:
    'Free 2026 California Paycheck Calculator. Estimate take-home pay after federal tax, CA income tax, 1.3% SDI, Social Security, and Medicare.',
  heading: 'California Paycheck Calculator (2026)',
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
