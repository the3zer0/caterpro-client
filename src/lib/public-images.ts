const allowedImageHosts = new Set([
  "images.unsplash.com",
  "i.ibb.co",
  "res.cloudinary.com",
]);

export function getPublicImageUrl(
  value: string | null | undefined,
): string | null {
  if (!value) {
    return null;
  }

  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || !allowedImageHosts.has(url.hostname)) {
      return null;
    }

    return url.toString();
  } catch {
    return null;
  }
}
