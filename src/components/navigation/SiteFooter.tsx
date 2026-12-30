import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { WEDDING_CONFIG } from '../../config/wedding';
import { useWedding } from '../../store/WeddingContext';
import type { ChapterSlug } from '../../types/wedding';
import { MonogramSeal } from '../decorative/OdiaOrnaments';
import {
  KalingaTempleCrest,
  PattachitraBorderBand,
} from '../decorative/PattachitraPatterns';
import { triggerSubtleHaptic } from '../../utilities/haptics';

const FOOTER_LINKS: {
  slug: ChapterSlug;
  route: string;
  label: string;
  odia: string;
}[] = [
  { slug: 'welcome', route: '/', label: 'Home', odia: 'ସ୍ୱାଗତମ୍' },
  { slug: 'story', route: '/story', label: 'Our Story', odia: 'ଆମ କାହାଣୀ' },
  { slug: 'events', route: '/events', label: 'Wedding Events', odia: 'ବିବାହ ଉତ୍ସବ' },
  { slug: 'families', route: '/families', label: 'Our Families', odia: 'ଆମ ପରିବାର' },
  { slug: 'family-tree', route: '/family-tree', label: 'Family Tree', odia: 'ବଂଶାବଳୀ' },
  { slug: 'gallery', route: '/gallery', label: 'Gallery', odia: 'ସ୍ମୃତିଚିତ୍ର' },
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
    <footer className="relative z-20 mt-10 w-full bg-gradient-to-b from-[#3A1222] via-[#2B0F1C] to-[#1D0812] text-[#FFF6E7]">
      {/* Pattachitra Geometric Temple Border */}
      <PattachitraBorderBand variant="gold-on-maroon" />

      <div className="mx-auto max-w-5xl px-4 pb-12 pt-10 text-center sm:px-6 sm:pt-12">
        <MonogramSeal size="md" dark />

        <p className="mt-4 font-odia text-sm font-medium text-[#E8C982]">
          ଶୁଭ ବିବାହ · ମଙ୍ଗଳମୟ ଯାତ୍ରା
        </p>

        <h2 className="mt-1 font-script text-4xl text-[#FFF6E7] sm:text-5xl">
          {WEDDING_CONFIG.couple.displayNames}
        </h2>

        <p className="mx-auto mt-2 max-w-xl font-body text-xs italic text-[#E6CEB3] sm:text-sm">
          With the blessings of {WEDDING_CONFIG.couple.groom.parents.join(' & ')},
          and {WEDDING_CONFIG.couple.bride.parents.join(' & ')}.
        </p>

        <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.26em] text-[#D8B46A]">
          {WEDDING_CONFIG.primaryDate.display} · Odisha
        </p>

        <KalingaTempleCrest dark className="my-6" />

        {/* Section Quick Links */}
        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2.5"
        >
          {FOOTER_LINKS.map((link) => (
            <button
              key={link.slug}
              type="button"
              onClick={() => handleJump(link.slug, link.route)}
              className="group inline-flex items-baseline gap-1.5 text-xs font-medium text-[#F5E6CC] transition hover:text-[#E8C982] sm:text-sm"
            >
              <span>{link.label}</span>
              <span className="font-odia text-[10px] text-[#D8B46A]/80 group-hover:text-[#E8C982]">
                {link.odia}
              </span>
            </button>
          ))}
        </nav>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 border-t border-[#D8B46A]/20 pt-6 text-xs text-[#E6CEB3]/80">
          <p>
            Made by{' '}
            <a
              href={WEDDING_CONFIG.brand.studioUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#E8C982] underline decoration-[#D8B46A]/50 underline-offset-4 hover:text-[#FFF6E7]"
            >
              {WEDDING_CONFIG.brand.studioName}
            </a>
          </p>

          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#D8B46A]/35 px-3.5 py-1 text-[11px] text-[#E6CEB3] transition hover:border-[#D8B46A] hover:bg-[#D8B46A]/10 hover:text-[#FFF6E7]"
          >
            <Lock size={11} className="text-[#D8B46A]" />
            Family Admin
          </Link>
        </div>
      </div>
    </footer>
  );
};
