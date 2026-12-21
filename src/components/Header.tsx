import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { STORE_INFO } from '../data/store';

interface HeaderProps {
  onBookEvent: () => void;
}

const NAV_LINKS = [
  { href: '#services', label: 'Services' },
  { href: '#gallery', label: 'Gallery' },
  { href: '#reviews', label: 'Reviews' },
  { href: '#contact', label: 'Contact' },
];

export function Header({ onBookEvent }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleBookClick = () => {
    setMenuOpen(false);
    onBookEvent();
  };

  return (
    <header className="sticky top-0 z-40 bg-canvas/95 backdrop-blur-sm border-b border-hairline">
      <div className="max-w-[1200px] mx-auto px-6 md:px-10 h-18 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          className="font-serif text-[25px] md:text-[27px] font-medium tracking-[0.02em] text-ink whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-xs"
        >
          {STORE_INFO.brandShort}
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-8 text-[14px] text-ink-muted"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="hover:text-ink underline-offset-4 hover:underline decoration-hairline transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-xs"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleBookClick}
            className="hidden md:inline-flex items-center justify-center px-5 py-2.5 bg-accent text-canvas text-[13px] font-medium hover:bg-accent-hover transition-colors duration-200 rounded-xs whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
          >
            Book Event
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 text-ink hover:bg-surface transition-colors rounded-xs cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            {menuOpen ? (
              <X className="w-5 h-5" strokeWidth={1.6} aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" strokeWidth={1.6} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile navigation panel */}
      {menuOpen && (
        <div className="md:hidden border-t border-hairline bg-canvas px-6 py-5">
          <nav aria-label="Mobile" className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="py-3 text-[16px] text-ink border-b border-hairline/60 last:border-b-0"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <button
            type="button"
            onClick={handleBookClick}
            className="mt-5 w-full py-3.5 bg-accent text-canvas text-[14px] font-medium hover:bg-accent-hover transition-colors rounded-xs cursor-pointer"
          >
            Book Event
          </button>
        </div>
      )}
    </header>
  );
}
