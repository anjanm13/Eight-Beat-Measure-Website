import { QrGenerator } from "@/components/qr/QrGenerator";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "QR Generator · Eight Beat Measure",
};

export default function QRPage() {
  return (
    <div className="min-h-screen pt-28 sm:pt-32 pb-20 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto">
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-accent mb-3">
          Flyers &amp; Signage
        </p>
        <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-text-primary leading-tight mb-3">
          QR{" "}
          <span className="font-display italic font-normal text-accent">
            Generator
          </span>
        </h1>
        <p className="text-text-secondary text-sm sm:text-base mb-10 max-w-xl">
          Generate high-resolution QR codes for concert flyers, audition posters, programs, and album signage.
        </p>
        <QrGenerator />
      </div>
    </div>
  );
}
