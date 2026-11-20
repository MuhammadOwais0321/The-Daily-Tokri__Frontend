"use client";

import * as React from "react";
import { LoaderCircle } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import { InputField } from "@/components/shared/InputField";
import { SelectField, type SelectOption } from "@/components/shared/SelectField";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { scrollToFirstError } from "@/lib/utils";
import { categorySchema, type CategoryFormData } from "@/modules/zod/category.model";
import {
  useCreateCategory,
  useUpdateCategory,
} from "@/services/categories/mutations";
import { useGetAdminCategoryTree } from "@/services/categories/queries";
import {
  CATEGORY_MAX_DEPTH,
  type ICategory,
  type ICategoryTreeNode,
} from "@/services/categories/types";

const TOP_LEVEL_VALUE = "__NONE__";

function flattenParentOptions(
  nodes: ICategoryTreeNode[],
  editingCategoryId?: string,
): SelectOption[] {
  const options: SelectOption[] = [{ value: TOP_LEVEL_VALUE, label: "None (Top-level)" }];

  const walk = (items: ICategoryTreeNode[], prefix: string) => {
    for (const node of items) {
      if (node.id === editingCategoryId) continue;
      if (node.depth < CATEGORY_MAX_DEPTH) {
        const hasProducts = (node.productCount ?? 0) > 0;
        options.push({
          value: node.id,
          label: `${prefix}${node.name} (Level ${node.depth})${hasProducts ? " — has products" : ""}`,
          disabled: hasProducts,
        });
      }
      if (node.children.length > 0) {
        walk(node.children, `${prefix}— `);
      }
    }
  };

  walk(nodes, "");
  return options;
}

export interface CategoryFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  category: ICategory | null;
  defaultParentId?: string;
}

export function CategoryFormDialog({
  open,
  onOpenChange,
  category,
  defaultParentId,
}: CategoryFormDialogProps) {
  const isEditing = Boolean(category);
  const { data: treeNodes = [] } = useGetAdminCategoryTree(false);
  const createMutation = useCreateCategory();
  const updateMutation = useUpdateCategory();

  const {
    register,
    control,
    setValue,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CategoryFormData>({
    resolver: zodResolver(categorySchema) as never,
    mode: "onChange",
    defaultValues: {
      name: category?.name ?? "",
      description: category?.description ?? "",
      parentId: category?.parentId ?? defaultParentId ?? "",
      bestCategory: category?.bestCategory ?? false,
      isActive: category?.isActive ?? true,
    },
  });

  const parentId = useWatch({ control, name: "parentId" }) ?? "";
  const parentOptions = flattenParentOptions(treeNodes, category?.id);

  const onSubmit = (data: CategoryFormData) => {
    const cleanParentId = data.parentId?.trim() || undefined;
    const cleanDescription = data.description?.trim() || undefined;

    if (isEditing && category) {
      updateMutation.mutate(
        {
          id: category.id,
          payload: {
            name: data.name,
            description: cleanDescription ?? "",
            parentId: cleanParentId ?? null,
            bestCategory: cleanParentId ? false : data.bestCategory,
            isActive: data.isActive,
          },
        },
        { onSuccess: () => onOpenChange(false) },
      );
      return;
    }

    createMutation.mutate(
      {
        name: data.name,
        description: cleanDescription,
        parentId: cleanParentId,
        bestCategory: cleanParentId ? false : data.bestCategory,
        isActive: data.isActive,
      },
      { onSuccess: () => onOpenChange(false) },
    );
  };

  const isPending =
    isSubmitting || createMutation.isPending || updateMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Category" : "Add Category"}</DialogTitle>
          <DialogDescription>
            Categories support up to 3 levels (Level 0, 1, 2). Products are assigned to leaf categories.
          </DialogDescription>
        </DialogHeader>

        <form
          id="category-form"
          className="space-y-4"
          onSubmit={handleSubmit(onSubmit, () => scrollToFirstError("category-form"))}
          noValidate
        >
          <InputField
            id="category-name"
            type="text"
            label="Category Name *"
            placeholder="Fresh Vegetables"
            error={errors.name?.message}
            {...register("name")}
          />

          <InputField
            id="category-description"
            type="text"
            label="Description (Optional)"
            placeholder="Crisp farm-picked seasonal vegetables"
            error={errors.description?.message}
            {...register("description")}
          />

          <Controller
            control={control}
            name="parentId"
            render={({ field }) => (
              <SelectField
                id="category-parent"
                label="Parent Category"
                value={field.value || TOP_LEVEL_VALUE}
                onValueChange={(val) => {
                  const nextParent = val === TOP_LEVEL_VALUE ? "" : val;
                  field.onChange(nextParent);
                  if (nextParent) {
                    setValue("bestCategory", false, { shouldValidate: true });
                  }
                }}
                options={parentOptions}
                hint="Only categories without products and depth < 2 can be parents."
                error={errors.parentId?.message}
              />
            )}
          />

          <div className="space-y-2 rounded-md border border-border bg-muted/30 p-3">
            <div className="flex items-center gap-2">
              <input
                id="category-best"
                type="checkbox"
                disabled={Boolean(parentId)}
                className="size-4 rounded border-input accent-primary cursor-pointer disabled:cursor-not-allowed"
                {...register("bestCategory")}
              />
              <Label htmlFor="category-best" className="cursor-pointer">
                Featured category (max 4 top-level)
              </Label>
            </div>
            {errors.bestCategory?.message ? (
              <p className="text-xs font-medium text-destructive">
                {errors.bestCategory.message}
              </p>
            ) : null}

            <div className="flex items-center gap-2">
              <input
                id="category-active"
                type="checkbox"
                className="size-4 rounded border-input accent-primary cursor-pointer"
                {...register("isActive")}
              />
              <Label htmlFor="category-active" className="cursor-pointer">
                Active (visible on storefront)
              </Label>
            </div>
          </div>

          <DialogFooter className="bg-modal-footer -mx-6 -mb-6 mt-4 rounded-b-lg border-t border-border px-6 py-4">
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="cta" disabled={isPending}>
              {isPending ? <LoaderCircle className="size-4 animate-spin" /> : null}
              {isEditing ? "Save Changes" : "Create Category"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
