"use client";

import * as React from "react";
import { useRef, useState } from "react";
import Image from "next/image";
import {
  ExternalLink,
  ImageOff,
  ImagePlus,
  LoaderCircle,
  Pencil,
  Trash2,
} from "lucide-react";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { validateImageFile } from "@/lib/image-upload";
import { toastError } from "@/lib/toast";
import { MAX_BANNER_IMAGE_SIZE, type IBanner } from "@/services/banners/types";

export interface BannerCardProps {
  banner: IBanner;
  isUpdating: boolean;
  isReplacingImage: boolean;
  onEdit: (banner: IBanner) => void;
  onToggleActive: (banner: IBanner) => void;
  onReplaceImage: (bannerId: string, file: File) => void;
  onDelete: (banner: IBanner) => void;
}

export function BannerCard({
  banner,
  isUpdating,
  isReplacingImage,
  onEdit,
  onToggleActive,
  onReplaceImage,
  onDelete,
}: BannerCardProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [imageLoadError, setImageLoadError] = useState(false);

  const handleImagePick = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    const validationError = validateImageFile(file, MAX_BANNER_IMAGE_SIZE);
    if (validationError) {
      toastError("Invalid image", validationError);
      return;
    }

    setImageLoadError(false);
    onReplaceImage(banner.id, file);
  };

  return (
    <Card className="flex flex-col overflow-hidden">
      <div className="relative h-44 w-full overflow-hidden border-b border-border bg-muted">
        {!imageLoadError ? (
          <Image
            src={banner.imageUrl}
            alt={banner.title || "Promotional banner"}
            fill
            unoptimized
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
            onError={() => setImageLoadError(true)}
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-1.5 px-4 text-center text-xs text-muted-foreground">
            <ImageOff className="size-6" />
            <span>Preview unavailable</span>
            <span className="max-w-full truncate font-mono text-xs">
              {banner.imageUrl}
            </span>
          </div>
        )}

        <div className="absolute top-3 left-3 flex items-center gap-2">
          <StatusBadge status={banner.isActive ? "ACTIVE" : "INACTIVE"} />
          <Badge variant="secondary">Order: {banner.sortOrder}</Badge>
        </div>
      </div>

      <CardHeader className="pb-2">
        <CardTitle className="truncate text-base">
          {banner.title || "Untitled Banner"}
        </CardTitle>
        <CardDescription className="line-clamp-2 text-xs">
          {banner.subtitle || "No subtitle provided."}
        </CardDescription>
      </CardHeader>

      <CardContent className="flex-1 space-y-2 text-xs text-muted-foreground">
        {banner.linkUrl ? (
          <div className="flex items-center gap-1.5 truncate">
            <ExternalLink className="size-3.5 shrink-0" />
            <span className="truncate font-mono">{banner.linkUrl}</span>
          </div>
        ) : (
          <p>No link URL configured.</p>
        )}
      </CardContent>

      <CardFooter className="flex flex-wrap gap-2 border-t border-border pt-4">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="sr-only"
          onChange={handleImagePick}
        />

        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={isUpdating}
          onClick={() => onToggleActive(banner)}
        >
          {banner.isActive ? "Deactivate" : "Activate"}
        </Button>

        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={isUpdating}
          onClick={() => onEdit(banner)}
        >
          <Pencil className="size-3.5" />
          Edit
        </Button>

        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={isReplacingImage}
          onClick={() => fileInputRef.current?.click()}
        >
          {isReplacingImage ? (
            <LoaderCircle className="size-3.5 animate-spin" />
          ) : (
            <ImagePlus className="size-3.5" />
          )}
          Replace Image
        </Button>

        <Button
          type="button"
          size="sm"
          variant="destructive"
          className="ml-auto"
          onClick={() => onDelete(banner)}
        >
          <Trash2 className="size-3.5" />
          Delete
        </Button>
      </CardFooter>
    </Card>
  );
}
