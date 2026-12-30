export type ChapterSlug =
  | 'welcome'
  | 'story'
  | 'events'
  | 'families'
  | 'family-tree'
  | 'haldi'
  | 'traditions'
  | 'wedding'
  | 'reception'
  | 'gallery';

export type CeremonyId =
  | 'haldi'
  | 'mangala-krutya'
  | 'baranugamana'
  | 'batabarana'
  | 'wedding'
  | 'reception';

export type QualityTier = 'high' | 'balanced' | 'lightweight';

export interface PersonProfile {
  firstName: string;
  nickname: string;
  lineageLabel: string;
  parents: string[];
  residence: string;
}

export interface VenueConfig {
  confirmed: boolean;
  name?: string;
  address?: string;
  mapSearchUrl?: string;
  verifiedCustomerMapUrl?: string;
  verificationStatus: 'verified' | 'unverified-fallback' | 'unconfirmed';
}

export interface CeremonyRecord {
  id: CeremonyId;
  chapterSlug: ChapterSlug;
  title: string;
  odiaTitle: string;
  subtitle: string;
  dateDisplay: string;
  weekday: string;
  timeDisplay: string;
  isoStart: string;
  description: string;
  isAfternoon?: boolean;
  venue: VenueConfig;
}

export interface ChapterDefinition {
  index: number;
  numberLabel: string;
  slug: ChapterSlug;
  route: string;
  title: string;
  odiaTitle: string;
  themeTitle: string;
  ctaToNext?: string;
  nextRoute?: string;
  prevRoute?: string;
}

export interface ContactRecord {
  label: string;
  number: string;
  verifiedAgainstCard: boolean;
  approvedForPublicDisplay: boolean;
  whatsappEnabled: boolean;
}

export interface WeddingConfig {
  brand: {
    studioName: string;
    studioUrl: string;
    themeName: string;
  };
  couple: {
    displayNames: string;
    monogram: string;
    groom: PersonProfile;
    bride: PersonProfile;
  };
  primaryDate: {
    display: string;
    numericDisplay: string;
    isoTarget: string;
    timeZone: string;
  };
  cultural: {
    religion: string;
    identity: string;
    state: string;
    primaryLanguage: string;
    secondaryLanguage: string;
    religiousContentApproved: boolean;
  };
  invocations: {
    odia: string;
    transliteration: string;
    vishnuMangalaMantra: string[];
  };
  invitationMessage: string[];
  hosts: {
    signOff: string;
    names: string;
    familyLine: string;
  };
  acknowledgements: string[];
  unverifiedCustomerMapLink: string;
  ceremonies: CeremonyRecord[];
  chapters: ChapterDefinition[];
  contacts: ContactRecord[];
  features: {
    rsvpEnabled: boolean;
    hapticsEnabled: boolean;
    sfxEnabledByDefault: boolean;
    allowSearchIndexing: boolean;
  };
  social: {
    proposedDomains: string[];
    ogTitle: string;
    ogDescription: string;
    ogImage: string;
    whatsappShareLead: string;
  };
}
