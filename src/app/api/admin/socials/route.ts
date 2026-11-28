import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import * as schema from "@/db/schema";
import { requireAdminApi } from "@/lib/auth";
import { revalidateAllSitePages } from "@/lib/revalidate";

export const runtime = "nodejs";

const socialSchema = z.object({
  id: z.string().optional(),
  platform: z.enum([
    "instagram",
    "youtube",
    "facebook",
    "spotify",
    "apple-music",
    "tiktok",
    "email",
    "website",
  ]),
  label: z.string().trim().min(1).max(80),
  handle: z.string().trim().min(1).max(120),
  href: z.string().trim().min(1).max(500),
  showInFooter: z.boolean().default(false),
});

const payloadSchema = z.object({
  links: z.array(socialSchema),
});

export async function PUT(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const body = await request.json().catch(() => null);
  const parsed = payloadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid social links." },
      { status: 400 }
    );
  }

  const db = await getDb();
  await db.transaction(async (tx) => {
    await tx.delete(schema.socialLinks);
    if (parsed.data.links.length > 0) {
      await tx.insert(schema.socialLinks).values(
        parsed.data.links.map((item, idx) => ({
          id: item.id?.trim() || crypto.randomUUID(),
          platform: item.platform,
          label: item.label,
          handle: item.handle,
          href: item.href,
          showInFooter: item.showInFooter,
          sortOrder: idx,
        }))
      );
    }
  });

  revalidateAllSitePages();
  return NextResponse.json({ ok: true });
}
