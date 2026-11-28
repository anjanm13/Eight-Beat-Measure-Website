import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import * as schema from "@/db/schema";
import { requireAdminApi } from "@/lib/auth";
import { revalidateAllSitePages } from "@/lib/revalidate";

export const runtime = "nodejs";

const settingsSchema = z
  .object({
    heroImageUrl: z.string().min(1),
    heroImagePosition: z.string().min(1),
    legacyImageUrl: z.string().min(1),
    legacyImagePosition: z.string().min(1),
    musicHeaderImageUrl: z.string().min(1),
    musicHeaderImagePosition: z.string().min(1),
    membersHeaderImageUrl: z.string().min(1),
    membersHeaderImagePosition: z.string().min(1),
    alumniHeaderImageUrl: z.string().min(1),
    alumniHeaderImagePosition: z.string().min(1),
    donationEnabled: z.boolean(),
    donationLabel: z.string().max(120),
    donationDescription: z.string().max(500),
    donationUrl: z.string().max(500),
    alumniBannerEnabled: z.boolean(),
    alumniBannerSemester: z.string().max(60),
    alumniBannerTitle: z.string().max(120),
    alumniBannerBody: z.string().max(1000),
    alumniBannerImageUrl: z.string().max(500),
  })
  .partial();

export async function PUT(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const body = await request.json().catch(() => null);
  const parsed = settingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid settings payload." },
      { status: 400 }
    );
  }

  const db = await getDb();
  await db
    .update(schema.siteSettings)
    .set({
      ...parsed.data,
      updatedAt: Date.now(),
    })
    .where(eq(schema.siteSettings.id, 1));

  revalidateAllSitePages();
  return NextResponse.json({ ok: true });
}
