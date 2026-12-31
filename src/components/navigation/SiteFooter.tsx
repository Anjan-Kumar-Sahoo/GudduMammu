import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { WEDDING_CONFIG } from '../../config/wedding';
import { useWedding } from '../../store/WeddingContext';
import type { ChapterSlug } from '../../types/wedding';
import { MonogramSeal } from '../decorative/OdiaOrnaments';
import { PattachitraBorderBand } from '../decorative/PattachitraPatterns';
import { triggerSubtleHaptic } from '../../utilities/haptics';

const FOOTER_LINKS: {
  slug: ChapterSlug;
  route: string;
  label: string;
}[] = [
  { slug: 'welcome', route: '/', label: 'Home' },
  { slug: 'story', route: '/story', label: 'Our Story' },
  { slug: 'events', route: '/events', label: 'Events' },
  { slug: 'families', route: '/families', label: 'Families' },
  { slug: 'family-tree', route: '/family-tree', label: 'Family Tree' },
  { slug: 'gallery', route: '/gallery', label: 'Gallery' },
];

export const SiteFooter: React.FC = () => {
  const navigate = useNavigate();
  const { setActiveChapter, playChime } = useWedding();

  const handleJump = (slug: ChapterSlug, route: string) => {
    triggerSubtleHaptic(10);
    playChime('soft');
    setActiveChapter(slug);
    navigate(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative z-20 mt-6 w-full bg-gradient-to-b from-[#3A1222] to-[#1D0812] text-[#FFF6E7]">
      <PattachitraBorderBand variant="gold-on-maroon" />

      <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 py-6 text-center sm:px-6 md:flex-row md:justify-between md:text-left">
        {/* Compact Brand + Blessing */}
        <div className="flex items-center gap-3">
          <MonogramSeal size="sm" dark />
          <div className="leading-tight">
            <p className="font-script text-2xl text-[#FFF6E7]">
              {WEDDING_CONFIG.couple.displayNames}
            </p>
            <p className="text-[11px] text-[#E8C982]">
              {WEDDING_CONFIG.primaryDate.display} ·{' '}
              <span className="font-odia">ଶୁଭ ବିବାହ</span>
            </p>
          </div>
        </div>

        {/* Compact Single-Row Links */}
        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5"
        >
          {FOOTER_LINKS.map((link) => (
            <button
              key={link.slug}
              type="button"
              onClick={() => handleJump(link.slug, link.route)}
              className="text-xs font-medium text-[#F5E6CC] transition hover:text-[#E8C982]"
            >
              {link.label}
            </button>
          ))}
        </nav>

        {/* Credit + Admin Link */}
        <div className="flex flex-col items-center gap-1.5 text-[11px] text-[#E6CEB3]/80 md:items-end">
          <a
            href={WEDDING_CONFIG.brand.studioUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#E8C982] underline decoration-[#D8B46A]/45 underline-offset-4 hover:text-[#FFF6E7]"
          >
            Made by {WEDDING_CONFIG.brand.studioName}
          </a>
          <Link
            to="/admin"
            className="inline-flex items-center gap-1 rounded-full border border-[#D8B46A]/35 px-2.5 py-0.5 text-[10px] text-[#E6CEB3] transition hover:border-[#D8B46A] hover:text-[#FFF6E7]"
          >
            <Lock size={10} className="text-[#D8B46A]" />
            Family Admin
          </Link>
        </div>
      </div>
    </footer>
  );
};
