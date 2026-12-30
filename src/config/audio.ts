import type { ChapterSlug } from '../types/wedding';

export interface AudioTrackConfig {
  id: string;
  title: string;
  subtitle: string;
  src: string;
  available: boolean;
  loop: boolean;
  baseVolume: number;
}

export const PRIMARY_SOUNDTRACK: AudioTrackConfig = {
  id: 'sambit-suprabha-theme',
  title: 'Shubha Parinaya — Wedding Theme',
  subtitle: 'Traditional Instrumental Arrangement',
  src: '/audio/audio.mp3',
  available: true,
  loop: true,
  baseVolume: 0.55,
};

export const CHAPTER_MUSICAL_MOODS: Record<
  ChapterSlug | 'opening' | 'closing',
  { atmosphere: string; suggestedInstruments: string }
> = {
  opening: {
    atmosphere: 'Soft traditional flute, tanpura and atmospheric instrumental',
    suggestedInstruments: 'Bansuri, Tanpura',
  },
  welcome: {
    atmosphere: 'Gentle Odissi-inspired instrumental',
    suggestedInstruments: 'Bansuri, Veena, Mardala',
  },
  story: {
    atmosphere: 'Warm melodic flute and veena',
    suggestedInstruments: 'Bansuri, Veena',
  },
  events: {
    atmosphere: 'Festive Odia folk and ceremonial Mahuri',
    suggestedInstruments: 'Mahuri, Mardala, Manjira',
  },
  families: {
    atmosphere: 'Graceful traditional instrumental',
    suggestedInstruments: 'Sitar, Bansuri, Tanpura',
  },
  'family-tree': {
    atmosphere: 'Serene heritage tanpura and flute',
    suggestedInstruments: 'Tanpura, Bansuri',
  },
  haldi: {
    atmosphere: 'Festive Odia folk-inspired percussion',
    suggestedInstruments: 'Mardala, Manjira, Bansuri',
  },
  traditions: {
    atmosphere: 'Celebratory Mahuri and traditional percussion',
    suggestedInstruments: 'Mahuri, Mardala, Manjira',
  },
  wedding: {
    atmosphere: 'Traditional Mahuri, flute and gentle ceremonial music',
    suggestedInstruments: 'Mahuri, Bansuri, Sitar',
  },
  reception: {
    atmosphere: 'Romantic Indian instrumental',
    suggestedInstruments: 'Sitar, Bansuri, Veena',
  },
  gallery: {
    atmosphere: 'Warm nostalgic instrumental reprise',
    suggestedInstruments: 'Bansuri, Sitar, Tanpura',
  },
  closing: {
    atmosphere: 'Soft reprise of the opening melody',
    suggestedInstruments: 'Bansuri, Tanpura',
  },
};
