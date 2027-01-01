import React from 'react';
import { ChevronRight } from 'lucide-react';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  onNavigate: (path: string) => void;
  className?: string;
}

export function handleSpaClick(
  e: React.MouseEvent<HTMLAnchorElement>,
  href: string,
  onNavigate: (path: string) => void
) {
  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
    e.preventDefault();
    onNavigate(href);
  }
}

export function Breadcrumbs({ items, onNavigate, className = '' }: BreadcrumbsProps) {
  return (
    <nav aria-label="Breadcrumb" className={`mb-5 ${className}`}>
      <ol className="flex flex-wrap items-center gap-1.5 text-xs text-[#5B6489] dark:text-[#A5B4D4]">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li key={`${item.label}-${idx}`} className="inline-flex items-center gap-1.5 min-w-0">
              {idx > 0 && (
                <ChevronRight className="w-3.5 h-3.5 shrink-0 opacity-60" aria-hidden="true" />
              )}
              {item.href && !isLast ? (
                <a
                  href={item.href}
                  onClick={(e) => handleSpaClick(e, item.href!, onNavigate)}
                  className="hover:text-[#4338CA] dark:hover:text-[#C4B5FD] hover:underline whitespace-nowrap transition-colors"
                >
                  {item.label}
                </a>
              ) : (
                <span
                  aria-current={isLast ? 'page' : undefined}
                  className="font-medium text-[#0F1435] dark:text-[#F8FAFC] truncate max-w-[240px] sm:max-w-md"
                >
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
