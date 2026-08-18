export interface Member {
  id: string;
  name: string;
  voicePart: string;
  role?: string;
  imageUrl: string;
}

export interface AlumniEntry {
  id: string;
  name: string;
  voicePart: string;
  years: number;
  highlight?: string;
  /** Footnote markers from 8beat.org/alumni — see FOOTNOTES in @/data/alumni */
  footnotes?: number[];
}

export interface Album {
  id: string;
  title: string;
  year?: number;
  description: string;
  coverImageUrl: string;
  appleMusicUrl?: string;
  spotifyUrl?: string;
  youtubeUrl?: string;
  tracks: string[];
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  date?: string;
  link?: string;
}
