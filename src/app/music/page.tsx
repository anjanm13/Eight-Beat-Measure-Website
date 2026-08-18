import Image from "next/image";
import { AlbumCard } from "@/components/music/AlbumCard";
import { SoundWave } from "@/components/ui/SoundWave";
import { albums } from "@/data/music";

export const metadata = {
  title: "Music · Eight Beat Measure",
};

export default function MusicPage() {
  const totalTracks = albums.reduce((n, a) => n + a.tracks.length, 0);

  return (
    <div>
      {/* Page header with concert photo backdrop */}
      <div className="relative border-b border-border-color overflow-hidden film-grain min-h-[60vh] flex items-start">
        <div className="absolute inset-0">
          <Image
            src="/photos/meltdown-2023-concert.jpg"
            alt="Eight Beat Measure in concert"
            fill
            className="object-cover object-center"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/60 to-background/15" />
          <div className="absolute inset-0 bg-gradient-to-t from-background/70 to-transparent" />
        </div>

        <div className="relative w-full max-w-6xl mx-auto pt-36 pb-24 px-4 sm:px-6">
          <h1
            className="text-5xl sm:text-7xl font-black text-text-primary leading-[0.95]"
            style={{ letterSpacing: "-0.03em" }}
          >
            The <span className="font-display italic text-accent">Catalog</span>
          </h1>
          <p className="mt-6 text-text-secondary max-w-xl leading-relaxed">
            Every release captures a distinct era of the group we're proud of.
          </p>

          {/* Stat strip */}
          <div className="mt-10 flex flex-wrap gap-x-10 gap-y-4">
            <div>
              <p className="text-3xl font-black text-text-primary tabular-nums">{albums.length}</p>
              <p className="text-text-secondary text-xs uppercase tracking-widest">Releases</p>
            </div>
            <div>
              <p className="text-3xl font-black text-text-primary tabular-nums">{totalTracks}</p>
              <p className="text-text-secondary text-xs uppercase tracking-widest">Tracks</p>
            </div>
            <div>
              <p className="text-3xl font-black text-text-primary tabular-nums">4</p>
              <p className="text-text-secondary text-xs uppercase tracking-widest">Decades</p>
            </div>
          </div>
        </div>
      </div>

      {/* Albums */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {albums.map((album, i) => (
          <AlbumCard key={album.id} album={album} reversed={i % 2 !== 0} />
        ))}
      </div>
    </div>
  );
}
