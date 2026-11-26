"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle, Plus, ShieldAlert, Trash2 } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { ErrorState } from "@/components/shared/ErrorState";
import { InputField } from "@/components/shared/InputField";
import { SelectField } from "@/components/shared/SelectField";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { scrollToFirstError } from "@/lib/utils";
import {
  productAllergenSchema,
  type ProductAllergenFormData,
} from "@/modules/zod/product.model";
import {
  useAddProductAllergen,
  useDeleteProductAllergen,
} from "@/services/products/mutations";
import { useGetProductAllergens } from "@/services/products/queries";
import {
  ALLERGEN_PRESENCE_OPTIONS,
  UK_ALLERGENS,
  formatAllergenLabel,
  getAllergenPresenceBadgeProps,
} from "@/services/products/types";

const CUSTOM_ALLERGEN_VALUE = "__CUSTOM__";
const FORM_ID = "product-allergen-form";

export interface ProductAllergensDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  productId: string;
  productName: string;
}

/** Admin dialog for declaring and removing UK allergen declarations on a product. */
export function ProductAllergensDialog({
  open,
  onOpenChange,
  productId,
  productName,
}: ProductAllergensDialogProps) {
  const [selectedPreset, setSelectedPreset] = React.useState("");

  const { data: allergens = [], isLoading, isError, error, refetch } =
    useGetProductAllergens(productId, open && Boolean(productId));

  const addMutation = useAddProductAllergen();
  const deleteMutation = useDeleteProductAllergen();

  const declaredCodes = React.useMemo(
    () => new Set(allergens.map((item) => item.allergen.toUpperCase())),
    [allergens],
  );

  const allergenOptions = React.useMemo(
    () => [
      ...UK_ALLERGENS.map((item) => ({
        value: item.value,
        label: declaredCodes.has(item.value)
          ? `${item.label} (Declared)`
          : item.label,
        disabled: declaredCodes.has(item.value),
      })),
      { value: CUSTOM_ALLERGEN_VALUE, label: "Other (Custom allergen)" },
    ],
    [declaredCodes],
  );

  const {
    register,
    control,
    setValue,
    reset,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProductAllergenFormData>({
    resolver: zodResolver(productAllergenSchema) as never,
    mode: "onChange",
    defaultValues: {
      allergen: "",
      presence: "CONTAINS",
    },
  });

  const handlePresetChange = (value: string) => {
    setSelectedPreset(value);
    if (value === CUSTOM_ALLERGEN_VALUE) {
      setValue("allergen", "", { shouldValidate: false });
    } else {
      setValue("allergen", value, { shouldValidate: true });
    }
  };

  const onSubmit = (data: ProductAllergenFormData) => {
    addMutation.mutate(
      {
        productId,
        payload: {
          allergen: data.allergen.trim().toUpperCase(),
          presence: data.presence,
        },
      },
      {
        onSuccess: () => {
          setSelectedPreset("");
          reset({ allergen: "", presence: "CONTAINS" });
        },
      },
    );
  };

  const isFormBusy = isSubmitting || addMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ShieldAlert className="size-5 text-primary" />
            Product Allergens — {productName}
          </DialogTitle>
          <DialogDescription>
            Declare UK allergen information (`Contains`, `May Contain`, or `Free From`) for this product.
          </DialogDescription>
        </DialogHeader>

        <form
          id={FORM_ID}
          className="space-y-3 rounded-lg border border-border bg-muted/30 p-4"
          onSubmit={handleSubmit(onSubmit, () => scrollToFirstError(FORM_ID))}
          noValidate
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <SelectField
              id="allergen-preset"
              label="Allergen *"
              value={selectedPreset}
              onValueChange={handlePresetChange}
              options={allergenOptions}
              placeholder="Choose an allergen"
              disabled={isFormBusy}
              error={
                selectedPreset !== CUSTOM_ALLERGEN_VALUE
                  ? errors.allergen?.message
                  : undefined
              }
            />

            <Controller
              control={control}
              name="presence"
              render={({ field }) => (
                <SelectField
                  id="allergen-presence"
                  label="Presence *"
                  value={field.value}
                  onValueChange={field.onChange}
                  options={ALLERGEN_PRESENCE_OPTIONS}
                  disabled={isFormBusy}
                  error={errors.presence?.message}
                />
              )}
            />
          </div>

          {selectedPreset === CUSTOM_ALLERGEN_VALUE ? (
            <InputField
              id="allergen-custom-name"
              type="text"
              label="Custom Allergen Name *"
              placeholder="e.g. PINE_NUTS"
              maxLength={50}
              disabled={isFormBusy}
              hint="Stored in uppercase (max 50 characters)."
              error={errors.allergen?.message}
              {...register("allergen")}
            />
          ) : null}

          <div className="flex justify-end">
            <Button type="submit" variant="cta" size="sm" disabled={isFormBusy}>
              {isFormBusy ? (
                <LoaderCircle className="size-4 animate-spin" />
              ) : (
                <Plus className="size-4" />
              )}
              Add Allergen
            </Button>
          </div>
        </form>

        {isLoading ? (
          <div className="space-y-2 py-2">
            <Skeleton className="h-12 w-full rounded-md" />
            <Skeleton className="h-12 w-full rounded-md" />
          </div>
        ) : isError ? (
          <ErrorState
            title="Could not load allergens"
            message={error.message}
            onRetry={() => void refetch()}
          />
        ) : allergens.length === 0 ? (
          <p className="rounded-md border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
            No allergens declared for this product yet.
          </p>
        ) : (
          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground">
              Declared Allergens ({allergens.length})
            </p>
            <div className="divide-y divide-border rounded-lg border border-border bg-card">
              {allergens.map((item) => {
                const badgeMeta = getAllergenPresenceBadgeProps(item.presence);
                const isDeletingThis =
                  deleteMutation.isPending &&
                  deleteMutation.variables?.allergenId === item.id;

                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 px-4 py-3"
                  >
                    <div className="flex min-w-0 flex-wrap items-center gap-2">
                      <span className="text-sm font-medium text-foreground">
                        {formatAllergenLabel(item.allergen)}
                      </span>
                      <Badge variant={badgeMeta.variant}>
                        {badgeMeta.label}
                      </Badge>
                    </div>

                    <Button
                      type="button"
                      size="icon"
                      variant="destructive"
                      aria-label={`Remove ${formatAllergenLabel(item.allergen)}`}
                      disabled={deleteMutation.isPending}
                      onClick={() =>
                        deleteMutation.mutate({
                          productId,
                          allergenId: item.id,
                        })
                      }
                    >
                      {isDeletingThis ? (
                        <LoaderCircle className="size-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="size-3.5" />
                      )}
                    </Button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
