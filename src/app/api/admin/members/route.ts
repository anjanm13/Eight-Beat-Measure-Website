import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import * as schema from "@/db/schema";
import { requireAdminApi } from "@/lib/auth";
import { revalidateAllSitePages } from "@/lib/revalidate";

export const runtime = "nodejs";

const memberSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(1, "Name is required").max(120),
  voicePart: z.enum(["Tenor I", "Tenor II", "Baritone", "Bass"]),
  role: z.string().trim().max(80).optional().nullable(),
  status: z.string().trim().min(1).max(40).default("Active"),
  imageUrl: z.string().trim().min(1).default("/group-photo.png"),
  imagePosition: z.string().trim().min(1).default("50% 25%"),
});

const reorderSchema = z.object({
  orderedIds: z.array(z.string().min(1)),
});

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const body = await request.json().catch(() => null);
  const parsed = memberSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid member data." },
      { status: 400 }
    );
  }

  const db = await getDb();
  const existing = await db.select().from(schema.members);
  const id = crypto.randomUUID();

  await db.insert(schema.members).values({
    id,
    name: parsed.data.name,
    voicePart: parsed.data.voicePart,
    role: parsed.data.role || null,
    status: parsed.data.status,
    imageUrl: parsed.data.imageUrl,
    imagePosition: parsed.data.imagePosition,
    sortOrder: existing.length,
  });

  revalidateAllSitePages();
  return NextResponse.json({ id }, { status: 201 });
}

export async function PUT(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const body = await request.json().catch(() => null);
  const parsed = memberSchema.extend({ id: z.string().min(1) }).safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid member data." },
      { status: 400 }
    );
  }

  const db = await getDb();
  await db
    .update(schema.members)
    .set({
      name: parsed.data.name,
      voicePart: parsed.data.voicePart,
      role: parsed.data.role || null,
      status: parsed.data.status,
      imageUrl: parsed.data.imageUrl,
      imagePosition: parsed.data.imagePosition,
    })
    .where(eq(schema.members.id, parsed.data.id));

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
        .update(schema.members)
        .set({ sortOrder: idx })
        .where(eq(schema.members.id, parsed.data.orderedIds[idx]));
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
    return NextResponse.json({ error: "Missing member id." }, { status: 400 });
  }

  const db = await getDb();
  await db.delete(schema.members).where(eq(schema.members.id, id));
  revalidateAllSitePages();
  return NextResponse.json({ ok: true });
}
