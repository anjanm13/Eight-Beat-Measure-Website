import { asc, eq } from "drizzle-orm";
import { getDb, hasDatabaseUrl } from "@/db";
import * as schema from "@/db/schema";
import { DEFAULT_SITE_SETTINGS, DEFAULT_SOCIALS } from "@/db/seed-data";
import type {
  Album,
  AlumniEntry,
  AlumniFootnote,
  Announcement,
  FeaturedVideo,
  Member,
  MusicSection,
  SiteSettings,
  SocialLinkItem,
  SocialPlatform,
} from "@/types";

function parseJsonArray<T>(raw: string | null | undefined): T[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function isBuildPhase(): boolean {
  return process.env.NEXT_PHASE === "phase-production-build";
}

export async function getSiteSettings(): Promise<SiteSettings> {
  if (!hasDatabaseUrl() || isBuildPhase()) {
    return DEFAULT_SITE_SETTINGS;
  }
  const db = await getDb();
  const [row] = await db
    .select()
    .from(schema.siteSettings)
    .where(eq(schema.siteSettings.id, 1))
    .limit(1);

  if (!row) {
    return DEFAULT_SITE_SETTINGS;
  }

  return {
    heroImageUrl: row.heroImageUrl,
    heroImagePosition: row.heroImagePosition,
    legacyImageUrl: row.legacyImageUrl,
    legacyImagePosition: row.legacyImagePosition,
    musicHeaderImageUrl: row.musicHeaderImageUrl,
    musicHeaderImagePosition: row.musicHeaderImagePosition,
    membersHeaderImageUrl: row.membersHeaderImageUrl,
    membersHeaderImagePosition: row.membersHeaderImagePosition,
    alumniHeaderImageUrl: row.alumniHeaderImageUrl,
    alumniHeaderImagePosition: row.alumniHeaderImagePosition,
    donationEnabled: row.donationEnabled,
    donationLabel: row.donationLabel,
    donationDescription: row.donationDescription,
    donationUrl: row.donationUrl,
    alumniBannerEnabled: row.alumniBannerEnabled,
    alumniBannerSemester: row.alumniBannerSemester,
    alumniBannerTitle: row.alumniBannerTitle,
    alumniBannerBody: row.alumniBannerBody,
    alumniBannerImageUrl: row.alumniBannerImageUrl,
  };
}

export async function getSocialLinks(): Promise<SocialLinkItem[]> {
  if (!hasDatabaseUrl() || isBuildPhase()) {
    return DEFAULT_SOCIALS;
  }
  const db = await getDb();
  const rows = await db
    .select()
    .from(schema.socialLinks)
    .orderBy(asc(schema.socialLinks.sortOrder));

  return rows.map((r) => ({
    id: r.id,
    platform: r.platform as SocialPlatform,
    label: r.label,
    handle: r.handle,
    href: r.href,
    showInFooter: r.showInFooter,
    sortOrder: r.sortOrder,
  }));
}

export async function getAnnouncements(onlyActive = false): Promise<Announcement[]> {
  const db = await getDb();
  const rows = onlyActive
    ? await db
        .select()
        .from(schema.announcements)
        .where(eq(schema.announcements.active, true))
        .orderBy(asc(schema.announcements.sortOrder))
    : await db
        .select()
        .from(schema.announcements)
        .orderBy(asc(schema.announcements.sortOrder));

  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    body: r.body,
    date: r.date ?? undefined,
    link: r.link ?? undefined,
    active: r.active,
    sortOrder: r.sortOrder,
  }));
}

export async function getMusicSectionsWithReleases(
  onlyVisible = false
): Promise<MusicSection[]> {
  const db = await getDb();
  const sectionRows = onlyVisible
    ? await db
        .select()
        .from(schema.musicSections)
        .where(eq(schema.musicSections.visible, true))
        .orderBy(asc(schema.musicSections.sortOrder))
    : await db
        .select()
        .from(schema.musicSections)
        .orderBy(asc(schema.musicSections.sortOrder));

  const releaseRows = await db
    .select()
    .from(schema.releases)
    .orderBy(asc(schema.releases.sortOrder));

  const releasesBySection = new Map<string, Album[]>();
  for (const r of releaseRows) {
    const album: Album = {
      id: r.id,
      sectionId: r.sectionId,
      title: r.title,
      year: r.year ?? undefined,
      description: r.description,
      coverImageUrl: r.coverImageUrl,
      appleMusicUrl: r.appleMusicUrl ?? undefined,
      spotifyUrl: r.spotifyUrl ?? undefined,
      youtubeUrl: r.youtubeUrl ?? undefined,
      tracks: parseJsonArray<string>(r.tracksJson),
      sortOrder: r.sortOrder,
    };
    const list = releasesBySection.get(r.sectionId) ?? [];
    list.push(album);
    releasesBySection.set(r.sectionId, list);
  }

  return sectionRows.map((s) => ({
    id: s.id,
    title: s.title,
    subtitle: s.subtitle ?? undefined,
    visible: s.visible,
    sortOrder: s.sortOrder,
    releases: releasesBySection.get(s.id) ?? [],
  }));
}

export async function getAllVisibleReleases(): Promise<Album[]> {
  const sections = await getMusicSectionsWithReleases(true);
  return sections.flatMap((s) => s.releases);
}

export async function getFeaturedVideos(): Promise<FeaturedVideo[]> {
  const db = await getDb();
  const rows = await db
    .select()
    .from(schema.featuredVideos)
    .orderBy(asc(schema.featuredVideos.sortOrder));

  return rows.map((r) => ({
    id: r.id,
    youtubeVideoId: r.youtubeVideoId,
    title: r.title,
    subtitle: r.subtitle ?? undefined,
    sortOrder: r.sortOrder,
  }));
}

export async function getMembers(): Promise<Member[]> {
  const db = await getDb();
  const rows = await db
    .select()
    .from(schema.members)
    .orderBy(asc(schema.members.sortOrder));

  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    voicePart: r.voicePart,
    role: r.role ?? undefined,
    status: r.status || "Active",
    imageUrl: r.imageUrl,
    imagePosition: r.imagePosition || "50% 25%",
    sortOrder: r.sortOrder,
  }));
}

export async function getAlumniWithFootnotes(): Promise<{
  alumni: AlumniEntry[];
  footnotes: AlumniFootnote[];
}> {
  const db = await getDb();
  const [alumniRows, footnoteRows] = await Promise.all([
    db.select().from(schema.alumni),
    db
      .select()
      .from(schema.alumniFootnotes)
      .orderBy(asc(schema.alumniFootnotes.marker)),
  ]);

  return {
    alumni: alumniRows.map((a) => ({
      id: a.id,
      name: a.name,
      voicePart: a.voicePart,
      years: a.years,
      footnotes: parseJsonArray<number>(a.footnotesJson),
    })),
    footnotes: footnoteRows.map((f) => ({
      marker: f.marker,
      label: f.label,
    })),
  };
}
