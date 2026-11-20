"use client";

import * as React from "react";
import { useState } from "react";
import { Plus } from "lucide-react";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { PageHeader } from "@/components/shared/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useDeleteBanner,
  useReplaceBannerImage,
  useUpdateBanner,
} from "@/services/banners/mutations";
import { useGetAdminBanners } from "@/services/banners/queries";
import { MAX_BANNERS, type IBanner } from "@/services/banners/types";
import { BannerCard } from "./BannerCard";
import { BannerFormDialog } from "./BannerFormDialog";

export function AdminBannersView() {
  const { data, isLoading, isError, error, refetch } = useGetAdminBanners();
  const updateMutation = useUpdateBanner();
  const replaceImageMutation = useReplaceBannerImage();
  const deleteMutation = useDeleteBanner();

  const [formOpen, setFormOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<IBanner | null>(null);
  const [deletingBanner, setDeletingBanner] = useState<IBanner | null>(null);

  const banners = data?.data ?? [];
  const total = data?.total ?? banners.length;
  const maxBanners = data?.maxBanners ?? MAX_BANNERS;
  const isAtLimit = total >= maxBanners;

  const handleOpenCreate = () => {
    setEditingBanner(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (banner: IBanner) => {
    setEditingBanner(banner);
    setFormOpen(true);
  };

  const handleToggleActive = (banner: IBanner) => {
    updateMutation.mutate({
      id: banner.id,
      payload: { isActive: !banner.isActive },
    });
  };

  const handleReplaceImage = (bannerId: string, image: File) => {
    replaceImageMutation.mutate({ id: bannerId, image });
  };

  const handleConfirmDelete = () => {
    if (!deletingBanner) return;
    deleteMutation.mutate(deletingBanner.id, {
      onSuccess: () => setDeletingBanner(null),
    });
  };

  if (isLoading) {
    return (
      <main className="space-y-6">
        <PageHeader
          title="Banners"
          description="Manage storefront promotional banners."
        />
        <div className="grid gap-5 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, idx) => (
            <Skeleton key={idx} className="h-80 w-full rounded-lg" />
          ))}
        </div>
      </main>
    );
  }

  if (isError) {
    return (
      <main className="space-y-6">
        <PageHeader
          title="Banners"
          description="Manage storefront promotional banners."
        />
        <ErrorState
          title="Could not load banners"
          message={error.message}
          onRetry={() => void refetch()}
        />
      </main>
    );
  }

  return (
    <main className="space-y-6">
      <PageHeader
        title="Banners"
        description={`Manage storefront promotional banners (${total} / ${maxBanners} used).`}
        actions={
          <div className="flex items-center gap-3">
            <Badge variant={isAtLimit ? "warning" : "secondary"}>
              {total} / {maxBanners} Banners
            </Badge>
            <Button
              type="button"
              variant="cta"
              disabled={isAtLimit}
              onClick={handleOpenCreate}
            >
              <Plus className="size-4" />
              Add Banner
            </Button>
          </div>
        }
      />

      {banners.length === 0 ? (
        <EmptyState
          title="No banners uploaded yet"
          message="Add up to 5 promotional banners to highlight offers on the storefront."
          action={
            <Button type="button" variant="cta" onClick={handleOpenCreate}>
              <Plus className="size-4" />
              Add First Banner
            </Button>
          }
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {banners.map((banner) => (
            <BannerCard
              key={banner.id}
              banner={banner}
              isUpdating={
                updateMutation.isPending &&
                updateMutation.variables?.id === banner.id
              }
              isReplacingImage={
                replaceImageMutation.isPending &&
                replaceImageMutation.variables?.id === banner.id
              }
              onEdit={handleOpenEdit}
              onToggleActive={handleToggleActive}
              onReplaceImage={handleReplaceImage}
              onDelete={setDeletingBanner}
            />
          ))}
        </div>
      )}

      {formOpen ? (
        <BannerFormDialog
          key={editingBanner?.id ?? "new"}
          open={formOpen}
          onOpenChange={setFormOpen}
          banner={editingBanner}
        />
      ) : null}

      <ConfirmDialog
        open={Boolean(deletingBanner)}
        onOpenChange={(open) => {
          if (!open) setDeletingBanner(null);
        }}
        onConfirm={handleConfirmDelete}
        destructive
        isPending={deleteMutation.isPending}
        title="Delete banner?"
        description={`This will permanently remove "${deletingBanner?.title || "Untitled Banner"}" and its stored image.`}
        confirmLabel="Delete Banner"
      />
    </main>
  );
}
