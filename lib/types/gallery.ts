export interface Photo {
  id: string;
  name: string;
  src: string;
  thumbnailSrc?: string;
  aspectRatio?: number;
  width?: number;
  height?: number;
}

export interface Gallery {
  id: string;
  title: string;
  clientName: string;
  driveFolderId: string;
  maxSelections: number;
  whatsappNumber: string;
  clientWhatsappNumber?: string;
  photos: Photo[];
  createdAt?: string;
}

/** Safe subset of Gallery sent to public client browser components. */
export type PublicGallery = Omit<Gallery, "driveFolderId" | "clientWhatsappNumber">;

export interface SupabaseGalleryRow {
  id: string;
  client_name: string;
  drive_folder_id: string;
  max_selections: number;
  whatsapp_number: string;
  client_whatsapp_number?: string;
  created_at?: string;
}

export interface CreateGalleryInput {
  clientName: string;
  driveUrl: string;
  maxSelections: number;
  whatsappNumber: string;
  clientWhatsappNumber?: string;
}

export interface CreateGalleryResult {
  success: boolean;
  errors?: {
    clientName?: string;
    driveUrl?: string;
    maxSelections?: string;
    whatsappNumber?: string;
    clientWhatsappNumber?: string;
    form?: string;
  };
  galleryId?: string;
  galleryUrl?: string;
  driveUrl?: string;
  clientWhatsappNumber?: string;
}

export interface UpdateGalleryInput {
  clientName?: string;
  maxSelections?: number;
  whatsappNumber?: string;
  clientWhatsappNumber?: string;
}

export interface WhatsAppMessageParams {
  phone: string;
  clientName?: string;
  selectedPhotos: Photo[];
}
