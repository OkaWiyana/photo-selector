import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdminClient } from "@/lib/supabase/server";
import { MOCK_GALLERY } from "@/lib/data/mock-gallery";
import {
  clearMockSharedSelection,
  getGalleryFromStore,
  getMockSharedSelections,
} from "@/lib/data/gallery-store";

/**
 * GET /api/selections/[galleryId]
 * Returns the current shared selections for a gallery.
 * Uses server-side service role client so locked-down RLS policies stay intact.
 * Only returns non-sensitive fields required for live selection sync.
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ galleryId: string }> }
) {
  const { galleryId } = await params;

  if (!galleryId || typeof galleryId !== "string" || galleryId.length > 100) {
    return NextResponse.json({ error: "Invalid gallery ID" }, { status: 400 });
  }

  try {
    let galleryInfo: { id: string; maxSelections: number } | null = null;
    let selections: {
      photo_id: string;
      photo_name: string;
      selected_at: string;
    }[] = [];

    // 1. Try querying Supabase if available
    const supabase = getSupabaseAdminClient();
    if (supabase) {
      try {
        const { data: dbGallery, error: galleryError } = await supabase
          .from("galleries")
          .select("id, max_selections")
          .eq("id", galleryId)
          .maybeSingle();

        if (dbGallery && !galleryError) {
          galleryInfo = {
            id: dbGallery.id,
            maxSelections: dbGallery.max_selections,
          };

          const { data: dbSelections, error: selectionsError } = await supabase
            .from("shared_selections")
            .select("photo_id, photo_name, selected_at")
            .eq("gallery_id", galleryId)
            .order("selected_at", { ascending: true });

          if (!selectionsError && dbSelections) {
            selections = dbSelections;
          }
        }
      } catch (dbErr) {
        console.warn("[API] Supabase query error, checking fallback store:", dbErr);
      }
    }

    // 2. Fallback to mock / in-memory store for demo galleries or local testing
    if (!galleryInfo) {
      const fallbackGallery =
        galleryId === "demo" || galleryId === "sample"
          ? MOCK_GALLERY
          : getGalleryFromStore(galleryId);

      if (fallbackGallery) {
        galleryInfo = {
          id: fallbackGallery.id,
          maxSelections: fallbackGallery.maxSelections,
        };
        selections = getMockSharedSelections(galleryId);
      }
    }

    if (!galleryInfo) {
      return NextResponse.json({ error: "Gallery not found" }, { status: 404 });
    }

    return NextResponse.json({
      galleryId: galleryInfo.id,
      maxSelections: galleryInfo.maxSelections,
      selections: selections || [],
    });
  } catch (err) {
    console.error("[API] Unexpected error fetching selections:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ galleryId: string }> }
) {
  const { galleryId } = await params;
  if (!galleryId || typeof galleryId !== "string" || galleryId.length > 100) {
    return NextResponse.json({ error: "Invalid gallery ID" }, { status: 400 });
  }

  if (
    galleryId === "demo" ||
    galleryId === "sample" ||
    getGalleryFromStore(galleryId)
  ) {
    clearMockSharedSelection(galleryId);
    return NextResponse.json({ success: true, count: 0 });
  }

  const supabase = getSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database Error" }, { status: 503 });
  }

  const { error } = await supabase
    .from("shared_selections")
    .delete()
    .eq("gallery_id", galleryId);

  if (error) {
    console.error("[API] Error resetting selections:", error.message);
    return NextResponse.json({ error: "Failed to reset selections" }, { status: 500 });
  }

  return NextResponse.json({ success: true, count: 0 });
}
