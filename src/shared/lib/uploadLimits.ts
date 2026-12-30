/** Single source of truth for image upload limits, shared by client and server. */
export const MAX_IMAGE_BYTES = 1.5 * 1024 * 1024;
export const MAX_IMAGE_LABEL = "1.5 MB";
export const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/svg+xml",
] as const;
export const ACCEPTED_IMAGE_ATTR = ".jpg,.jpeg,.png,.webp,.svg";
