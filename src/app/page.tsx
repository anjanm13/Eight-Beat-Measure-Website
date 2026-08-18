import { HeroSection } from "@/components/home/HeroSection";
import { MarqueeTicker } from "@/components/home/MarqueeTicker";
import { AnnouncementBanner } from "@/components/home/AnnouncementBanner";
import { LegacySection } from "@/components/home/LegacySection";
import { FeaturedVideos } from "@/components/home/FeaturedVideos";
import { DiscographyWall } from "@/components/home/DiscographyWall";
import { InstagramGrid } from "@/components/home/InstagramGrid";
import { announcements } from "@/data/announcements";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <AnnouncementBanner announcement={announcements[0]} />
      <LegacySection />
      <DiscographyWall />
      <FeaturedVideos />
    </>
  );
}
