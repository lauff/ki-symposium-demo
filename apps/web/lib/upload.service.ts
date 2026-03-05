import path from "path";
import fs from "fs/promises";
import { v4 as uuidv4 } from "uuid";

const MAX_FILE_SIZE = 4 * 1024 * 1024; // 4MB
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export interface UploadResult {
  url: string;
  filename: string;
}

export interface UploadError {
  error: string;
}

export type UploadResponse = UploadResult | UploadError;

/**
 * Upload a file to local filesystem.
 * Returns the public URL for the uploaded file.
 *
 * This service is abstracted so it can be replaced by S3 later.
 */
export async function uploadFile(file: File): Promise<UploadResponse> {
  if (!ALLOWED_TYPES.includes(file.type)) {
    return { error: `Ungültiger Dateityp. Erlaubt: ${ALLOWED_TYPES.join(", ")}` };
  }

  if (file.size > MAX_FILE_SIZE) {
    return { error: "Datei zu groß. Maximum: 4MB" };
  }

  const uploadDir = path.join(process.cwd(), "public", "uploads");
  await fs.mkdir(uploadDir, { recursive: true });

  const ext = file.name.split(".").pop() ?? "jpg";
  const filename = `${uuidv4()}.${ext}`;
  const filePath = path.join(uploadDir, filename);

  const buffer = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(filePath, buffer);

  return {
    url: `/uploads/${filename}`,
    filename,
  };
}

/**
 * Delete a file from local filesystem.
 */
export async function deleteFile(url: string): Promise<void> {
  if (!url.startsWith("/uploads/")) return;
  const filename = url.replace("/uploads/", "");
  const filePath = path.join(process.cwd(), "public", "uploads", filename);
  try {
    await fs.unlink(filePath);
  } catch {
    // File may not exist, ignore
  }
}
