import { Heart, ArrowUpRight } from "lucide-react";
import { ContactForm } from "@/components/contact/ContactForm";
import { SocialLinks } from "@/components/contact/SocialLinks";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getSiteSettings, getSocialLinks } from "@/lib/content";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Contact · Eight Beat Measure",
};

export default async function ContactPage() {
  const [settings, socials] = await Promise.all([
    getSiteSettings(),
    getSocialLinks(),
  ]);

  return (
    <div>
      {/* Focused typographic header */}
      <section className="pt-28 pb-14 sm:pt-32 sm:pb-16 px-4 sm:px-6 border-b border-border-color">
        <div className="max-w-6xl mx-auto">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-accent mb-3">
            Bookings &amp; Inquiries
          </p>
          <h1 className="text-5xl sm:text-6xl font-semibold tracking-tight text-text-primary leading-[0.98]">
            Let&apos;s{" "}
            <span className="font-display italic font-normal text-accent">
              talk.
            </span>
          </h1>
          <p className="mt-5 text-text-secondary text-base max-w-xl leading-relaxed">
            Book Eight Beat Measure for a concert, campus showcase, or private event—or reach out about auditions and alumni reunions.
          </p>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Primary: Booking form */}
          <div className="lg:col-span-7">
            <SectionHeading
              eyebrow="Performance Request"
              title="Book a performance"
              subtitle="Tell us about your event and our Business Manager will reply within a few business days."
              className="mb-8"
            />
            <ContactForm />
          </div>

          {/* Secondary: Social links + optional Donation card */}
          <div className="lg:col-span-5 space-y-8">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-text-secondary mb-4">
                Direct &amp; Socials
              </p>
              <SocialLinks socials={socials} />
            </div>

            {settings.donationEnabled && settings.donationUrl && (
              <div className="p-6 rounded-md border border-border-strong bg-surface space-y-3.5">
                <div className="inline-flex items-center gap-2 text-accent font-mono text-[11px] uppercase tracking-[0.2em]">
                  <Heart size={13} />
                  <span>Support the Group</span>
                </div>
                <h2 className="text-lg font-semibold text-text-primary">
                  {settings.donationLabel || "Support Eight Beat Measure"}
                </h2>
                {settings.donationDescription && (
                  <p className="text-text-secondary text-sm leading-relaxed">
                    {settings.donationDescription}
                  </p>
                )}
                <div className="pt-1">
                  <a
                    href={settings.donationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-accent hover:bg-accent-hover text-white text-sm font-medium transition-colors"
                  >
                    Donate
                    <ArrowUpRight size={14} />
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
