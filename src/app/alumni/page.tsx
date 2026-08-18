import Image from "next/image";
import { AlumniTable } from "@/components/alumni/AlumniTable";
import { alumni } from "@/data/alumni";

export const metadata = {
  title: "Alumni · Eight Beat Measure",
};

export default function AlumniPage() {
  return (
    <div>
      {/* Page header with real alumni photo backdrop */}
      <div className="relative border-b border-border-color overflow-hidden film-grain min-h-[60vh] flex items-start">
        <div className="absolute inset-0">
          <Image
            src="/photos/alumni-group.jpg"
            alt="Eight Beat Measure alumni gathering"
            fill
            className="object-cover object-[center_10%]"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/60 to-background/10" />
          <div className="absolute inset-0 bg-gradient-to-t from-background/70 to-transparent" />
        </div>

        <div className="relative w-full max-w-6xl mx-auto pt-36 pb-24 px-4 sm:px-6">
          <h1
            className="text-5xl sm:text-7xl font-black text-text-primary leading-[0.95]"
            style={{ letterSpacing: "-0.03em" }}
          >
            Alumni
          </h1>
          <p className="mt-6 text-text-secondary max-w-xs leading-relaxed">
            Eight Beat Measure wouldn&apos;t be where it is today without its alumni — <span className="text-accent font-semibold">8B4L</span>.
          </p>

          {/* Stat strip */}
          <div className="mt-10 flex flex-wrap gap-x-10 gap-y-4">
            <div>
              <p className="text-3xl font-black text-text-primary tabular-nums">{alumni.length}</p>
              <p className="text-text-secondary text-xs uppercase tracking-widest">Alumni</p>
            </div>
            <div>
              <p className="text-3xl font-black text-text-primary tabular-nums">39</p>
              <p className="text-text-secondary text-xs uppercase tracking-widest">Years</p>
            </div>
            <div>
              <p className="text-3xl font-black text-text-primary tabular-nums">4</p>
              <p className="text-text-secondary text-xs uppercase tracking-widest">Voice Parts</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
        <p className="text-text-secondary text-xs uppercase tracking-widest mb-6 font-mono">
          Click any column header to sort · Roster
        </p>
        <AlumniTable alumni={alumni} />
      </div>
    </div>
  );
}
