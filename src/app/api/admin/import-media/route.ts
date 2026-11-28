import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth";
import { getStorage } from "@/lib/storage";

export const runtime = "nodejs";

const importSchema = z.object({
  url: z.string().trim().url("Please enter a valid URL."),
  saveCoverLocally: z.boolean().optional().default(true),
});

function extractYouTubeVideoId(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl);
    const host = parsed.hostname.replace(/^www\./, "");
    if (host === "youtu.be") {
      const id = parsed.pathname.split("/").filter(Boolean)[0];
      return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
    }
    if (host === "youtube.com" || host === "m.youtube.com" || host === "music.youtube.com") {
      const v = parsed.searchParams.get("v");
      if (v && /^[A-Za-z0-9_-]{11}$/.test(v)) return v;
      const parts = parsed.pathname.split("/").filter(Boolean);
      if (["embed", "shorts", "live", "v"].includes(parts[0] || "")) {
        const id = parts[1];
        if (id && /^[A-Za-z0-9_-]{11}$/.test(id)) return id;
      }
    }
  } catch {
    return null;
  }
  return null;
}

function extractSpotifyAlbumOrTrack(
  rawUrl: string
): { type: "album" | "track"; id: string; cleanUrl: string } | null {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.hostname !== "open.spotify.com") return null;
    const parts = parsed.pathname.split("/").filter(Boolean);
    // Handle optional locale prefix like /intl-en/album/{id}
    const idx = parts.findIndex((p) => p === "album" || p === "track");
    if (idx === -1 || !parts[idx + 1]) return null;
    const type = parts[idx] as "album" | "track";
    const id = parts[idx + 1];
    if (!/^[A-Za-z0-9]+$/.test(id)) return null;
    return {
      type,
      id,
      cleanUrl: `https://open.spotify.com/${type}/${id}`,
    };
  } catch {
    return null;
  }
}

async function fetchSpotifyWebApiAlbum(albumId: string): Promise<{
  title?: string;
  year?: number;
  tracks?: string[];
  coverUrl?: string;
} | null> {
  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
  if (!clientId || !clientSecret) return null;

  try {
    const authHeader = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
    const tokenRes = await fetch("https://accounts.spotify.com/api/token", {
      method: "POST",
      headers: {
        Authorization: `Basic ${authHeader}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: "grant_type=client_credentials",
      signal: AbortSignal.timeout(8000),
    });
    if (!tokenRes.ok) return null;
    const { access_token } = (await tokenRes.json()) as { access_token?: string };
    if (!access_token) return null;

    const albumRes = await fetch(`https://api.spotify.com/v1/albums/${albumId}`, {
      headers: { Authorization: `Bearer ${access_token}` },
      signal: AbortSignal.timeout(8000),
    });
    if (!albumRes.ok) return null;

    const data = (await albumRes.json()) as {
      name?: string;
      release_date?: string;
      images?: { url: string; width?: number }[];
      tracks?: { items?: { name: string }[] };
    };

    const yearMatch = data.release_date?.match(/^(\d{4})/);
    return {
      title: data.name,
      year: yearMatch ? Number(yearMatch[1]) : undefined,
      tracks: data.tracks?.items?.map((t) => t.name).filter(Boolean) ?? [],
      coverUrl: data.images?.[0]?.url,
    };
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const body = await request.json().catch(() => null);
  const parsed = importSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid URL." },
      { status: 400 }
    );
  }

  const { url, saveCoverLocally } = parsed.data;

  // 1. YouTube URL
  const ytId = extractYouTubeVideoId(url);
  if (ytId) {
    const canonical = `https://www.youtube.com/watch?v=${ytId}`;
    let title = "";
    let authorName = "";
    let thumbnailUrl = `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`;

    try {
      const oembedRes = await fetch(
        `https://www.youtube.com/oembed?url=${encodeURIComponent(canonical)}&format=json`,
        { signal: AbortSignal.timeout(8000) }
      );
      if (oembedRes.ok) {
        const data = (await oembedRes.json()) as {
          title?: string;
          author_name?: string;
          thumbnail_url?: string;
        };
        title = data.title || "";
        authorName = data.author_name || "";
        if (data.thumbnail_url) thumbnailUrl = data.thumbnail_url;
      }
    } catch {
      // Fallback to bare video ID if oEmbed times out
    }

    let localCoverUrl = thumbnailUrl;
    if (saveCoverLocally) {
      try {
        const stored = await getStorage().saveImageFromUrl(thumbnailUrl, "albums");
        localCoverUrl = stored.url;
      } catch {
        // Keep remote thumbnail if download fails
      }
    }

    return NextResponse.json({
      kind: "youtube",
      videoId: ytId,
      title,
      authorName,
      youtubeUrl: canonical,
      coverImageUrl: localCoverUrl,
    });
  }

  // 2. Spotify Album or Track URL
  const spotify = extractSpotifyAlbumOrTrack(url);
  if (spotify) {
    let title = "";
    let coverUrl = "";
    let year: number | undefined;
    let tracks: string[] = [];

    // Try oEmbed first (always works without API keys)
    try {
      const oembedRes = await fetch(
        `https://open.spotify.com/oembed?url=${encodeURIComponent(spotify.cleanUrl)}`,
        { signal: AbortSignal.timeout(8000) }
      );
      if (oembedRes.ok) {
        const data = (await oembedRes.json()) as {
          title?: string;
          thumbnail_url?: string;
        };
        title = data.title || "";
        coverUrl = data.thumbnail_url || "";
      }
    } catch {
      // ignore
    }

    // Enhance with full year + tracklist if optional Spotify API creds are configured
    let usedWebApi = false;
    if (spotify.type === "album") {
      const apiData = await fetchSpotifyWebApiAlbum(spotify.id);
      if (apiData) {
        usedWebApi = true;
        if (apiData.title) title = apiData.title;
        if (apiData.year) year = apiData.year;
        if (apiData.tracks && apiData.tracks.length > 0) tracks = apiData.tracks;
        if (apiData.coverUrl) coverUrl = apiData.coverUrl;
      }
    }

    if (tracks.length === 0 && spotify.type === "track" && title) {
      tracks = [title];
    }

    let finalCoverUrl = coverUrl;
    if (coverUrl && saveCoverLocally) {
      try {
        const stored = await getStorage().saveImageFromUrl(coverUrl, "albums");
        finalCoverUrl = stored.url;
      } catch {
        // Fall back to remote cover URL
      }
    }

    return NextResponse.json({
      kind: "spotify",
      title,
      year,
      tracks,
      coverImageUrl: finalCoverUrl,
      spotifyUrl: spotify.cleanUrl,
      note: usedWebApi
        ? "Imported full metadata and tracklist from Spotify."
        : "Imported title and cover art via Spotify oEmbed. Add tracks & year manually (or configure optional SPOTIFY_CLIENT_ID/SECRET for full tracklists).",
    });
  }

  return NextResponse.json(
    {
      error:
        "Unsupported URL. Paste a Spotify album/track link (open.spotify.com/...) or YouTube link (youtube.com / youtu.be).",
    },
    { status: 400 }
  );
}
