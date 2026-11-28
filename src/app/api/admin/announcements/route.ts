import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import * as schema from "@/db/schema";
import { requireAdminApi } from "@/lib/auth";
import { revalidateAllSitePages } from "@/lib/revalidate";

export const runtime = "nodejs";

const announcementSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(1, "Title is required").max(160),
  body: z.string().trim().min(1, "Body is required").max(400),
  link: z.string().trim().max(300).optional().nullable(),
  date: z.string().trim().max(40).optional().nullable(),
  active: z.boolean().default(true),
  sortOrder: z.number().int().optional(),
});

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const body = await request.json().catch(() => null);
  const parsed = announcementSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid announcement." },
      { status: 400 }
    );
  }

  const db = await getDb();
  const existing = await db.select().from(schema.announcements);
  const id = parsed.data.id || crypto.randomUUID();

  await db.insert(schema.announcements).values({
    id,
    title: parsed.data.title,
    body: parsed.data.body,
    link: parsed.data.link || null,
    date: parsed.data.date || null,
    active: parsed.data.active,
    sortOrder: parsed.data.sortOrder ?? existing.length,
    updatedAt: Date.now(),
  });

  revalidateAllSitePages();
  return NextResponse.json({ id }, { status: 201 });
}

export async function PUT(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const body = await request.json().catch(() => null);
  const parsed = announcementSchema.extend({ id: z.string().min(1) }).safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid announcement." },
      { status: 400 }
    );
  }

  const db = await getDb();
  await db
    .update(schema.announcements)
    .set({
      title: parsed.data.title,
      body: parsed.data.body,
      link: parsed.data.link || null,
      date: parsed.data.date || null,
      active: parsed.data.active,
      updatedAt: Date.now(),
    })
    .where(eq(schema.announcements.id, parsed.data.id));

  revalidateAllSitePages();
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const url = new URL(request.url);
  const id = url.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing announcement id." }, { status: 400 });
  }

  const db = await getDb();
  await db.delete(schema.announcements).where(eq(schema.announcements.id, id));
  revalidateAllSitePages();
  return NextResponse.json({ ok: true });
}
