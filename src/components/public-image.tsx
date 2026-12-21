import Image from "next/image";
import type { ReactNode } from "react";
import { ImageOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { getPublicImageUrl } from "@/lib/public-images";

export function PublicImage({
  src,
  alt,
  className,
  sizes = "100vw",
  fallback,
}: Readonly<{
  src?: string | null;
  alt: string;
  className?: string;
  sizes?: string;
  fallback?: ReactNode;
}>) {
  const imageUrl = getPublicImageUrl(src);

  return (
    <div
      className={cn(
        "relative overflow-hidden bg-muted",
        className,
      )}
    >
      {imageUrl ? (
        <Image
          alt={alt}
          className="object-cover"
          fill
          sizes={sizes}
          src={imageUrl}
        />
      ) : (
        fallback ?? (
          <div
            aria-label={alt}
            className="flex size-full min-h-32 items-center justify-center text-muted-foreground"
            role="img"
          >
            <ImageOff aria-hidden="true" className="size-8" />
          </div>
        )
      )}
    </div>
  );
}
