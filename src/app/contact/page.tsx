import { ContactForm } from "@/components/contact/ContactForm";
import { SocialLinks } from "@/components/contact/SocialLinks";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata = {
  title: "Contact · Eight Beat Measure",
};

export default function ContactPage() {
  return (
    <div>
      {/* Page header */}
      <div className="bg-surface border-b border-border-color flex items-start">
        <div className="w-full max-w-6xl mx-auto pt-36 pb-24 px-4 sm:px-6">
          <h1
            className="text-5xl sm:text-7xl font-black text-text-primary leading-[0.95]"
            style={{ letterSpacing: "-0.03em" }}
          >
            Let&apos;s <span className="font-display italic text-accent">talk</span>
          </h1>
          <p className="mt-6 text-text-secondary max-w-xl leading-relaxed">
            Book us for your event, ask about auditions, or just say hi. We answer every message.
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Left: Socials */}
          <div>
            <SectionHeading
              title="Find Us Online"
              className="mb-8"
            />
            <SocialLinks />
          </div>

          {/* Right: Form */}
          <div>
            <SectionHeading
              title="Book a Performance"
              subtitle="Fill out the form below and we'll get back to you within a few business days."
              className="mb-8"
            />
            <ContactForm />
          </div>
        </div>
      </div>
    </div>
  );
}
