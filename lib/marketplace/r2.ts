import "server-only";

import { randomUUID } from "node:crypto";
import { DeleteObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

function resolvePublicBaseUrl() {
  const candidates = [
    process.env.R2_PUBLIC_BASE_URL,
    process.env.PUBLIC_DEV_URL,
  ];
  for (const raw of candidates) {
    const value = raw?.trim().replace(/\/$/, "");
    if (!value) continue;
    try {
      const parsed = new URL(value);
      if (parsed.protocol === "https:" && !parsed.hostname.endsWith(".r2.cloudflarestorage.com")) {
        return value;
      }
    } catch {
      // Skip invalid URL candidates.
    }
  }
  return "";
}

function getR2Client() {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID?.trim();
  const accessKeyId = process.env.R2_ACCESS_KEY_ID?.trim();
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY?.trim();
  const bucket = process.env.R2_BUCKET_NAME?.trim();
  const publicBaseUrl = resolvePublicBaseUrl();
  const endpoint =
    process.env.R2_ENDPOINT?.trim().replace(/\/$/, "") ||
    (accountId ? `https://${accountId}.r2.cloudflarestorage.com` : "");

  if (!endpoint || !accessKeyId || !secretAccessKey || !bucket || !publicBaseUrl) {
    throw new Error(
      "Cloudflare R2 is not configured. Ensure CLOUDFLARE_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME and PUBLIC_DEV_URL (or R2_PUBLIC_BASE_URL) are set on the server.",
    );
  }

  return {
    bucket,
    publicBaseUrl,
    client: new S3Client({
      region: "auto",
      endpoint,
      credentials: { accessKeyId, secretAccessKey },
    }),
  };
}

export async function uploadListingPhoto(file: File) {
  if (!file.type.startsWith("image/")) throw new Error("Only image files are allowed.");
  if (file.size > 8 * 1024 * 1024) throw new Error("Each image must be 8 MB or smaller.");

  const { bucket, client, publicBaseUrl } = getR2Client();
  const extension = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
  const key = `listings/${randomUUID()}.${extension}`;
  await client.send(new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    Body: Buffer.from(await file.arrayBuffer()),
    ContentType: file.type,
  }));

  return { url: `${publicBaseUrl}/${key}`, key };
}

export async function deleteListingPhoto(url: string) {
  const publicBaseUrl = resolvePublicBaseUrl();
  if (!publicBaseUrl || !url.startsWith(`${publicBaseUrl}/`)) return;
  const key = url.slice(publicBaseUrl.length + 1);
  if (!key || !key.startsWith("listings/")) return;

  try {
    const { bucket, client } = getR2Client();
    await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
  } catch {
    // Best-effort cleanup so DB deletion still succeeds if object is already missing or token is read-only.
  }
}
