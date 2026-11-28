import { pgTable, text, integer, boolean, bigint } from "drizzle-orm/pg-core";

export const siteSettings = pgTable("site_settings", {
  id: integer("id").primaryKey(),
  heroImageUrl: text("hero_image_url").notNull(),
  heroImagePosition: text("hero_image_position").notNull().default("50% 50%"),
  legacyImageUrl: text("legacy_image_url").notNull(),
  legacyImagePosition: text("legacy_image_position").notNull().default("50% 50%"),
  musicHeaderImageUrl: text("music_header_image_url").notNull(),
  musicHeaderImagePosition: text("music_header_image_position").notNull().default("50% 50%"),
  membersHeaderImageUrl: text("members_header_image_url").notNull(),
  membersHeaderImagePosition: text("members_header_image_position").notNull().default("50% 30%"),
  alumniHeaderImageUrl: text("alumni_header_image_url").notNull(),
  alumniHeaderImagePosition: text("alumni_header_image_position").notNull().default("50% 10%"),
  donationEnabled: boolean("donation_enabled").notNull().default(false),
  donationLabel: text("donation_label").notNull().default("Support Eight Beat Measure"),
  donationDescription: text("donation_description")
    .notNull()
    .default(
      "Help fund studio recordings, competition travel, and campus concerts at RIT."
    ),
  donationUrl: text("donation_url").notNull().default(""),
  alumniBannerEnabled: boolean("alumni_banner_enabled").notNull().default(false),
  alumniBannerSemester: text("alumni_banner_semester").notNull().default("Fall 2026"),
  alumniBannerTitle: text("alumni_banner_title").notNull().default("Alumni Spotlight"),
  alumniBannerBody: text("alumni_banner_body")
    .notNull()
    .default(
      "Thank you to our alumni network for supporting our recordings, concerts, and competition seasons."
    ),
  alumniBannerImageUrl: text("alumni_banner_image_url").notNull().default(""),
  updatedAt: bigint("updated_at", { mode: "number" }).notNull(),
});

export const socialLinks = pgTable("social_links", {
  id: text("id").primaryKey(),
  platform: text("platform").notNull(),
  label: text("label").notNull(),
  handle: text("handle").notNull(),
  href: text("href").notNull(),
  showInFooter: boolean("show_in_footer").notNull().default(false),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const announcements = pgTable("announcements", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  body: text("body").notNull(),
  date: text("date"),
  link: text("link"),
  active: boolean("active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  updatedAt: bigint("updated_at", { mode: "number" }).notNull(),
});

export const musicSections = pgTable("music_sections", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  subtitle: text("subtitle"),
  visible: boolean("visible").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const releases = pgTable("releases", {
  id: text("id").primaryKey(),
  sectionId: text("section_id")
    .notNull()
    .references(() => musicSections.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  year: integer("year"),
  description: text("description").notNull().default(""),
  coverImageUrl: text("cover_image_url").notNull(),
  appleMusicUrl: text("apple_music_url"),
  spotifyUrl: text("spotify_url"),
  youtubeUrl: text("youtube_url"),
  tracksJson: text("tracks_json").notNull().default("[]"),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const featuredVideos = pgTable("featured_videos", {
  id: text("id").primaryKey(),
  youtubeVideoId: text("youtube_video_id").notNull(),
  title: text("title").notNull(),
  subtitle: text("subtitle"),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const members = pgTable("members", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  voicePart: text("voice_part").notNull(),
  role: text("role"),
  status: text("status").notNull().default("Active"),
  imageUrl: text("image_url").notNull(),
  imagePosition: text("image_position").notNull().default("50% 25%"),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const alumni = pgTable("alumni", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  voicePart: text("voice_part").notNull(),
  years: integer("years").notNull().default(1),
  footnotesJson: text("footnotes_json").notNull().default("[]"),
});

export const alumniFootnotes = pgTable("alumni_footnotes", {
  marker: integer("marker").primaryKey(),
  label: text("label").notNull(),
});
