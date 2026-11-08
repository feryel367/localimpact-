import { useCases } from "@/container";
import { uuidSchema } from "@/lib/schemas";

const notFound = () => new Response(null, { status: 404 });

/** Served by random id and never changed, so browsers can cache a photo forever. */
export async function GET(_request: Request, { params }: RouteContext<"/photos/[id]">) {
  const id = uuidSchema.safeParse((await params).id);
  if (!id.success) return notFound();

  const photo = await useCases.getPhoto.execute(id.data);
  if (!photo) return notFound();

  return new Response(Uint8Array.from(photo.bytes), {
    headers: {
      "Content-Type": photo.mimeType,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
