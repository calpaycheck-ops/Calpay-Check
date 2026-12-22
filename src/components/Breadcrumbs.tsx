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
      <ol className="flex flex-wrap items-center gap-1.5 text-xs text-[#4a656e] dark:text-[#8faab3]">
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
                  className="hover:text-[#0f4c5c] dark:hover:text-[#5eead4] hover:underline whitespace-nowrap"
                >
                  {item.label}
                </a>
              ) : (
                <span
                  aria-current={isLast ? 'page' : undefined}
                  className="font-medium text-[#0c222b] dark:text-[#e6f3f5] truncate max-w-[240px] sm:max-w-md"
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
