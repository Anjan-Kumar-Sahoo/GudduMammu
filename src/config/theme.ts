import type { ChapterSlug } from '../types/wedding';

export interface ChapterPalette {
  bg: string;
  bgSecondary: string;
  accent: string;
  accentSecondary: string;
  text: string;
  textMuted: string;
  cardBg: string;
  cardBorder: string;
  skyTop: string;
  skyBottom: string;
  fogColor: string;
  ambientLight: string;
  keyLight: string;
  isDarkHeader?: boolean;
}

export const GLOBAL_PALETTE = {
  antiqueGold: '#C5A059',
  heritageIvory: '#FFF6E7',
  sandstone: '#D8B993',
  templeVermilion: '#A82D2D',
  peacockGreen: '#174C43',
  deepMaroon: '#581C2C',
  warmBronze: '#96683D',
  darkCocoa: '#3E2924',
} as const;

export const CHAPTER_PALETTES: Record<ChapterSlug, ChapterPalette> = {
  welcome: {
    bg: '#FFF7EA',
    bgSecondary: '#F6E7D1',
    accent: '#C5A059',
    accentSecondary: '#17675F',
    text: '#3E2924',
    textMuted: '#6A4C43',
    cardBg: 'rgba(255, 247, 234, 0.88)',
    cardBorder: 'rgba(197, 160, 89, 0.55)',
    skyTop: '#FCEFD9',
    skyBottom: '#DAB4A0',
    fogColor: '#F5E4CE',
    ambientLight: '#FFF2DC',
    keyLight: '#FFD99E',
  },
  haldi: {
    bg: '#FFF1CE',
    bgSecondary: '#FBE09C',
    accent: '#E7AC24',
    accentSecondary: '#A85B35',
    text: '#3E2924',
    textMuted: '#6B4229',
    cardBg: 'rgba(255, 244, 214, 0.90)',
    cardBorder: 'rgba(231, 172, 36, 0.65)',
    skyTop: '#FFE7A3',
    skyBottom: '#F49B26',
    fogColor: '#FCE0A2',
    ambientLight: '#FFE6A8',
    keyLight: '#FFB94D',
  },
  traditions: {
    bg: '#FFF5E5',
    bgSecondary: '#F3C6A2',
    accent: '#A43C32',
    accentSecondary: '#416A48',
    text: '#3E2924',
    textMuted: '#69443A',
    cardBg: 'rgba(255, 245, 229, 0.90)',
    cardBorder: 'rgba(203, 167, 124, 0.65)',
    skyTop: '#FDE4C8',
    skyBottom: '#F3C6A2',
    fogColor: '#F7D7B9',
    ambientLight: '#FFE8D2',
    keyLight: '#FFC88F',
  },
  wedding: {
    bg: '#3C192B',
    bgSecondary: '#651D32',
    accent: '#D1AF63',
    accentSecondary: '#A72B30',
    text: '#FFF6E7',
    textMuted: '#E6CEB3',
    cardBg: 'rgba(60, 25, 43, 0.86)',
    cardBorder: 'rgba(209, 175, 99, 0.55)',
    skyTop: '#4A1B31',
    skyBottom: '#8C3535',
    fogColor: '#581C2C',
    ambientLight: '#FFD7A3',
    keyLight: '#E4A052',
    isDarkHeader: true,
  },
  reception: {
    bg: '#FFF9EF',
    bgSecondary: '#F1DEB9',
    accent: '#205B4C',
    accentSecondary: '#C99B85',
    text: '#3E2924',
    textMuted: '#5C443D',
    cardBg: 'rgba(255, 249, 239, 0.90)',
    cardBorder: 'rgba(201, 155, 133, 0.55)',
    skyTop: '#FFFDF8',
    skyBottom: '#F1DEB9',
    fogColor: '#F7EAD2',
    ambientLight: '#FFFDF5',
    keyLight: '#FFEBD0',
  },
};
