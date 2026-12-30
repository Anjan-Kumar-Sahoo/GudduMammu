import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Menu, RotateCcw, Sparkles, X } from 'lucide-react';
import { WEDDING_CONFIG } from '../../config/wedding';
import { CHAPTER_PALETTES } from '../../config/theme';
import { useWedding } from '../../store/WeddingContext';
import type { ChapterSlug, QualityTier } from '../../types/wedding';
import { triggerSubtleHaptic } from '../../utilities/haptics';

interface NavItem {
  slug: ChapterSlug;
  route: string;
  label: string;
  odiaLabel: string;
}

const NAV_ITEMS: NavItem[] = [
  { slug: 'welcome', route: '/', label: 'Home', odiaLabel: 'ସ୍ୱାଗତମ୍' },
  { slug: 'story', route: '/story', label: 'Our Story', odiaLabel: 'ଆମ କାହାଣୀ' },
  { slug: 'events', route: '/events', label: 'Wedding Events', odiaLabel: 'ବିବାହ ଉତ୍ସବ' },
  { slug: 'families', route: '/families', label: 'Our Families', odiaLabel: 'ଆମ ପରିବାର' },
  { slug: 'family-tree', route: '/family-tree', label: 'Family Tree', odiaLabel: 'ବଂଶାବଳୀ' },
  { slug: 'gallery', route: '/gallery', label: 'Gallery', odiaLabel: 'ସ୍ମୃତିଚିତ୍ର' },
];

export const SiteNavbar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [fxOpen, setFxOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const {
    activeChapter,
    setActiveChapter,
    replayExperience,
    qualityTier,
    setQualityTier,
    playChime,
  } = useWedding();

  const palette = CHAPTER_PALETTES[activeChapter];
  const isDark = Boolean(palette.isDarkHeader);

  const handleNavigate = (item: NavItem) => {
    triggerSubtleHaptic(10);
    playChime('soft');
    setMobileOpen(false);
    setFxOpen(false);
    setActiveChapter(item.slug);
    navigate(item.route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReplay = () => {
    triggerSubtleHaptic(14);
    playChime('celebration');
    setMobileOpen(false);
    setFxOpen(false);
    setActiveChapter('welcome');
    replayExperience();
    navigate('/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header
      className="fixed inset-x-0 top-0 z-40 transition-colors duration-500"
      style={{
        backgroundColor: isDark
          ? 'rgba(43, 15, 28, 0.90)'
          : 'rgba(255, 248, 234, 0.92)',
        backdropFilter: 'blur(14px)',
        WebkitBackdropFilter: 'blur(14px)',
        borderBottom: isDark
          ? '1px solid rgba(216, 180, 106, 0.35)'
          : '1px solid rgba(197, 160, 89, 0.45)',
      }}
    >
      {/* Subtle temple gold top hairline */}
      <div
        aria-hidden="true"
        className="h-[3px] w-full"
        style={{
          background:
            'linear-gradient(90deg, #581C2C 0%, #C5A059 25%, #A82D2D 50%, #C5A059 75%, #581C2C 100%)',
        }}
      />

      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        {/* Brand Crest */}
        <button
          type="button"
          onClick={() => handleNavigate(NAV_ITEMS[0])}
          className="group flex shrink-0 items-center gap-2.5 text-left"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#C5A059] bg-gradient-to-br from-[#581C2C] to-[#3A1222] font-display text-xs font-bold tracking-wider text-[#FFF6E7] shadow-md transition group-hover:scale-105">
            {WEDDING_CONFIG.couple.monogram}
          </span>
          <span className="leading-tight">
            <span
              className="block font-display text-base font-bold tracking-wide sm:text-lg"
              style={{ color: isDark ? '#FFF6E7' : '#581C2C' }}
            >
              {WEDDING_CONFIG.couple.displayNames}
            </span>
            <span
              className="block text-[10px] font-medium uppercase tracking-[0.18em]"
              style={{ color: isDark ? '#D8B46A' : '#96683D' }}
            >
              31 Jan 2027 · <span className="font-odia tracking-normal">ଓଡ଼ିଶା</span>
            </span>
          </span>
        </button>

        {/* Desktop Pill Navigation */}
        <nav
          aria-label="Primary wedding sections"
          className="hidden items-center gap-1 rounded-full border border-[#C5A059]/35 px-1.5 py-1 lg:flex"
          style={{
            backgroundColor: isDark
              ? 'rgba(255, 246, 231, 0.06)'
              : 'rgba(255, 255, 255, 0.65)',
          }}
        >
          {NAV_ITEMS.map((item) => {
            const active =
              item.route === '/'
                ? location.pathname === '/'
                : location.pathname === item.route;
            return (
              <button
                key={item.slug}
                type="button"
                onClick={() => handleNavigate(item)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold tracking-wide transition ${
                  active
                    ? 'bg-[#581C2C] text-[#FFF6E7] shadow-sm ring-1 ring-[#C5A059]/70'
                    : isDark
                      ? 'text-[#F5E6CC] hover:bg-[#C5A059]/15 hover:text-[#FFF6E7]'
                      : 'text-[#3E2924] hover:bg-[#C5A059]/20 hover:text-[#581C2C]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          {/* Desktop Effects Toggle */}
          <div className="relative hidden sm:block">
            <button
              type="button"
              onClick={() => setFxOpen((p) => !p)}
              aria-label="Visual effects quality"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#C5A059]/55 transition hover:bg-[#C5A059]/20"
              style={{ color: isDark ? '#D8B46A' : '#581C2C' }}
            >
              <Sparkles size={15} />
            </button>
            {fxOpen && (
              <div className="absolute right-0 mt-2 w-52 rounded-2xl border border-[#C5A059]/65 bg-[#FFF6E7] p-3 text-[#3E2924] shadow-xl">
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-[#6A4C43]">
                  Visual Effects
                </p>
                <div className="grid grid-cols-3 gap-1">
                  {(['high', 'balanced', 'lightweight'] as QualityTier[]).map(
                    (tier) => (
                      <button
                        key={tier}
                        type="button"
                        onClick={() => {
                          setQualityTier(tier);
                          setFxOpen(false);
                        }}
                        className={`rounded-lg px-2 py-1.5 text-[11px] font-medium capitalize transition ${
                          qualityTier === tier
                            ? 'bg-[#174C43] text-[#FFF6E7]'
                            : 'bg-[#D8B993]/35 text-[#3E2924] hover:bg-[#D8B993]/60'
                        }`}
                      >
                        {tier === 'lightweight' ? 'Light' : tier}
                      </button>
                    )
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Replay Invite CTA (Desktop/Tablet) */}
          <button
            type="button"
            onClick={handleReplay}
            className="hidden items-center gap-1.5 rounded-full border border-[#C5A059] px-3.5 py-1.5 text-xs font-semibold transition sm:inline-flex"
            style={{
              backgroundColor: isDark
                ? 'rgba(216, 180, 106, 0.14)'
                : 'rgba(255, 253, 249, 0.9)',
              color: isDark ? '#FFF6E7' : '#581C2C',
            }}
          >
            <RotateCcw size={13} className="text-[#C5A059]" />
            Replay Invite
          </button>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileOpen((p) => !p)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#C5A059] bg-[#581C2C] text-[#FFF6E7] shadow-md transition hover:bg-[#6D2237] lg:hidden"
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Mobile Slide-Down Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile wedding sections"
          className="border-t border-[#C5A059]/40 bg-[#FFF6E7]/98 px-4 pb-5 pt-3 text-[#3E2924] shadow-2xl backdrop-blur-xl lg:hidden"
        >
          <ul className="grid grid-cols-2 gap-2">
            {NAV_ITEMS.map((item) => {
              const active =
                item.route === '/'
                  ? location.pathname === '/'
                  : location.pathname === item.route;
              return (
                <li key={item.slug}>
                  <button
                    type="button"
                    onClick={() => handleNavigate(item)}
                    className={`flex w-full flex-col items-start rounded-xl border px-3.5 py-2.5 text-left transition ${
                      active
                        ? 'border-[#C5A059] bg-[#581C2C] text-[#FFF6E7] shadow-sm'
                        : 'border-[#C5A059]/35 bg-[#FFFDF9] text-[#3E2924] hover:border-[#C5A059]'
                    }`}
                  >
                    <span className="font-display text-sm font-bold leading-tight">
                      {item.label}
                    </span>
                    <span
                      className={`font-odia text-[11px] ${
                        active ? 'text-[#E8C982]' : 'text-[#96683D]'
                      }`}
                    >
                      {item.odiaLabel}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#C5A059]/30 pt-3">
            <div className="flex items-center gap-1.5">
              {(['high', 'balanced', 'lightweight'] as QualityTier[]).map(
                (tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => setQualityTier(tier)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-medium capitalize transition ${
                      qualityTier === tier
                        ? 'bg-[#174C43] text-[#FFF6E7]'
                        : 'bg-[#D8B993]/35 text-[#3E2924]'
                    }`}
                  >
                    {tier === 'lightweight' ? 'Light' : tier}
                  </button>
                )
              )}
            </div>

            <button
              type="button"
              onClick={handleReplay}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#C5A059] bg-[#FFFDF9] px-3.5 py-1.5 text-xs font-semibold text-[#581C2C]"
            >
              <RotateCcw size={13} className="text-[#C5A059]" />
              Replay Invite
            </button>
          </div>
        </nav>
      )}
    </header>
  );
};
