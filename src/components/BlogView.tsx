import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Search, Calculator } from 'lucide-react';
import { BLOG_CATEGORIES, BLOG_POSTS, BlogCategory, BlogPost } from '../data/blogPosts';
import { getAuthorProfile } from '../data/authors';
import { AdSlot } from './AdSlot';
import { Breadcrumbs, handleSpaClick } from './Breadcrumbs';
import { ScrollReveal } from './ScrollEffects';

interface BlogViewProps {
  slug: string | null;
  onNavigate: (path: string) => void;
}

function renderRichText(text: string, onNavigate: (path: string) => void): React.ReactNode[] {
  const tokenRegex = /(\*\*[^*]+\*\*|\[[^\]]+\]\((?:https?:\/\/|\/)[^)]*\))/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-[#0c222b] dark:text-[#f4fbfc]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    const linkMatch = part.match(/^\[([^\]]+)\]\(((?:https?:\/\/|\/)[^)]*)\)$/);
    if (linkMatch) {
      const [, label, href] = linkMatch;
      const isInternal = href.startsWith('/');
      if (isInternal) {
        return (
          <a
            key={idx}
            href={href}
            onClick={(e) => handleSpaClick(e, href, onNavigate)}
            className="font-medium text-[#0f4c5c] dark:text-[#5eead4] underline decoration-[#0f4c5c]/40 dark:decoration-[#5eead4]/40 underline-offset-2 hover:decoration-current"
          >
            {label}
          </a>
        );
      }
      return (
        <a
          key={idx}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-[#0f4c5c] dark:text-[#5eead4] underline decoration-[#0f4c5c]/40 dark:decoration-[#5eead4]/40 underline-offset-2 hover:decoration-current"
        >
          {label}
        </a>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function renderDataTable(
  table: { headers: string[]; rows: string[][] },
  onNavigate: (path: string) => void
) {
  return (
    <div className="glass-panel rounded-xl overflow-x-auto my-5">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-xs text-[#4a656e] dark:text-[#84a2ab] border-b border-[#0f4c5c]/15 dark:border-white/10 bg-[#0f4c5c]/5 dark:bg-white/5">
            {table.headers.map((h) => (
              <th key={h} className="text-left font-semibold py-2.5 px-3.5">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#0f4c5c]/10 dark:divide-white/8">
          {table.rows.map((r, rIdx) => (
            <tr key={rIdx}>
              {r.map((cell, cIdx) => {
                const isNumeric = /^(?:[+-]|minus\s+)?(?:\$[\d,.]+|\d[\d,.]*%?)$/.test(cell.trim());
                return (
                  <td
                    key={cIdx}
                    className={`py-2.5 px-3.5 ${
                      cIdx > 0 && isNumeric
                        ? 'font-mono text-xs sm:text-sm tabular-nums'
                        : cIdx === 0
                        ? 'font-medium'
                        : ''
                    }`}
                  >
                    {renderRichText(cell, onNavigate)}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ArticleView({ post, onNavigate }: { post: BlogPost; onNavigate: (path: string) => void }) {
  const related = BLOG_POSTS.filter((p) => p.slug !== post.slug).slice(0, 3);
  const author = getAuthorProfile(post.author);

  return (
    <article className="max-w-6xl mx-auto px-5 pt-8">
      <Breadcrumbs
        items={[
          { label: 'Calculator', href: '/' },
          { label: 'Blog', href: '/blog' },
          { label: post.title },
        ]}
        onNavigate={onNavigate}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-8">
          <header className="pb-6 border-b border-[#0f4c5c]/15 dark:border-white/10">
            <p className="text-xs text-[#38545e] dark:text-[#9cb6bf]">
              {post.category} · Updated {post.updated} · {post.readTime}
            </p>
            <h1 className="mt-3 font-serif text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight leading-[1.14] text-[#0c222b] dark:text-[#f4fbfc]">
              {post.title}
            </h1>
            <p className="mt-4 text-base sm:text-lg text-[#2c4a54] dark:text-[#a8c3cb] leading-relaxed">
              {post.excerpt}
            </p>
            <div className="mt-4 flex items-center gap-3">
              <span
                aria-hidden="true"
                className={`inline-flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-br ${author.accentClass} text-white text-xs font-bold shrink-0`}
              >
                {author.initials}
              </span>
              <p className="text-xs text-[#4a656e] dark:text-[#84a2ab]">
                By{' '}
                <a
                  href="#author-bio"
                  className="font-semibold text-[#0c222b] dark:text-[#eef6f7] hover:underline"
                >
                  {author.name}
                </a>{' '}
                · {author.role}
              </p>
            </div>
          </header>

          {/* Featured Snippet Quick Answer Box */}
          <div className="my-7 glass-panel rounded-2xl p-5 sm:p-6">
            <p className="text-xs font-semibold text-[#0f4c5c] dark:text-[#5eead4] mb-1.5">
              Quick answer
            </p>
            <p className="text-sm sm:text-base text-[#0c222b] dark:text-[#e8f5f7] leading-relaxed">
              {renderRichText(post.quickAnswer, onNavigate)}
            </p>
          </div>

          {post.introTable && (
            <div className="mb-8 max-w-prose">{renderDataTable(post.introTable, onNavigate)}</div>
          )}

          <nav
            aria-label="Article table of contents"
            className="mb-8 pb-6 border-b border-[#0f4c5c]/15 dark:border-white/10"
          >
            <p className="text-xs font-semibold text-[#38545e] dark:text-[#9cb6bf] mb-2">
              In this guide
            </p>
            <ol className="space-y-1.5 text-sm">
              {post.sections.map((sec, idx) => (
                <li key={sec.id}>
                  <a
                    href={`#${sec.id}`}
                    className="text-[#0f4c5c] dark:text-[#5eead4] hover:underline"
                  >
                    {idx + 1}. {sec.heading}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className="space-y-10 max-w-prose">
            {post.sections.map((sec, idx) => (
              <ScrollReveal key={sec.id}>
                <section id={sec.id} className="scroll-mt-24 space-y-4">
                  <h2 className="font-serif text-2xl sm:text-[28px] font-semibold tracking-tight text-[#0c222b] dark:text-[#f4fbfc]">
                    {sec.heading}
                  </h2>
                  {sec.paragraphs.map((p, pIdx) => (
                    <p
                      key={pIdx}
                      className="text-[16px] leading-[1.75] text-[#223c45] dark:text-[#cbe0e4]"
                    >
                      {renderRichText(p, onNavigate)}
                    </p>
                  ))}
                  {sec.bullets && (
                    <ul className="space-y-2 list-disc list-inside text-[15px] leading-relaxed text-[#223c45] dark:text-[#cbe0e4]">
                      {sec.bullets.map((b, bIdx) => (
                        <li key={bIdx}>{renderRichText(b, onNavigate)}</li>
                      ))}
                    </ul>
                  )}
                  {sec.orderedList && (
                    <ol className="space-y-2 list-decimal list-inside text-[15px] leading-relaxed text-[#223c45] dark:text-[#cbe0e4]">
                      {sec.orderedList.map((item, oIdx) => (
                        <li key={oIdx}>{renderRichText(item, onNavigate)}</li>
                      ))}
                    </ol>
                  )}
                  {sec.tableCaption && (
                    <p className="text-[16px] leading-[1.75] text-[#223c45] dark:text-[#cbe0e4]">
                      {renderRichText(sec.tableCaption, onNavigate)}
                    </p>
                  )}
                  {sec.table && renderDataTable(sec.table, onNavigate)}
                  {sec.afterTableParagraphs?.map((p, pIdx) => (
                    <p
                      key={`after-${pIdx}`}
                      className="text-[16px] leading-[1.75] text-[#223c45] dark:text-[#cbe0e4]"
                    >
                      {renderRichText(p, onNavigate)}
                    </p>
                  ))}
                  {sec.faqs && (
                    <div className="space-y-5 pt-1">
                      {sec.faqs.map((faq) => (
                        <div key={faq.question} className="space-y-1.5">
                          <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#0c222b] dark:text-[#f4fbfc]">
                            {faq.question}
                          </h3>
                          <p className="text-[16px] leading-[1.75] text-[#223c45] dark:text-[#cbe0e4]">
                            {renderRichText(faq.answer, onNavigate)}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                  {sec.disclaimer && (
                    <p className="pt-2 text-sm italic text-[#4a656e] dark:text-[#8faab3]">
                      {sec.disclaimer}
                    </p>
                  )}
                  {sec.tip && (
                    <p className="text-sm leading-relaxed text-[#2c4a54] dark:text-[#d1e5e8] bg-[#f59e0b]/12 border border-[#f59e0b]/30 rounded-xl p-4">
                      <strong className="text-[#b45309] dark:text-[#fbbf24]">Note: </strong>
                      {renderRichText(sec.tip, onNavigate)}
                    </p>
                  )}

                  {idx === 0 && <AdSlot variant="in-article" slotId={`article-${post.slug}-mid`} />}
                </section>
              </ScrollReveal>
            ))}
          </div>

          <ScrollReveal>
            <section
              id="author-bio"
              aria-label="About the author"
              className="mt-10 glass-panel rounded-2xl p-6 flex flex-col sm:flex-row gap-5 items-start"
            >
              <div
                aria-hidden="true"
                className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${author.accentClass} text-white font-serif text-xl font-bold flex items-center justify-center shrink-0 shadow-md`}
              >
                {author.initials}
              </div>
              <div className="space-y-2 min-w-0">
                <div>
                  <p className="text-xs font-medium text-[#0f4c5c] dark:text-[#5eead4]">
                    Written &amp; reviewed by
                  </p>
                  <h3 className="font-serif text-xl font-semibold text-[#0c222b] dark:text-[#f4fbfc]">
                    {author.name}
                  </h3>
                  <p className="text-xs text-[#4a656e] dark:text-[#8faab3]">{author.role}</p>
                </div>
                <p className="text-sm leading-relaxed text-[#2c4a54] dark:text-[#cbe0e4]">
                  {author.bio}
                </p>
                <p className="text-xs text-[#4a656e] dark:text-[#84a2ab]">
                  Primary sources: {author.sources}.{' '}
                  <a
                    href="/about"
                    onClick={(e) => handleSpaClick(e, '/about', onNavigate)}
                    className="font-semibold text-[#0f4c5c] dark:text-[#5eead4] hover:underline"
                  >
                    Meet our editorial team →
                  </a>
                </p>
              </div>
            </section>
          </ScrollReveal>

          <ScrollReveal>
            <div className="mt-8 paystub-hero text-[#f4fbfc] rounded-2xl p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-serif text-xl font-semibold">
                  Run your exact 2026 paycheck numbers
                </h3>
                <p className="text-xs sm:text-sm text-[#d8eff2] mt-1">
                  Test salary, hourly, overtime, 401(k), health premiums, and dependents privately.
                </p>
              </div>
              <a
                href={post.relatedSalary ? `/salary/${post.relatedSalary}` : '/'}
                onClick={(e) =>
                  handleSpaClick(
                    e,
                    post.relatedSalary ? `/salary/${post.relatedSalary}` : '/',
                    onNavigate
                  )
                }
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#f4fbfc] text-[#08242e] text-sm font-semibold hover:bg-white whitespace-nowrap shrink-0"
              >
                <Calculator className="w-4 h-4" />
                Open Calculator
              </a>
            </div>
          </ScrollReveal>
        </div>

        <aside className="lg:col-span-4 lg:sticky lg:top-20 space-y-6">
          <AdSlot variant="sidebar" slotId={`article-${post.slug}-sidebar`} />

          <div className="glass-panel rounded-2xl p-5">
            <h3 className="font-serif text-lg font-semibold mb-4 text-[#0c222b] dark:text-[#f4fbfc]">
              Related Guides
            </h3>
            <div className="space-y-4 divide-y divide-[#0f4c5c]/12 dark:divide-white/10">
              {related.map((r, i) => (
                <a
                  key={r.slug}
                  href={`/blog/${r.slug}`}
                  onClick={(e) => handleSpaClick(e, `/blog/${r.slug}`, onNavigate)}
                  className={`block ${i > 0 ? 'pt-4' : ''} group`}
                >
                  <p className="text-[11px] text-[#4a656e] dark:text-[#84a2ab]">
                    {r.category} · {r.readTime}
                  </p>
                  <h4 className="mt-1 text-sm font-semibold leading-snug text-[#0c222b] dark:text-[#eef6f7] group-hover:text-[#0f4c5c] dark:group-hover:text-[#5eead4]">
                    {r.title}
                  </h4>
                </a>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </article>
  );
}

export function BlogView({ slug, onNavigate }: BlogViewProps) {
  const [category, setCategory] = useState<'All' | BlogCategory>('All');
  const [query, setQuery] = useState('');

  const activePost = slug ? BLOG_POSTS.find((p) => p.slug === slug) : undefined;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return BLOG_POSTS.filter((p) => {
      const catMatch = category === 'All' || p.category === category;
      const qMatch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q) ||
        p.keywords.some((k) => k.toLowerCase().includes(q));
      return catMatch && qMatch;
    });
  }, [category, query]);

  if (activePost) {
    return <ArticleView post={activePost} onNavigate={onNavigate} />;
  }

  const [lead, ...rest] = filtered;

  const popularTopics = [
    'california paycheck calculator',
    'hourly',
    'bonus',
    'sdi',
    'overtime',
    'married',
    '401k',
  ];

  return (
    <div className="max-w-6xl mx-auto px-5 pt-8">
      <Breadcrumbs
        items={[{ label: 'Calculator', href: '/' }, { label: 'Blog' }]}
        onNavigate={onNavigate}
      />
      <header className="max-w-3xl mb-8">
        <p className="text-xs font-medium text-[#0f4c5c] dark:text-[#5eead4] mb-2">
          CalPaycheck Blog · {BLOG_POSTS.length} Articles · Updated December 2026
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold tracking-tight text-[#0c222b] dark:text-[#f4fbfc]">
          California Paycheck Blog
        </h1>
        <p className="mt-3 text-base text-[#2c4a54] dark:text-[#a8c3cb] leading-relaxed">
          Plain-English guides to California paycheck calculations, 2026 tax brackets, hourly and
          bonus withholding, SDI updates, daily overtime rules, and W-4 vs. DE 4 forms.
        </p>
      </header>

      <div className="flex flex-col gap-4 mb-8 pb-6 border-b border-[#0f4c5c]/15 dark:border-white/10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-1.5">
            {BLOG_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  category === cat
                    ? 'bg-[#0f4c5c] text-white dark:bg-[#2dd4bf] dark:text-[#041419]'
                    : 'glass-pill-control text-[#2c4a54] dark:text-[#cbe0e4] hover:border-[#2dd4bf]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-[#4a656e] dark:text-[#84a2ab] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search blog articles…"
              aria-label="Search blog articles"
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg glass-input"
            />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#38545e] dark:text-[#9cb6bf]">
          <span className="font-medium">Popular searches:</span>
          {popularTopics.map((topic) => (
            <button
              key={topic}
              type="button"
              onClick={() => {
                setCategory('All');
                setQuery(query.toLowerCase() === topic ? '' : topic);
              }}
              className={`px-2 py-0.5 rounded-sm border transition-colors cursor-pointer ${
                query.toLowerCase() === topic
                  ? 'border-[#10b981] text-[#0f4c5c] dark:text-[#34d399] bg-[#10b981]/10'
                  : 'border-[#0f4c5c]/15 dark:border-white/12 hover:border-[#38bdf8]'
              }`}
            >
              {topic}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16 glass-panel rounded-2xl">
          <p className="font-serif text-xl text-[#0c222b] dark:text-[#f4fbfc]">
            No guides match your filter
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory('All');
              setQuery('');
            }}
            className="mt-4 px-4 py-2 text-xs font-semibold rounded-md bg-[#0f4c5c] text-white dark:bg-[#2dd4bf] dark:text-[#041419] cursor-pointer"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {lead && (
            <a
              href={`/blog/${lead.slug}`}
              onClick={(e) => handleSpaClick(e, `/blog/${lead.slug}`, onNavigate)}
              className="block glass-panel glass-panel-hover rounded-2xl p-7 sm:p-9"
            >
              <p className="text-xs text-[#38545e] dark:text-[#9cb6bf]">
                {lead.category} · Updated {lead.updated} · {lead.readTime}
              </p>
              <h2 className="mt-3 font-serif text-3xl sm:text-4xl font-semibold leading-tight text-[#0c222b] dark:text-[#f4fbfc] max-w-3xl">
                {lead.title}
              </h2>
              <p className="mt-3 text-base text-[#2c4a54] dark:text-[#a8c3cb] leading-relaxed max-w-2xl">
                {lead.excerpt}
              </p>
              <div className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0f4c5c] dark:text-[#5eead4]">
                Read full guide
                <ArrowUpRight className="w-4 h-4" />
              </div>
            </a>
          )}

          <AdSlot variant="leaderboard" slotId="blog-index-mid" />

          <ScrollReveal>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {rest.map((post, idx) => (
                <a
                  key={post.slug}
                  href={`/blog/${post.slug}`}
                  onClick={(e) => handleSpaClick(e, `/blog/${post.slug}`, onNavigate)}
                  className="glass-panel glass-panel-hover rounded-2xl p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs text-[#4a656e] dark:text-[#84a2ab]">
                      <span>{post.category} · {post.readTime}</span>
                      <span className="font-mono text-[#0f4c5c] dark:text-[#34d399]">
                        {String(idx + 2).padStart(2, '0')}
                      </span>
                    </div>
                    <h3 className="mt-2.5 font-serif text-xl font-semibold leading-snug text-[#0c222b] dark:text-[#f4fbfc]">
                      {post.title}
                    </h3>
                    <p className="mt-2.5 text-sm text-[#38545e] dark:text-[#9cb6bf] leading-relaxed">
                      {post.excerpt}
                    </p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-[#0f4c5c]/12 dark:border-white/10 flex items-center justify-between text-xs font-semibold text-[#0f4c5c] dark:text-[#5eead4]">
                    <span>{post.author}</span>
                    <span>Read post →</span>
                  </div>
                </a>
              ))}
            </div>
          </ScrollReveal>
        </div>
      )}
    </div>
  );
}
