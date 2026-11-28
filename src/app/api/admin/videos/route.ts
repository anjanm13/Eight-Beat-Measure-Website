import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import * as schema from "@/db/schema";
import { requireAdminApi } from "@/lib/auth";
import { revalidateAllSitePages } from "@/lib/revalidate";

export const runtime = "nodejs";

const videoSchema = z.object({
  id: z.string().optional(),
  youtubeVideoId: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9_-]{11}$/, "Enter a valid 11-character YouTube video ID."),
  title: z.string().trim().min(1, "Title is required").max(160),
  subtitle: z.string().trim().max(200).optional().nullable(),
});

const reorderSchema = z.object({
  orderedIds: z.array(z.string().min(1)),
});

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const body = await request.json().catch(() => null);
  const parsed = videoSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid video data." },
      { status: 400 }
    );
  }

  const db = await getDb();
  const existing = await db.select().from(schema.featuredVideos);
  const id = crypto.randomUUID();

  await db.insert(schema.featuredVideos).values({
    id,
    youtubeVideoId: parsed.data.youtubeVideoId,
    title: parsed.data.title,
    subtitle: parsed.data.subtitle || null,
    sortOrder: existing.length,
  });

  revalidateAllSitePages();
  return NextResponse.json({ id }, { status: 201 });
}

export async function PUT(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const body = await request.json().catch(() => null);
  const parsed = videoSchema.extend({ id: z.string().min(1) }).safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid video data." },
      { status: 400 }
    );
  }

  const db = await getDb();
  await db
    .update(schema.featuredVideos)
    .set({
      youtubeVideoId: parsed.data.youtubeVideoId,
      title: parsed.data.title,
      subtitle: parsed.data.subtitle || null,
    })
    .where(eq(schema.featuredVideos.id, parsed.data.id));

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
        .update(schema.featuredVideos)
        .set({ sortOrder: idx })
        .where(eq(schema.featuredVideos.id, parsed.data.orderedIds[idx]));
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
    return NextResponse.json({ error: "Missing video id." }, { status: 400 });
  }

  const db = await getDb();
  await db.delete(schema.featuredVideos).where(eq(schema.featuredVideos.id, id));
  revalidateAllSitePages();
  return NextResponse.json({ ok: true });
}
