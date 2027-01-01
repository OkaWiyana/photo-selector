"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  createGalleryConfig,
  saveGallerySelection,
  getAllGalleriesWithSelections,
  getGallerySelection,
  updateGalleryConfig,
  deleteGalleryConfig,
} from "@/lib/services/gallery-service";
import { CreateGalleryResult } from "@/lib/types/gallery";
import {
  createAdminSessionToken,
  getAdminCookieName,
  getAdminCookieOptions,
  isAdminAuthConfigured,
  sanitizeRedirectPath,
  verifyAdminPassword,
} from "@/lib/auth/admin-session";
import { requireAdmin } from "@/lib/auth/require-admin";

export async function loginAdminAction(formData: FormData): Promise<{
  success: boolean;
  error?: string;
  redirectTo?: string;
}> {
  if (!isAdminAuthConfigured()) {
    return {
      success: false,
      error: "ADMIN_PASSWORD belum diatur di environment variable server.",
    };
  }

  const password = String(formData.get("password") || "");
  const nextPath = sanitizeRedirectPath(formData.get("next") as string | null);

  const valid = await verifyAdminPassword(password);
  if (!valid) {
    return {
      success: false,
      error: "Password admin salah.",
    };
  }

  const token = await createAdminSessionToken();
  const cookieStore = await cookies();
  cookieStore.set(getAdminCookieName(), token, getAdminCookieOptions());

  return { success: true, redirectTo: nextPath };
}

export async function logoutAdminAction(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(getAdminCookieName());
  redirect("/admin/login");
}

export async function createGalleryAction(
  _prevState: CreateGalleryResult | null,
  formData: FormData
): Promise<CreateGalleryResult> {
  await requireAdmin();

  const clientName = formData.get("clientName") as string;
  const driveUrl = formData.get("driveUrl") as string;
  const maxSelections = formData.get("maxSelections") as string;
  const whatsappNumber = formData.get("whatsappNumber") as string;
  const clientWhatsappNumber = formData.get("clientWhatsappNumber") as string;

  return await createGalleryConfig({
    clientName,
    driveUrl,
    maxSelections: Number(maxSelections),
    whatsappNumber,
    clientWhatsappNumber,
  });
}

export async function saveGallerySelectionAction(
  galleryId: string,
  selectedFilenames: string[]
): Promise<boolean> {
  await requireAdmin();
  return await saveGallerySelection(galleryId, selectedFilenames);
}

export async function fetchGalleriesWithSelectionsAction() {
  await requireAdmin();
  return await getAllGalleriesWithSelections();
}

export async function getGallerySelectionAction(galleryId: string) {
  await requireAdmin();
  return await getGallerySelection(galleryId);
}

export async function updateGalleryAction(
  id: string,
  input: {
    clientName?: string;
    driveUrl?: string;
    maxSelections?: number;
    whatsappNumber?: string;
    clientWhatsappNumber?: string;
  }
) {
  await requireAdmin();
  return await updateGalleryConfig(id, input);
}

export async function deleteGalleryAction(id: string) {
  await requireAdmin();
  return await deleteGalleryConfig(id);
}
