import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const SITE = 'https://calpaycheck.online';

const templatePath = path.join(DIST, 'index.html');
if (!fs.existsSync(templatePath)) {
  console.error('dist/index.html not found. Run vite build first.');
  process.exit(1);
}
const baseHtml = fs.readFileSync(templatePath, 'utf8');

// Extract blog metadata cleanly from src/data/blogPosts.ts without needing tsx at runtime
const blogSource = fs.readFileSync(path.join(ROOT, 'src', 'data', 'blogPosts.ts'), 'utf8');
const blogMatches = [
  ...blogSource.matchAll(
    /slug:\s*'([^']+)'[\s\S]*?title:\s*'([^']+)'[\s\S]*?seoTitle:\s*'([^']+)'[\s\S]*?excerpt:\s*\n?\s*'([^']+)'/g
  ),
];

const blogRoutes = blogMatches.map((m) => ({
  path: `/blog/${m[1]}`,
  title: m[3],
  description: m[4],
  heading: m[2],
  type: 'article',
}));

const salaries = [
  30000, 40000, 50000, 60000, 65000, 70000, 75000, 80000, 90000, 100000, 120000, 135000, 150000,
  175000, 200000, 250000,
];

const fmt0 = (n) => `$${n.toLocaleString('en-US')}`;

const salaryRoutes = salaries.map((amt) => ({
  path: `/salary/${amt}`,
  title: `${fmt0(amt)} After Taxes in California (2026) | CalPaycheck`,
  description: `Exact 2026 take-home pay breakdown for a ${fmt0(amt)} salary in California after federal tax, CA income tax, 1.3% SDI, Social Security, and Medicare.`,
  heading: `${fmt0(amt)} After Taxes in California (2026)`,
  type: 'website',
}));

const staticRoutes = [
  {
    path: '/salaries',
    title: 'California Salary After Taxes (2026 Table) | CalPaycheck',
    description:
      'Compare 2026 California take-home pay from $30,000 to $250,000 across single, head of household, and married filing jointly statuses.',
    heading: 'California Salary After Taxes (2026)',
    type: 'website',
  },
  {
    path: '/tax-brackets',
    title: '2026 California & Federal Tax Brackets | CalPaycheck',
    description:
      'Interactive 2026 California FTB Schedules X/Y/Z and IRS federal income tax brackets, standard deductions, exemption credits, and SDI rates.',
    heading: '2026 California & Federal Tax Brackets',
    type: 'website',
  },
  {
    path: '/overtime',
    title: 'California Overtime Calculator (1.5x & 2x Daily) | CalPaycheck',
    description:
      'Calculate daily and weekly overtime pay under California Labor Code § 510, including 1.5x after 8 hours, 2x after 12 hours, and 7th-day rules.',
    heading: 'California Overtime Calculator',
    type: 'website',
  },
  {
    path: '/blog',
    title: 'California Paycheck Blog (2026 Articles) | CalPaycheck',
    description:
      'Browse 14 California paycheck calculator blog articles covering 2026 tax brackets, hourly pay, bonus withholding, SDI rates, overtime, and W-4 vs DE 4 forms.',
    heading: 'California Paycheck Blog',
    type: 'website',
  },
  {
    path: '/about',
    title: 'About CalPaycheck | California Paycheck Research',
    description:
      'Learn how CalPaycheck calculates 2026 California paycheck estimates from official IRS, SSA, FTB, and EDD publications.',
    heading: 'About CalPaycheck',
    type: 'website',
  },
  {
    path: '/privacy',
    title: 'Privacy Policy | CalPaycheck',
    description:
      'Privacy policy for calpaycheck.online covering client-side calculation privacy, localStorage preferences, and Google AdSense cookies.',
    heading: 'Privacy Policy',
    type: 'website',
  },
  {
    path: '/cookie-policy',
    title: 'Cookie Policy & AdSense Privacy | CalPaycheck',
    description:
      'Learn how calpaycheck.online uses local browser storage and Google AdSense cookies, plus California CCPA opt-out choices.',
    heading: 'Cookie Policy',
    type: 'website',
  },
  {
    path: '/terms',
    title: 'Terms of Use | CalPaycheck',
    description:
      'Terms of use and tax estimation disclaimer for CalPaycheck (calpaycheck.online).',
    heading: 'Terms of Use',
    type: 'website',
  },
  {
    path: '/disclaimer',
    title: 'Tax & Editorial Disclaimer | CalPaycheck',
    description:
      'Important tax, payroll, and advertising disclaimer for CalPaycheck California Paycheck Calculator (calpaycheck.online).',
    heading: 'Tax & Editorial Disclaimer',
    type: 'website',
  },
  {
    path: '/contact',
    title: 'Contact | CalPaycheck',
    description:
      'Contact the CalPaycheck editorial team for updates, questions, or payroll table feedback.',
    heading: 'Contact CalPaycheck',
    type: 'website',
  },
];

function escapeAttr(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function buildRouteHtml(route) {
  const canonicalUrl = `${SITE}${route.path}`;
  const safeTitle = escapeAttr(route.title);
  const safeDesc = escapeAttr(route.description);
  const safeHeading = escapeAttr(route.heading);

  let html = baseHtml;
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

  // Add route-specific Article or BreadcrumbList JSON-LD right before </head>
  const jsonLd =
    route.type === 'article'
      ? {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: route.heading,
          description: route.description,
          url: canonicalUrl,
          publisher: {
            '@type': 'Organization',
            name: 'CalPaycheck',
            url: `${SITE}/`,
          },
          mainEntityOfPage: canonicalUrl,
        }
      : {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'California Paycheck Calculator', item: `${SITE}/` },
            { '@type': 'ListItem', position: 2, name: route.heading, item: canonicalUrl },
          ],
        };

  html = html.replace(
    '</head>',
    `  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>\n  </head>`
  );

  // Add clean semantic noscript fallback for crawlers
  html = html.replace(
    '<div id="root"></div>',
    `<div id="root"></div>\n    <noscript><main><h1>${safeHeading}</h1><p>${safeDesc}</p><p><a href="${SITE}/">California Paycheck Calculator</a></p></main></noscript>`
  );

  return html;
}

const allRoutes = [...staticRoutes, ...salaryRoutes, ...blogRoutes];
let count = 0;

for (const route of allRoutes) {
  const dir = path.join(DIST, route.path.replace(/^\/+/, ''));
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), buildRouteHtml(route), 'utf8');
  count += 1;
}

console.log(`Pre-rendered ${count} static SEO route HTML files in dist/`);
