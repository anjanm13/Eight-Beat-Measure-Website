import { HeroSection } from "@/components/home/HeroSection";
import { AnnouncementBanner } from "@/components/home/AnnouncementBanner";
import { LegacySection } from "@/components/home/LegacySection";
import { FeaturedVideos } from "@/components/home/FeaturedVideos";
import { DiscographyWall } from "@/components/home/DiscographyWall";
import {
  getAllVisibleReleases,
  getAnnouncements,
  getFeaturedVideos,
  getSiteSettings,
  getSocialLinks,
} from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [settings, activeAnnouncements, releases, videos, socials] =
    await Promise.all([
      getSiteSettings(),
      getAnnouncements(true),
      getAllVisibleReleases(),
      getFeaturedVideos(),
      getSocialLinks(),
    ]);
  const youtubeSocial = socials.find((s) => s.platform === "youtube");

  return (
    <>
      <HeroSection
        imageUrl={settings.heroImageUrl}
        imagePosition={settings.heroImagePosition}
      />
      {activeAnnouncements[0] && (
        <AnnouncementBanner announcement={activeAnnouncements[0]} />
      )}
      <LegacySection
        imageUrl={settings.legacyImageUrl}
        imagePosition={settings.legacyImagePosition}
      />
      <DiscographyWall albums={releases} />
      <FeaturedVideos
        videos={videos}
        youtubeChannelUrl={youtubeSocial?.href}
      />
    </>
  );
}
