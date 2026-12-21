import { useEffect } from 'react';
import { X } from 'lucide-react';
import { GalleryPhoto } from '../data/store';
import { ResilientImage } from './ResilientImage';

interface GalleryModalProps {
  photo: GalleryPhoto | null;
  onClose: () => void;
  onBookSimilar: () => void;
}

export function GalleryModal({ photo, onClose, onBookSimilar }: GalleryModalProps) {
  useEffect(() => {
    if (!photo) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [photo, onClose]);

  if (!photo) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={photo.title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/65 backdrop-blur-[2px] p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-canvas border border-hairline overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-hairline">
          <div>
            <p className="text-[12px] text-ink-soft">{photo.categoryLabel}</p>
            <h3 className="font-serif text-[22px] font-medium text-ink leading-tight">
              {photo.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close photo preview"
            className="w-10 h-10 inline-flex items-center justify-center text-ink-muted hover:text-ink hover:bg-surface transition-colors rounded-xs cursor-pointer"
          >
            <X className="w-5 h-5" strokeWidth={1.6} aria-hidden="true" />
          </button>
        </div>

        <div className="bg-surface flex items-center justify-center p-4 sm:p-6">
          <ResilientImage
            src={photo.src}
            alt={photo.alt}
            fallbackLabel={photo.title}
            className="max-h-[60vh] w-auto max-w-full object-contain"
          />
        </div>

        <div className="px-5 py-4 border-t border-hairline flex items-center justify-between gap-4">
          <p className="text-[13px] text-ink-muted truncate">{photo.alt}</p>
          <button
            type="button"
            onClick={() => {
              onClose();
              onBookSimilar();
            }}
            className="px-4 py-2 bg-accent text-canvas text-[13px] font-medium hover:bg-accent-hover transition-colors rounded-xs whitespace-nowrap shrink-0 cursor-pointer"
          >
            Book similar setup
          </button>
        </div>
      </div>
    </div>
  );
}
