import { DomainError } from "../errors";

export const MAX_PHOTO_BYTES = 2 * 1024 * 1024;

export type Photo = { id: string; bytes: Uint8Array; mimeType: string };

const SIGNATURES: { mimeType: string; offset: number; bytes: number[] }[] = [
  { mimeType: "image/jpeg", offset: 0, bytes: [0xff, 0xd8, 0xff] },
  { mimeType: "image/png", offset: 0, bytes: [0x89, 0x50, 0x4e, 0x47] },
  { mimeType: "image/webp", offset: 8, bytes: [0x57, 0x45, 0x42, 0x50] },
];

/** Builds a photo from the file's real content: the name and declared type can lie. */
export function createPhoto(bytes: Uint8Array): Photo {
  if (bytes.length > MAX_PHOTO_BYTES) {
    throw new DomainError("INVALID_INPUT", "La photo ne doit pas dépasser 2 Mo.");
  }

  const signature = SIGNATURES.find(({ offset, bytes: expected }) =>
    expected.every((byte, index) => bytes[offset + index] === byte),
  );
  if (!signature) {
    throw new DomainError("INVALID_INPUT", "Seules les photos JPEG, PNG ou WebP sont acceptées.");
  }

  return { id: crypto.randomUUID(), bytes, mimeType: signature.mimeType };
}
