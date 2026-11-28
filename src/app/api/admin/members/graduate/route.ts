import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import * as schema from "@/db/schema";
import { requireAdminApi } from "@/lib/auth";
import { revalidateAllSitePages } from "@/lib/revalidate";

export const runtime = "nodejs";

const graduateSchema = z.object({
  memberId: z.string().min(1),
  alumniName: z.string().trim().min(1, "Alumni name is required").max(120),
  voicePart: z.string().trim().min(1).max(60),
  years: z.number().int().min(1).max(15),
  footnotes: z.array(z.number().int().positive()).default([]),
});

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const body = await request.json().catch(() => null);
  const parsed = graduateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid graduation payload." },
      { status: 400 }
    );
  }

  const db = await getDb();
  const alumniId = crypto.randomUUID();

  await db.transaction(async (tx) => {
    await tx.insert(schema.alumni).values({
      id: alumniId,
      name: parsed.data.alumniName,
      voicePart: parsed.data.voicePart,
      years: parsed.data.years,
      footnotesJson: JSON.stringify(parsed.data.footnotes),
    });

    await tx
      .delete(schema.members)
      .where(eq(schema.members.id, parsed.data.memberId));
  });

  revalidateAllSitePages();
  return NextResponse.json({ ok: true, alumniId });
}
