import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import * as schema from "@/db/schema";
import { requireAdminApi } from "@/lib/auth";
import { revalidateAllSitePages } from "@/lib/revalidate";

export const runtime = "nodejs";

const footnotesSchema = z.object({
  footnotes: z.array(
    z.object({
      marker: z.number().int().positive(),
      label: z.string().trim().min(1).max(160),
    })
  ),
});

export async function PUT(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const body = await request.json().catch(() => null);
  const parsed = footnotesSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid footnotes." },
      { status: 400 }
    );
  }

  const db = await getDb();
  await db.transaction(async (tx) => {
    await tx.delete(schema.alumniFootnotes);
    if (parsed.data.footnotes.length > 0) {
      await tx.insert(schema.alumniFootnotes).values(parsed.data.footnotes);
    }
  });

  revalidateAllSitePages();
  return NextResponse.json({ ok: true });
}
