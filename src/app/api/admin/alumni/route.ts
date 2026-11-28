import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import * as schema from "@/db/schema";
import { requireAdminApi } from "@/lib/auth";
import { revalidateAllSitePages } from "@/lib/revalidate";

export const runtime = "nodejs";

const alumniSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(1, "Name is required").max(120),
  voicePart: z.string().trim().min(1, "Voice part is required").max(80),
  years: z.number().int().min(1).max(20),
  footnotes: z.array(z.number().int().positive()).default([]),
});

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const body = await request.json().catch(() => null);
  const parsed = alumniSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid alumni entry." },
      { status: 400 }
    );
  }

  const db = await getDb();
  const id = crypto.randomUUID();
  await db.insert(schema.alumni).values({
    id,
    name: parsed.data.name,
    voicePart: parsed.data.voicePart,
    years: parsed.data.years,
    footnotesJson: JSON.stringify(parsed.data.footnotes),
  });

  revalidateAllSitePages();
  return NextResponse.json({ id }, { status: 201 });
}

export async function PUT(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const body = await request.json().catch(() => null);
  const parsed = alumniSchema.extend({ id: z.string().min(1) }).safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid alumni entry." },
      { status: 400 }
    );
  }

  const db = await getDb();
  await db
    .update(schema.alumni)
    .set({
      name: parsed.data.name,
      voicePart: parsed.data.voicePart,
      years: parsed.data.years,
      footnotesJson: JSON.stringify(parsed.data.footnotes),
    })
    .where(eq(schema.alumni.id, parsed.data.id));

  revalidateAllSitePages();
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const url = new URL(request.url);
  const id = url.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing alumni id." }, { status: 400 });
  }

  const db = await getDb();
  await db.delete(schema.alumni).where(eq(schema.alumni.id, id));
  revalidateAllSitePages();
  return NextResponse.json({ ok: true });
}
