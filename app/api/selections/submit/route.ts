import { NextRequest, NextResponse } from "next/server";
import { saveGallerySelection } from "@/lib/services/gallery-service";
import { getSupabaseAdminClient } from "@/lib/supabase/server";
import { MOCK_GALLERY } from "@/lib/data/mock-gallery";
import { getGalleryFromStore } from "@/lib/data/gallery-store";

interface SubmitRequestBody {
  galleryId: string;
  filenames: string[];
}

/**
 * POST /api/selections/submit
 * Records official client selection submission when "Send Selection" is clicked.
 * Validates the gallery exists and enforces its configured max_selections limit.
 */
export async function POST(request: NextRequest) {
  try {
    const body: SubmitRequestBody = await request.json();
    const { galleryId, filenames } = body;

    if (!galleryId || typeof galleryId !== "string" || galleryId.length > 100) {
      return NextResponse.json({ error: "Invalid gallery ID" }, { status: 400 });
    }

    if (!Array.isArray(filenames) || filenames.length === 0) {
      return NextResponse.json(
        { error: "At least one photo must be selected to submit" },
        { status: 400 }
      );
    }

    // Sanitize and deduplicate filenames
    const cleanFilenames = Array.from(
      new Set(
        filenames
          .filter((fn): fn is string => typeof fn === "string")
          .map((fn) => fn.trim())
          .filter((fn) => fn.length > 0 && fn.length <= 500)
      )
    );

    if (cleanFilenames.length === 0) {
      return NextResponse.json(
        { error: "At least one valid filename is required" },
        { status: 400 }
      );
    }

    // Verify gallery exists and fetch max_selections limit
    let maxSelections: number | null = null;
    const isMock = galleryId === "demo" || galleryId === "sample";
    const fallbackGallery = isMock ? MOCK_GALLERY : getGalleryFromStore(galleryId);

    if (fallbackGallery) {
      maxSelections = fallbackGallery.maxSelections;
    } else {
      const supabase = getSupabaseAdminClient();
      if (supabase) {
        const { data: gallery } = await supabase
          .from("galleries")
          .select("max_selections")
          .eq("id", galleryId)
          .maybeSingle();

        if (gallery && typeof gallery.max_selections === "number") {
          maxSelections = gallery.max_selections;
        }
      }
    }

    if (maxSelections === null) {
      return NextResponse.json({ error: "Gallery not found" }, { status: 404 });
    }

    if (cleanFilenames.length > maxSelections) {
      return NextResponse.json(
        { error: `Selection exceeds the maximum limit of ${maxSelections} photos` },
        { status: 400 }
      );
    }

    const success = await saveGallerySelection(galleryId, cleanFilenames);

    if (!success) {
      return NextResponse.json(
        { error: "Failed to persist submitted selections" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      galleryId,
      submittedCount: cleanFilenames.length,
      submittedAt: new Date().toISOString(),
    });
  } catch (err) {
    console.error("[API] Error in /api/selections/submit:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
