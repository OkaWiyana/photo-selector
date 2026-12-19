import { NextRequest, NextResponse } from "next/server";
import { getGoogleDriveClient } from "@/lib/services/gdrive-service";

const ALLOWED_SIZES = new Set(["w400", "w600", "w800", "w1200"]);
const VALID_FILE_ID = /^[a-zA-Z0-9_-]{10,120}$/;

function formatThumbnailSize(thumbnailUrl: string, size: string): string {
  if (/=[sw]\d+(?:-[a-z0-9]+)*$/i.test(thumbnailUrl)) {
    return thumbnailUrl.replace(/=[sw]\d+(?:-[a-z0-9]+)*$/i, `=${size}`);
  }
  return `${thumbnailUrl}=${size}`;
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ fileId: string }> }
) {
  const { fileId } = await params;

  if (!fileId || fileId.startsWith("photo-") || !VALID_FILE_ID.test(fileId)) {
    return new NextResponse("Invalid file ID", { status: 400 });
  }

  const requestedSize = request.nextUrl.searchParams.get("sz") || "w600";
  const size = ALLOWED_SIZES.has(requestedSize) ? requestedSize : "w600";
  const fallbackUrl = `https://drive.google.com/thumbnail?id=${encodeURIComponent(fileId)}&sz=${size}`;

  try {
    const drive = getGoogleDriveClient();

    // Redirect directly to Google's CDN thumbnailLink so image bytes never
    // stream through Vercel's Serverless Function (eliminates Fast Origin Transfer spikes).
    const fileRes = await drive.files.get({
      fileId,
      fields: "id, thumbnailLink",
    });

    const rawThumbnailLink = fileRes.data.thumbnailLink;
    const redirectUrl = rawThumbnailLink
      ? formatThumbnailSize(rawThumbnailLink, size)
      : fallbackUrl;

    return NextResponse.redirect(redirectUrl, {
      status: 307,
      headers: {
        "Cache-Control": "public, max-age=1800, s-maxage=1800",
      },
    });
  } catch (err: unknown) {
    console.error(`Error resolving Drive image [${fileId}]:`, err);
    return NextResponse.redirect(fallbackUrl, {
      status: 307,
      headers: {
        "Cache-Control": "public, max-age=300, s-maxage=300",
      },
    });
  }
}
