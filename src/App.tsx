import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { ArrowRight, Phone, Star } from 'lucide-react';
import { ADMIN_EMAIL, auth, googleProvider } from './firebase';
import {
  EVENT_SERVICES,
  GALLERY_PHOTOS,
  GalleryPhoto,
  REVIEW_SUMMARY,
  SERVICE_TABS,
  ServiceCategory,
  STORE_INFO,
  STORE_PILLARS,
} from './data/store';
import { BookingAdminDrawer } from './components/BookingAdminDrawer';
import { BookingSection } from './components/BookingSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { GalleryModal } from './components/GalleryModal';
import { Header } from './components/Header';
import { ResilientImage } from './components/ResilientImage';
import { ReviewsSection } from './components/ReviewsSection';

export default function App() {
  const [activeCategory, setActiveCategory] = useState<ServiceCategory>('all');
  const [selectedEventType, setSelectedEventType] = useState<string>('Wedding & Reception');
  const [activePhoto, setActivePhoto] = useState<GalleryPhoto | null>(null);
  const [adminDrawerOpen, setAdminDrawerOpen] = useState(false);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [ownerError, setOwnerError] = useState('');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setAuthUser(currentUser);
      if (currentUser && currentUser.emailVerified && currentUser.email === ADMIN_EMAIL) {
        setOwnerError('');
      }
    });
    return unsubscribe;
  }, []);

  const isOwner = Boolean(
    authUser && authUser.emailVerified && authUser.email === ADMIN_EMAIL,
  );

  const filteredServices = useMemo(() => {
    if (activeCategory === 'all') return EVENT_SERVICES;
    return EVENT_SERVICES.filter((service) =>
      service.categories.includes(activeCategory),
    );
  }, [activeCategory]);

  const scrollToBooking = (eventType?: string) => {
    if (eventType) {
      setSelectedEventType(eventType);
    }
    const el = document.getElementById('booking');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleOwnerAccess = async () => {
    setOwnerError('');
    if (isOwner) {
      setAdminDrawerOpen(true);
      return;
    }
    try {
      const result = await signInWithPopup(auth, googleProvider);
      if (result.user.emailVerified && result.user.email === ADMIN_EMAIL) {
        setAdminDrawerOpen(true);
      } else {
        setOwnerError('Only the verified business owner account can view customer bookings.');
      }
    } catch {
      setOwnerError('Sign-in was cancelled or blocked by your browser.');
    }
  };

  return (
    <ErrorBoundary>
      <div id="top" className="min-h-screen bg-canvas text-ink flex flex-col">
        <Header onBookEvent={() => scrollToBooking()} />

        <main className="flex-1">
          {/* Hero Section — Editorial split + crisp 4-photo authentic work collage */}
          <section className="border-b border-hairline">
            <div className="max-w-[1200px] mx-auto px-6 md:px-10 pt-10 pb-14 md:pt-14 md:pb-20">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
                <div className="lg:col-span-6 flex flex-col justify-center">
                  <p className="text-[13px] tracking-[0.02em] text-ink-soft">
                    Sector 48, Faridabad
                    <span className="mx-2" aria-hidden="true">·</span>
                    Haryana 121001
                    <span className="mx-2" aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 text-ink tabular-nums">
                      <Star className="w-3.5 h-3.5 fill-brass text-brass" strokeWidth={1.5} aria-hidden="true" />
                      {REVIEW_SUMMARY.rating} ({REVIEW_SUMMARY.totalRatings})
                    </span>
                  </p>

                  <h1 className="mt-5 font-serif text-[clamp(2.55rem,4.6vw,4.1rem)] leading-[1.05] tracking-[-0.015em] font-medium text-ink max-w-[14ch]">
                    Events designed to be remembered.
                  </h1>

                  <p className="mt-6 text-[16px] leading-[1.68] text-ink-muted max-w-[46ch]">
                    Kalyan Event Business handles wedding canopies, floral entry tunnels, vibrant
                    home facade draping, birthday setups, and end-to-end event coordination in
                    Faridabad.
                  </p>

                  <div className="mt-9 flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={() => scrollToBooking()}
                      className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-accent text-canvas text-[14px] font-medium hover:bg-accent-hover transition-colors duration-200 rounded-xs whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
                    >
                      Book Your Event
                      <ArrowRight className="w-4 h-4" strokeWidth={1.7} aria-hidden="true" />
                    </button>
                    <a
                      href={STORE_INFO.phoneHref}
                      className="inline-flex items-center justify-center gap-2 px-5 py-3.5 text-[14px] font-medium text-ink border border-hairline hover:border-ink transition-colors duration-200 rounded-xs whitespace-nowrap tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
                    >
                      <Phone className="w-4 h-4 text-accent" strokeWidth={1.6} aria-hidden="true" />
                      {STORE_INFO.phoneDisplay}
                    </a>
                  </div>
                </div>

                {/* Right 6 cols: authentic staggered 2x2 photo mosaic sized near native resolution */}
                <div className="lg:col-span-6">
                  <div className="grid grid-cols-2 gap-3 sm:gap-4 max-w-[540px] lg:ml-auto">
                    <div className="space-y-3 sm:space-y-4">
                      <button
                        type="button"
                        onClick={() => setActivePhoto(GALLERY_PHOTOS[0])}
                        className="block w-full aspect-[4/5] bg-surface overflow-hidden cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                      >
                        <ResilientImage
                          src={GALLERY_PHOTOS[0].src}
                          alt={GALLERY_PHOTOS[0].alt}
                          fallbackLabel={GALLERY_PHOTOS[0].title}
                          loading="eager"
                          className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => setActivePhoto(GALLERY_PHOTOS[1])}
                        className="block w-full aspect-[5/4] bg-surface overflow-hidden cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                      >
                        <ResilientImage
                          src={GALLERY_PHOTOS[1].src}
                          alt={GALLERY_PHOTOS[1].alt}
                          fallbackLabel={GALLERY_PHOTOS[1].title}
                          loading="eager"
                          className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                        />
                      </button>
                    </div>

                    <div className="space-y-3 sm:space-y-4 pt-6 sm:pt-8">
                      <button
                        type="button"
                        onClick={() => setActivePhoto(GALLERY_PHOTOS[2])}
                        className="block w-full aspect-square bg-surface overflow-hidden cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                      >
                        <ResilientImage
                          src={GALLERY_PHOTOS[2].src}
                          alt={GALLERY_PHOTOS[2].alt}
                          fallbackLabel={GALLERY_PHOTOS[2].title}
                          loading="eager"
                          className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => setActivePhoto(GALLERY_PHOTOS[3])}
                        className="block w-full aspect-[4/5] bg-surface overflow-hidden cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                      >
                        <ResilientImage
                          src={GALLERY_PHOTOS[3].src}
                          alt={GALLERY_PHOTOS[3].alt}
                          fallbackLabel={GALLERY_PHOTOS[3].title}
                          loading="eager"
                          className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                        />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* 4-column hairline capability strip */}
              <div className="mt-14 pt-10 border-t border-hairline grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
                {STORE_PILLARS.map((pillar) => (
                  <div key={pillar.index}>
                    <p className="text-[12px] text-brass font-medium tabular-nums tracking-[0.04em]">
                      {pillar.index}.
                    </p>
                    <h2 className="mt-2 font-serif text-[22px] font-medium text-ink leading-snug">
                      {pillar.title}
                    </h2>
                    <p className="mt-2 text-[14px] leading-[1.6] text-ink-muted">
                      {pillar.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Services Section */}
          <section id="services" className="scroll-mt-20 py-20 md:py-28">
            <div className="max-w-[1200px] mx-auto px-6 md:px-10">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-hairline">
                <div className="max-w-xl">
                  <p className="text-[13px] text-ink-soft tracking-[0.03em]">
                    Decoration &amp; Planning
                  </p>
                  <h2 className="mt-2 font-serif text-[clamp(2rem,3.4vw,2.75rem)] leading-[1.12] font-medium text-ink">
                    Arrangements for every occasion
                  </h2>
                </div>
              </div>

              {/* Interactive filter tabs */}
              <div
                className="mt-7 flex items-center gap-1 overflow-x-auto pb-2 -mx-1 px-1"
                role="tablist"
                aria-label="Filter event services"
              >
                {SERVICE_TABS.map((tab) => {
                  const isActive = activeCategory === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveCategory(tab.id)}
                      className={`px-4 py-2 text-[13px] font-medium transition-colors duration-150 whitespace-nowrap shrink-0 rounded-xs cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                        isActive
                          ? 'bg-ink text-canvas'
                          : 'text-ink-muted hover:text-ink hover:bg-surface'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* 2-column horizontal editorial service cards (keeps real photos crisp ~210px wide) */}
              <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
                {filteredServices.map((service) => (
                  <article
                    key={service.id}
                    className="group min-w-0 bg-surface border border-hairline flex flex-col sm:flex-row overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setActivePhoto({
                          id: service.id,
                          src: service.image,
                          alt: service.imageAlt,
                          title: service.title,
                          categoryLabel: service.categoryLabel,
                          aspectClass: 'aspect-[4/5]',
                        })
                      }
                      className="sm:w-[190px] sm:basis-[190px] sm:grow-0 sm:shrink-0 relative aspect-[4/3] sm:aspect-auto sm:min-h-[260px] bg-surface-strong overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
                    >
                      <ResilientImage
                        src={service.image}
                        alt={service.imageAlt}
                        fallbackLabel={service.title}
                        className="w-full h-full sm:absolute sm:inset-0 object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                      />
                    </button>

                    <div className="p-6 flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <p className="text-[12px] text-ink-soft">
                          {service.categoryLabel}
                        </p>
                        <h3 className="mt-1.5 font-serif text-[23px] leading-[1.2] font-medium text-ink">
                          {service.title}
                        </h3>
                        <p className="mt-2.5 text-[14px] leading-[1.6] text-ink-muted">
                          {service.shortDescription}
                        </p>
                        <ul className="mt-4 space-y-1.5 text-[13px] text-ink-muted list-disc pl-4 marker:text-brass">
                          {service.highlights.map((item) => (
                            <li key={item} className="leading-[1.5]">
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="mt-5 pt-4 border-t border-hairline flex flex-wrap items-center justify-between gap-3">
                        <span className="text-[12px] text-ink-soft min-w-0">
                          {service.idealFor}
                        </span>
                        <button
                          type="button"
                          onClick={() => scrollToBooking(service.eventType)}
                          className="text-[13px] font-medium text-accent hover:text-accent-hover underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Book this setup
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>

          {/* Gallery Section — Compact 4-column showcase keeping real photos ultra crisp */}
          <section id="gallery" className="scroll-mt-20 pb-20 md:pb-28">
            <div className="max-w-[1200px] mx-auto px-6 md:px-10">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-hairline">
                <div>
                  <p className="text-[13px] text-ink-soft tracking-[0.03em]">
                    Recent Work
                  </p>
                  <h2 className="mt-2 font-serif text-[clamp(2rem,3.4vw,2.75rem)] leading-[1.12] font-medium text-ink">
                    Moments &amp; setups from our team
                  </h2>
                </div>
                <p className="text-[13px] text-ink-soft">
                  Tap any photo to inspect details
                </p>
              </div>

              <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {GALLERY_PHOTOS.map((photo) => (
                  <figure key={photo.id} className="group flex flex-col">
                    <button
                      type="button"
                      onClick={() => setActivePhoto(photo)}
                      className="block w-full aspect-square bg-surface overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 focus-visible:ring-offset-canvas"
                    >
                      <ResilientImage
                        src={photo.src}
                        alt={photo.alt}
                        fallbackLabel={photo.title}
                        className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                      />
                    </button>
                    <figcaption className="mt-3 flex items-baseline justify-between gap-2">
                      <span className="text-[14px] font-medium text-ink truncate">
                        {photo.title}
                      </span>
                      <span className="text-[12px] text-ink-soft whitespace-nowrap shrink-0">
                        {photo.categoryLabel}
                      </span>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </section>

          {/* Reviews Section (Firestore-backed with Kandari Pawan baseline) */}
          <ReviewsSection />

          {/* Booking & Contact Section (Firestore-backed booking form) */}
          <BookingSection selectedEventType={selectedEventType} />
        </main>

        {/* Quiet Footer */}
        <footer className="border-t border-hairline bg-canvas">
          <div className="max-w-[1200px] mx-auto px-6 md:px-10 py-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
            <div>
              <p className="font-serif text-[24px] tracking-[0.04em] text-ink leading-none">
                {STORE_INFO.name}
              </p>
              <p className="mt-3 text-[13px] text-ink-muted leading-relaxed max-w-md">
                {STORE_INFO.fullAddress}
              </p>
              <p className="mt-1.5 text-[13px] text-ink-muted tabular-nums">
                <a href={STORE_INFO.phoneHref} className="hover:text-ink transition-colors">
                  {STORE_INFO.phoneDisplay}
                </a>
                <span className="mx-2 text-ink-soft" aria-hidden="true">·</span>
                <span className="text-ink-soft">
                  {REVIEW_SUMMARY.rating} out of {REVIEW_SUMMARY.outOf} ({REVIEW_SUMMARY.totalRatings} ratings)
                </span>
              </p>
            </div>

            <div className="flex flex-col md:items-end gap-4">
              <nav aria-label="Footer" className="flex flex-wrap gap-6 text-[13px] text-ink-muted">
                <a href="#services" className="hover:text-ink transition-colors whitespace-nowrap">
                  Services
                </a>
                <a href="#gallery" className="hover:text-ink transition-colors whitespace-nowrap">
                  Gallery
                </a>
                <a href="#reviews" className="hover:text-ink transition-colors whitespace-nowrap">
                  Reviews
                </a>
                <a href="#booking" className="hover:text-ink transition-colors whitespace-nowrap">
                  Book Event
                </a>
              </nav>

              <div className="flex flex-wrap items-center gap-4 text-[12px] text-ink-soft">
                <span>&copy; {new Date().getFullYear()} {STORE_INFO.name}, Faridabad</span>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={handleOwnerAccess}
                  className="hover:text-ink underline underline-offset-4 cursor-pointer"
                >
                  {isOwner ? 'Manage bookings' : 'Owner login'}
                </button>
                {isOwner && (
                  <button
                    type="button"
                    onClick={() => void signOut(auth)}
                    className="hover:text-ink cursor-pointer"
                  >
                    Sign out
                  </button>
                )}
              </div>

              {ownerError && (
                <p role="alert" className="text-[12px] text-[#9b2c2c]">
                  {ownerError}
                </p>
              )}
            </div>
          </div>
        </footer>

        <GalleryModal
          photo={activePhoto}
          onClose={() => setActivePhoto(null)}
          onBookSimilar={() => scrollToBooking()}
        />

        <BookingAdminDrawer
          open={adminDrawerOpen}
          onClose={() => setAdminDrawerOpen(false)}
        />
      </div>
    </ErrorBoundary>
  );
}
