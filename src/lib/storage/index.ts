import crypto from "node:crypto";
import fs from "node:fs";
import { pathToFileURL } from "node:url";
import sharp from "sharp";

export interface StoredFile {
  url: string;
  key: string;
  contentType: string;
  size: number;
}

export interface StorageAdapter {
  saveImage(buffer: Buffer, folder: string): Promise<StoredFile>;
  saveImageFromUrl(imageUrl: string, folder: string): Promise<StoredFile>;
  read(relativePath: string): Promise<{ buffer: Buffer; contentType: string } | null>;
  delete(urlOrKey: string): Promise<void>;
}

const ALLOWED_FOLDERS = new Set([
  "site",
  "albums",
  "members",
  "alumni",
  "misc",
]);

const ALLOWED_REMOTE_HOSTS = new Set([
  "i.scdn.co",
  "mosaic.scdn.co",
  "image-cdn-ak.spotifycdn.com",
  "image-cdn-fa.spotifycdn.com",
  "i.ytimg.com",
  "img.youtube.com",
  "is1-ssl.mzstatic.com",
]);

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB
const SAFE_RELATIVE_KEY = /^([a-z0-9-]+)\/([a-zA-Z0-9_-]+\.(?:webp|png|jpe?g|avif|gif))$/;

function stripTrailingSlashes(dir: string): string {
  return dir.replace(/\/+$/, "");
}

function getUploadsBaseDir(): string {
  const customUploads = process.env.UPLOADS_DIR?.trim();
  if (customUploads) {
    return stripTrailingSlashes(customUploads);
  }
  const customData = process.env.DATA_DIR?.trim();
  if (customData) {
    return `${stripTrailingSlashes(customData)}/uploads`;
  }
  return `${stripTrailingSlashes(process.cwd())}/data/uploads`;
}

function sanitizeFolder(folder: string): string {
  const clean = folder.toLowerCase().replace(/[^a-z0-9-]/g, "");
  return ALLOWED_FOLDERS.has(clean) ? clean : "misc";
}

function parseSafeKey(raw: string): { folder: string; filename: string } | null {
  const cleaned = raw.replace(/^\/api\/uploads\//, "").replace(/^\/+/, "");
  const match = cleaned.match(SAFE_RELATIVE_KEY);
  if (!match) return null;
  const [, folder, filename] = match;
  if (!ALLOWED_FOLDERS.has(folder)) return null;
  return { folder, filename };
}

function getMimeFromFilename(filename: string): string {
  const ext = filename.slice(filename.lastIndexOf(".")).toLowerCase();
  switch (ext) {
    case ".webp":
      return "image/webp";
    case ".png":
      return "image/png";
    case ".jpg":
    case ".jpeg":
      return "image/jpeg";
    case ".avif":
      return "image/avif";
    case ".gif":
      return "image/gif";
    default:
      return "application/octet-stream";
  }
}

/**
 * Local filesystem storage adapter (default for self-hosted / homelab).
 * Files are written to `<DATA_DIR>/uploads/<folder>/<id>.webp` and served via `/api/uploads/...`.
 * To migrate to AWS S3 or Cloudflare R2 later, implement StorageAdapter for S3 and switch `getStorage()`.
 */
class LocalStorageAdapter implements StorageAdapter {
  private getUploadsRoot(): string {
    const root = getUploadsBaseDir();
    fs.mkdirSync(pathToFileURL(root), { recursive: true });
    return root;
  }

  async saveImage(buffer: Buffer, folder: string): Promise<StoredFile> {
    if (buffer.byteLength === 0) {
      throw new Error("Uploaded file is empty.");
    }
    if (buffer.byteLength > MAX_UPLOAD_BYTES) {
      throw new Error("Image exceeds the 10 MB size limit.");
    }

    const safeFolder = sanitizeFolder(folder);
    const uploadsRoot = this.getUploadsRoot();
    const targetDir = `${uploadsRoot}/${safeFolder}`;
    fs.mkdirSync(pathToFileURL(targetDir), { recursive: true });

    // Validate & normalize image with sharp (auto-orient, strip EXIF, cap max dimension)
    const processed = await sharp(buffer, { failOn: "error" })
      .rotate()
      .resize({
        width: 2400,
        height: 2400,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 86 })
      .toBuffer();

    const filename = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}.webp`;
    const key = `${safeFolder}/${filename}`;
    const fullPath = `${targetDir}/${filename}`;

    await fs.promises.writeFile(pathToFileURL(fullPath), processed);

    return {
      url: `/api/uploads/${key}`,
      key,
      contentType: "image/webp",
      size: processed.byteLength,
    };
  }

  async saveImageFromUrl(imageUrl: string, folder: string): Promise<StoredFile> {
    let parsed: URL;
    try {
      parsed = new URL(imageUrl);
    } catch {
      throw new Error("Invalid remote image URL.");
    }

    if (parsed.protocol !== "https:" || !ALLOWED_REMOTE_HOSTS.has(parsed.hostname)) {
      throw new Error(`Remote image host "${parsed.hostname}" is not allowlisted.`);
    }

    const response = await fetch(parsed.toString(), {
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      throw new Error(`Failed to download remote image (${response.status}).`);
    }

    const arrayBuffer = await response.arrayBuffer();
    return this.saveImage(Buffer.from(arrayBuffer), folder);
  }

  async read(
    relativePath: string
  ): Promise<{ buffer: Buffer; contentType: string } | null> {
    const parsed = parseSafeKey(relativePath);
    if (!parsed) return null;

    const fullPath = `${this.getUploadsRoot()}/${parsed.folder}/${parsed.filename}`;
    try {
      const fileUrl = pathToFileURL(fullPath);
      const stat = await fs.promises.stat(fileUrl);
      if (!stat.isFile()) return null;
      const buffer = await fs.promises.readFile(fileUrl);
      return {
        buffer,
        contentType: getMimeFromFilename(parsed.filename),
      };
    } catch {
      return null;
    }
  }

  async delete(urlOrKey: string): Promise<void> {
    if (!urlOrKey.startsWith("/api/uploads/")) {
      // Never delete static files in /public or external URLs
      return;
    }
    const parsed = parseSafeKey(urlOrKey);
    if (!parsed) return;

    const fullPath = `${this.getUploadsRoot()}/${parsed.folder}/${parsed.filename}`;
    try {
      await fs.promises.unlink(pathToFileURL(fullPath));
    } catch {
      // Ignore missing files
    }
  }
}

let cachedAdapter: StorageAdapter | null = null;

export function getStorage(): StorageAdapter {
  if (!cachedAdapter) {
    // Future cloud migration hook: check process.env.STORAGE_DRIVER === "s3" here
    cachedAdapter = new LocalStorageAdapter();
  }
  return cachedAdapter;
}
