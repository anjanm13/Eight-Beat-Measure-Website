export interface SiteSettings {
  heroImageUrl: string;
  heroImagePosition: string;
  legacyImageUrl: string;
  legacyImagePosition: string;
  musicHeaderImageUrl: string;
  musicHeaderImagePosition: string;
  membersHeaderImageUrl: string;
  membersHeaderImagePosition: string;
  alumniHeaderImageUrl: string;
  alumniHeaderImagePosition: string;
  donationEnabled: boolean;
  donationLabel: string;
  donationDescription: string;
  donationUrl: string;
  alumniBannerEnabled: boolean;
  alumniBannerSemester: string;
  alumniBannerTitle: string;
  alumniBannerBody: string;
  alumniBannerImageUrl: string;
}

export type SocialPlatform =
  | "instagram"
  | "youtube"
  | "facebook"
  | "spotify"
  | "apple-music"
  | "tiktok"
  | "email"
  | "website";

export interface SocialLinkItem {
  id: string;
  platform: SocialPlatform;
  label: string;
  handle: string;
  href: string;
  showInFooter: boolean;
  sortOrder: number;
}

export interface Member {
  id: string;
  name: string;
  voicePart: string;
  role?: string;
  status?: string;
  imageUrl: string;
  imagePosition?: string;
  sortOrder?: number;
}

export interface AlumniEntry {
  id: string;
  name: string;
  voicePart: string;
  years: number;
  /** Footnote markers from 8beat.org/alumni — see alumni_footnotes */
  footnotes?: number[];
}

export interface AlumniFootnote {
  marker: number;
  label: string;
}

export interface MusicSection {
  id: string;
  title: string;
  subtitle?: string;
  visible: boolean;
  sortOrder: number;
  releases: Album[];
}

export interface Album {
  id: string;
  sectionId?: string;
  title: string;
  year?: number;
  description: string;
  coverImageUrl: string;
  appleMusicUrl?: string;
  spotifyUrl?: string;
  youtubeUrl?: string;
  tracks: string[];
  sortOrder?: number;
}

export interface FeaturedVideo {
  id: string;
  youtubeVideoId: string;
  title: string;
  subtitle?: string;
  sortOrder: number;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  date?: string;
  link?: string;
  active?: boolean;
  sortOrder?: number;
}
