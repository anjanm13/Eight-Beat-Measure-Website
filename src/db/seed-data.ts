import type { Pool } from "pg";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import { count } from "drizzle-orm";
import * as schema from "./schema";
import { albums as seedAlbums } from "@/data/music";
import { members as seedMembers } from "@/data/members";
import { alumni as seedAlumni, FOOTNOTES as seedFootnotes } from "@/data/alumni";
import { announcements as seedAnnouncements } from "@/data/announcements";
import type { SiteSettings, SocialLinkItem, SocialPlatform } from "@/types";

const CREATE_TABLES_SQL = `
CREATE TABLE IF NOT EXISTS site_settings (
  id INTEGER PRIMARY KEY,
  hero_image_url TEXT NOT NULL,
  hero_image_position TEXT NOT NULL DEFAULT '50% 50%',
  legacy_image_url TEXT NOT NULL,
  legacy_image_position TEXT NOT NULL DEFAULT '50% 50%',
  music_header_image_url TEXT NOT NULL,
  music_header_image_position TEXT NOT NULL DEFAULT '50% 50%',
  members_header_image_url TEXT NOT NULL,
  members_header_image_position TEXT NOT NULL DEFAULT '50% 30%',
  alumni_header_image_url TEXT NOT NULL,
  alumni_header_image_position TEXT NOT NULL DEFAULT '50% 10%',
  donation_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  donation_label TEXT NOT NULL DEFAULT 'Support Eight Beat Measure',
  donation_description TEXT NOT NULL DEFAULT 'Help fund studio recordings, competition travel, and campus concerts at RIT.',
  donation_url TEXT NOT NULL DEFAULT '',
  alumni_banner_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  alumni_banner_semester TEXT NOT NULL DEFAULT 'Fall 2026',
  alumni_banner_title TEXT NOT NULL DEFAULT 'Alumni Spotlight',
  alumni_banner_body TEXT NOT NULL DEFAULT 'Thank you to our alumni network for supporting our recordings, concerts, and competition seasons.',
  alumni_banner_image_url TEXT NOT NULL DEFAULT '',
  updated_at BIGINT NOT NULL
);

CREATE TABLE IF NOT EXISTS social_links (
  id TEXT PRIMARY KEY,
  platform TEXT NOT NULL,
  label TEXT NOT NULL,
  handle TEXT NOT NULL,
  href TEXT NOT NULL,
  show_in_footer BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS announcements (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  date TEXT,
  link TEXT,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  updated_at BIGINT NOT NULL
);

CREATE TABLE IF NOT EXISTS music_sections (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  subtitle TEXT,
  visible BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS releases (
  id TEXT PRIMARY KEY,
  section_id TEXT NOT NULL REFERENCES music_sections(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  year INTEGER,
  description TEXT NOT NULL DEFAULT '',
  cover_image_url TEXT NOT NULL,
  apple_music_url TEXT,
  spotify_url TEXT,
  youtube_url TEXT,
  tracks_json TEXT NOT NULL DEFAULT '[]',
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS featured_videos (
  id TEXT PRIMARY KEY,
  youtube_video_id TEXT NOT NULL,
  title TEXT NOT NULL,
  subtitle TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS members (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  voice_part TEXT NOT NULL,
  role TEXT,
  status TEXT NOT NULL DEFAULT 'Active',
  image_url TEXT NOT NULL,
  image_position TEXT NOT NULL DEFAULT '50% 25%',
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS alumni (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  voice_part TEXT NOT NULL,
  years INTEGER NOT NULL DEFAULT 1,
  footnotes_json TEXT NOT NULL DEFAULT '[]'
);

CREATE TABLE IF NOT EXISTS alumni_footnotes (
  marker INTEGER PRIMARY KEY,
  label TEXT NOT NULL
);
`;

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  heroImageUrl: "/photos/meltdown-2023-concert.jpg",
  heroImagePosition: "50% 50%",
  legacyImageUrl: "/photos/group-bow-hires.png",
  legacyImagePosition: "50% 50%",
  musicHeaderImageUrl: "/photos/meltdown-2023-concert.jpg",
  musicHeaderImagePosition: "50% 50%",
  membersHeaderImageUrl: "/photos/group-circle-blue-tint.jpg",
  membersHeaderImagePosition: "50% 30%",
  alumniHeaderImageUrl: "/photos/alumni-group.jpg",
  alumniHeaderImagePosition: "50% 10%",
  donationEnabled: false,
  donationLabel: "Support Eight Beat Measure",
  donationDescription:
    "Help fund studio recordings, competition travel, and campus concerts at RIT.",
  donationUrl: "",
  alumniBannerEnabled: false,
  alumniBannerSemester: "Fall 2026",
  alumniBannerTitle: "Alumni Appreciation",
  alumniBannerBody:
    "Thank you to our alumni network for supporting our recordings, concerts, and competition seasons — 8B4L.",
  alumniBannerImageUrl: "",
};

export const DEFAULT_SOCIALS: SocialLinkItem[] = [
  {
    id: "instagram",
    platform: "instagram" as SocialPlatform,
    label: "Instagram",
    handle: "@8beatmeasure",
    href: "https://instagram.com/8beatmeasure",
    showInFooter: true,
    sortOrder: 0,
  },
  {
    id: "youtube",
    platform: "youtube" as SocialPlatform,
    label: "YouTube",
    handle: "@8BeatMeasure",
    href: "https://www.youtube.com/@8BeatMeasure",
    showInFooter: true,
    sortOrder: 1,
  },
  {
    id: "facebook",
    platform: "facebook" as SocialPlatform,
    label: "Facebook",
    handle: "8beatmeasure",
    href: "https://www.facebook.com/8beatmeasure",
    showInFooter: true,
    sortOrder: 2,
  },
  {
    id: "spotify",
    platform: "spotify" as SocialPlatform,
    label: "Spotify",
    handle: "Eight Beat Measure",
    href: "https://open.spotify.com/artist/1MdOoUcVwqquzHDNiFHvpF",
    showInFooter: false,
    sortOrder: 3,
  },
  {
    id: "apple-music",
    platform: "apple-music" as SocialPlatform,
    label: "Apple Music",
    handle: "Eight Beat Measure",
    href: "https://music.apple.com/us/artist/eight-beat-measure/577656562",
    showInFooter: false,
    sortOrder: 4,
  },
  {
    id: "email",
    platform: "email" as SocialPlatform,
    label: "Email",
    handle: "business@8beat.org",
    href: "mailto:business@8beat.org",
    showInFooter: false,
    sortOrder: 5,
  },
];

const DEFAULT_VIDEOS = [
  {
    id: "chill-beats-2026",
    youtubeVideoId: "4eV1QJ29Onc",
    title: "Chill Beats 2026",
    subtitle: "Our most recent concert",
    sortOrder: 0,
  },
  {
    id: "icca-2025-quarterfinal",
    youtubeVideoId: "279axpaHUvo",
    title: "ICCA 2025 Central Quarterfinal",
    subtitle: "Competing in the Northeast",
    sortOrder: 1,
  },
];

export async function ensureSchema(pool: Pool) {
  await pool.query(CREATE_TABLES_SQL);
}

export async function seedIfEmpty(db: NodePgDatabase<typeof schema>) {
  const now = Date.now();

  const [existingSettings] = await db
    .select({ total: count() })
    .from(schema.siteSettings);
  if (!existingSettings || existingSettings.total === 0) {
    await db
      .insert(schema.siteSettings)
      .values({
        id: 1,
        ...DEFAULT_SITE_SETTINGS,
        updatedAt: now,
      })
      .onConflictDoNothing();
  }

  const [existingSocials] = await db
    .select({ total: count() })
    .from(schema.socialLinks);
  if (!existingSocials || existingSocials.total === 0) {
    await db.insert(schema.socialLinks).values(DEFAULT_SOCIALS).onConflictDoNothing();
  }

  const [existingAnnouncements] = await db
    .select({ total: count() })
    .from(schema.announcements);
  if (!existingAnnouncements || existingAnnouncements.total === 0) {
    await db
      .insert(schema.announcements)
      .values(
        seedAnnouncements.map((a, idx) => ({
          id: a.id,
          title: a.title,
          body: a.body,
          date: a.date ?? null,
          link: a.link ?? null,
          active: true,
          sortOrder: idx,
          updatedAt: now,
        }))
      )
      .onConflictDoNothing();
  }

  const [existingSections] = await db
    .select({ total: count() })
    .from(schema.musicSections);
  if (!existingSections || existingSections.total === 0) {
    await db
      .insert(schema.musicSections)
      .values([
        {
          id: "studio-albums",
          title: "Studio Albums",
          subtitle: "Full-length records spanning contemporary pop, R&B, and classic rock.",
          visible: true,
          sortOrder: 0,
        },
        {
          id: "singles",
          title: "Singles",
          subtitle: "Standalone releases and featured arrangements.",
          visible: true,
          sortOrder: 1,
        },
      ])
      .onConflictDoNothing();

    const albumsList = seedAlbums.filter((a) => a.tracks.length > 1);
    const singlesList = seedAlbums.filter((a) => a.tracks.length <= 1);

    await db
      .insert(schema.releases)
      .values([
        ...albumsList.map((a, idx) => ({
          id: a.id,
          sectionId: "studio-albums",
          title: a.title,
          year: a.year ?? null,
          description: a.description,
          coverImageUrl: a.coverImageUrl,
          appleMusicUrl: a.appleMusicUrl ?? null,
          spotifyUrl: a.spotifyUrl ?? null,
          youtubeUrl: a.youtubeUrl ?? null,
          tracksJson: JSON.stringify(a.tracks),
          sortOrder: idx,
        })),
        ...singlesList.map((a, idx) => ({
          id: a.id,
          sectionId: "singles",
          title: a.title,
          year: a.year ?? null,
          description: a.description,
          coverImageUrl: a.coverImageUrl,
          appleMusicUrl: a.appleMusicUrl ?? null,
          spotifyUrl: a.spotifyUrl ?? null,
          youtubeUrl: a.youtubeUrl ?? null,
          tracksJson: JSON.stringify(a.tracks),
          sortOrder: idx,
        })),
      ])
      .onConflictDoNothing();
  }

  const [existingVideos] = await db
    .select({ total: count() })
    .from(schema.featuredVideos);
  if (!existingVideos || existingVideos.total === 0) {
    await db.insert(schema.featuredVideos).values(DEFAULT_VIDEOS).onConflictDoNothing();
  }

  const [existingMembers] = await db
    .select({ total: count() })
    .from(schema.members);
  if (!existingMembers || existingMembers.total === 0) {
    await db
      .insert(schema.members)
      .values(
        seedMembers.map((m, idx) => ({
          id: m.id,
          name: m.name,
          voicePart: m.voicePart,
          role: m.role ?? null,
          status: "Active",
          imageUrl: m.imageUrl,
          imagePosition: "50% 25%",
          sortOrder: idx,
        }))
      )
      .onConflictDoNothing();
  }

  const [existingFootnotes] = await db
    .select({ total: count() })
    .from(schema.alumniFootnotes);
  if (!existingFootnotes || existingFootnotes.total === 0) {
    await db
      .insert(schema.alumniFootnotes)
      .values(
        Object.entries(seedFootnotes).map(([marker, label]) => ({
          marker: Number(marker),
          label,
        }))
      )
      .onConflictDoNothing();
  }

  const [existingAlumni] = await db
    .select({ total: count() })
    .from(schema.alumni);
  if (!existingAlumni || existingAlumni.total === 0) {
    await db
      .insert(schema.alumni)
      .values(
        seedAlumni.map((a) => ({
          id: a.id,
          name: a.name,
          voicePart: a.voicePart,
          years: a.years,
          footnotesJson: JSON.stringify(a.footnotes ?? []),
        }))
      )
      .onConflictDoNothing();
  }
}
