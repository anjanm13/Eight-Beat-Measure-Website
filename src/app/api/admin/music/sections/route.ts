import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import * as schema from "@/db/schema";
import { requireAdminApi } from "@/lib/auth";
import { revalidateAllSitePages } from "@/lib/revalidate";

export const runtime = "nodejs";

const sectionSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(1, "Section title is required").max(100),
  subtitle: z.string().trim().max(300).optional().nullable(),
  visible: z.boolean().default(true),
});

const reorderSchema = z.object({
  orderedIds: z.array(z.string().min(1)),
});

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const body = await request.json().catch(() => null);
  const parsed = sectionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid section." },
      { status: 400 }
    );
  }

  const db = await getDb();
  const existing = await db.select().from(schema.musicSections);
  const slugBase = parsed.data.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const id = `${slugBase || "section"}-${crypto.randomBytes(3).toString("hex")}`;

  await db.insert(schema.musicSections).values({
    id,
    title: parsed.data.title,
    subtitle: parsed.data.subtitle || null,
    visible: parsed.data.visible,
    sortOrder: existing.length,
  });

  revalidateAllSitePages();
  return NextResponse.json({ id }, { status: 201 });
}

export async function PUT(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const body = await request.json().catch(() => null);
  const parsed = sectionSchema.extend({ id: z.string().min(1) }).safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid section." },
      { status: 400 }
    );
  }

  const db = await getDb();
  await db
    .update(schema.musicSections)
    .set({
      title: parsed.data.title,
      subtitle: parsed.data.subtitle || null,
      visible: parsed.data.visible,
    })
    .where(eq(schema.musicSections.id, parsed.data.id));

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
      const id = parsed.data.orderedIds[idx];
      await tx
        .update(schema.musicSections)
        .set({ sortOrder: idx })
        .where(eq(schema.musicSections.id, id));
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
    return NextResponse.json({ error: "Missing section id." }, { status: 400 });
  }

  const db = await getDb();
  await db.delete(schema.musicSections).where(eq(schema.musicSections.id, id));
  revalidateAllSitePages();
  return NextResponse.json({ ok: true });
}
