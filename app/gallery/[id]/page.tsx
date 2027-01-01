import { cache } from "react";
import { notFound } from "next/navigation";
import { getGalleryWithPhotos } from "@/lib/services/gallery-service";
import { GalleryContainer } from "@/components/gallery/GalleryContainer";
import { GalleryErrorState } from "@/components/gallery/GalleryErrorState";

const getCachedGalleryWithPhotos = cache(getGalleryWithPhotos);

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params;
  const { gallery } = await getCachedGalleryWithPhotos(id);

  if (!gallery) {
    return {
      title: "Gallery Not Found",
    };
  }

  return {
    title: `${gallery.title} | ${gallery.clientName} Proofing`,
    description: `Select up to ${gallery.maxSelections} photos for editing.`,
    robots: { index: false, follow: false },
  };
}

export default async function GalleryPage({ params }: PageProps) {
  const { id } = await params;
  const { gallery, error, errorMessage } = await getCachedGalleryWithPhotos(id);

  if (!gallery && error === "NOT_FOUND") {
    notFound();
  }

  // Handle Google Drive error states without exposing internal credentials or admin links
  if (error && error !== "MISSING_CREDENTIALS") {
    return <GalleryErrorState type={error} message={errorMessage} />;
  }

  if (!gallery) {
    notFound();
  }

  // Strip internal fields before passing gallery data to client components
  const publicGallery = {
    id: gallery.id,
    title: gallery.title,
    clientName: gallery.clientName,
    maxSelections: gallery.maxSelections,
    whatsappNumber: gallery.whatsappNumber,
    photos: gallery.photos,
    createdAt: gallery.createdAt,
  };

  return <GalleryContainer gallery={publicGallery} />;
}
