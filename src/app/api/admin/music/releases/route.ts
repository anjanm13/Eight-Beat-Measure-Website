import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import * as schema from "@/db/schema";
import { requireAdminApi } from "@/lib/auth";
import { revalidateAllSitePages } from "@/lib/revalidate";

export const runtime = "nodejs";

const releaseSchema = z.object({
  id: z.string().optional(),
  sectionId: z.string().min(1, "Section is required"),
  title: z.string().trim().min(1, "Title is required").max(160),
  year: z.number().int().min(1980).max(2100).optional().nullable(),
  description: z.string().trim().max(1500).default(""),
  coverImageUrl: z.string().trim().min(1, "Cover image is required"),
  appleMusicUrl: z.string().trim().max(500).optional().nullable(),
  spotifyUrl: z.string().trim().max(500).optional().nullable(),
  youtubeUrl: z.string().trim().max(500).optional().nullable(),
  tracks: z.array(z.string().trim().min(1)).default([]),
});

const reorderSchema = z.object({
  sectionId: z.string().min(1),
  orderedIds: z.array(z.string().min(1)),
});

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const body = await request.json().catch(() => null);
  const parsed = releaseSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid release data." },
      { status: 400 }
    );
  }

  const db = await getDb();
  const slugBase = parsed.data.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const id = `${slugBase || "release"}-${crypto.randomBytes(3).toString("hex")}`;

  await db.transaction(async (tx) => {
    const existing = await tx
      .select()
      .from(schema.releases)
      .where(eq(schema.releases.sectionId, parsed.data.sectionId));

    await tx.insert(schema.releases).values({
      id,
      sectionId: parsed.data.sectionId,
      title: parsed.data.title,
      year: parsed.data.year ?? null,
      description: parsed.data.description,
      coverImageUrl: parsed.data.coverImageUrl,
      appleMusicUrl: parsed.data.appleMusicUrl || null,
      spotifyUrl: parsed.data.spotifyUrl || null,
      youtubeUrl: parsed.data.youtubeUrl || null,
      tracksJson: JSON.stringify(parsed.data.tracks),
      sortOrder: 0,
    });

    const sortedExisting = [...existing].sort((a, b) => a.sortOrder - b.sortOrder);
    for (let idx = 0; idx < sortedExisting.length; idx++) {
      await tx
        .update(schema.releases)
        .set({ sortOrder: idx + 1 })
        .where(eq(schema.releases.id, sortedExisting[idx].id));
    }
  });

  revalidateAllSitePages();
  return NextResponse.json({ id }, { status: 201 });
}

export async function PUT(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const body = await request.json().catch(() => null);
  const parsed = releaseSchema.extend({ id: z.string().min(1) }).safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid release data." },
      { status: 400 }
    );
  }

  const db = await getDb();
  await db
    .update(schema.releases)
    .set({
      sectionId: parsed.data.sectionId,
      title: parsed.data.title,
      year: parsed.data.year ?? null,
      description: parsed.data.description,
      coverImageUrl: parsed.data.coverImageUrl,
      appleMusicUrl: parsed.data.appleMusicUrl || null,
      spotifyUrl: parsed.data.spotifyUrl || null,
      youtubeUrl: parsed.data.youtubeUrl || null,
      tracksJson: JSON.stringify(parsed.data.tracks),
    })
    .where(eq(schema.releases.id, parsed.data.id));

  revalidateAllSitePages();
  return NextResponse.json({ ok: true });
}

export async function PATCH(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const body = await request.json().catch(() => null);
  const parsed = reorderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid reorder payload." }, { status: 400 });
  }

  const db = await getDb();
  await db.transaction(async (tx) => {
    for (let idx = 0; idx < parsed.data.orderedIds.length; idx++) {
      await tx
        .update(schema.releases)
        .set({ sectionId: parsed.data.sectionId, sortOrder: idx })
        .where(eq(schema.releases.id, parsed.data.orderedIds[idx]));
    }
  });

  revalidateAllSitePages();
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const url = new URL(request.url);
  const id = url.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing release id." }, { status: 400 });
  }

  const db = await getDb();
  await db.delete(schema.releases).where(eq(schema.releases.id, id));
  revalidateAllSitePages();
  return NextResponse.json({ ok: true });
}
