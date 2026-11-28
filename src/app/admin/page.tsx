import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import {
  getAlumniWithFootnotes,
  getAnnouncements,
  getFeaturedVideos,
  getMembers,
  getMusicSectionsWithReleases,
  getSiteSettings,
  getSocialLinks,
} from "@/lib/content";
import { AdminDashboard } from "@/components/admin/AdminDashboard";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin Console · Eight Beat Measure",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const [
    settings,
    socials,
    announcements,
    musicSections,
    videos,
    members,
    { alumni, footnotes },
  ] = await Promise.all([
    getSiteSettings(),
    getSocialLinks(),
    getAnnouncements(false),
    getMusicSectionsWithReleases(false),
    getFeaturedVideos(),
    getMembers(),
    getAlumniWithFootnotes(),
  ]);

  return (
    <AdminDashboard
      user={session}
      settings={settings}
      socials={socials}
      announcements={announcements}
      musicSections={musicSections}
      videos={videos}
      members={members}
      alumni={alumni}
      footnotes={footnotes}
    />
  );
}
