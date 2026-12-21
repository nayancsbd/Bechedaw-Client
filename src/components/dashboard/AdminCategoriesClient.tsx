"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  FolderTree,
  Loader2,
  Pencil,
  Plus,
  Power,
  Trash2,
} from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { ImageUploadField } from "@/components/auth/ImageUploadField";
import { ConfirmDialog } from "@/components/dashboard/ConfirmDialog";
import {
  DataTable,
  type DataTableColumn,
} from "@/components/dashboard/DataTable";
import { ErrorState } from "@/components/shared/ErrorState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { api, ApiClientError } from "@/lib/api";
import type { CategoryItem } from "@/types/marketplace";

const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(60, "Name must be at most 60 characters"),
  description: z
    .string()
    .trim()
    .min(5, "Description must be at least 5 characters")
    .max(300, "Description must be at most 300 characters"),
  image: z
    .string()
    .trim()
    .url("Please upload a valid category image"),
  isActive: z.boolean(),
});

type CategoryFormValues = z.infer<typeof categorySchema>;

export function AdminCategoriesClient() {
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryItem | null>(
    null,
  );
  const [isSaving, setIsSaving] = useState(false);

  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CategoryItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: "",
      description: "",
      image: "",
      isActive: true,
    },
  });

  const loadCategories = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await api.get<CategoryItem[]>("/api/admin/categories");
      setCategories(Array.isArray(result) ? result : []);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : "Could not load categories.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const run = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const result = await api.get<CategoryItem[]>("/api/admin/categories");
        if (active) setCategories(Array.isArray(result) ? result : []);
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof ApiClientError
            ? err.message
            : "Could not load categories.",
        );
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void run();
    return () => {
      active = false;
    };
  }, []);

  const openCreateDialog = () => {
    setEditingCategory(null);
    form.reset({ name: "", description: "", image: "", isActive: true });
    setDialogOpen(true);
  };

  const openEditDialog = useCallback(
    (category: CategoryItem) => {
      setEditingCategory(category);
      form.reset({
        name: category.name,
        description: category.description,
        image: category.image,
        isActive: category.isActive,
      });
      setDialogOpen(true);
    },
    [form],
  );

  const handleSubmit = async (values: CategoryFormValues) => {
    if (isSaving) return;
    setIsSaving(true);
    try {
      if (editingCategory) {
        await api.put(`/api/admin/categories/${editingCategory.id}`, values);
        toast.success(`Updated "${values.name}".`);
      } else {
        await api.post("/api/admin/categories", values);
        toast.success(`Created "${values.name}".`);
      }
      setDialogOpen(false);
      await loadCategories();
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : "Could not save category.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleActive = useCallback(
    async (category: CategoryItem) => {
      if (togglingId) return;
      setTogglingId(category.id);
      try {
        await api.patch(`/api/admin/categories/${category.id}/toggle`);
        toast.success(
          category.isActive
            ? `Deactivated "${category.name}".`
            : `Activated "${category.name}".`,
        );
        await loadCategories();
      } catch (err) {
        toast.error(
          err instanceof ApiClientError
            ? err.message
            : "Could not toggle category status.",
        );
      } finally {
        setTogglingId(null);
      }
    },
    [loadCategories, togglingId],
  );

  const handleConfirmDelete = async () => {
    if (!deleteTarget || isDeleting) return;
    setIsDeleting(true);
    try {
      await api.delete(`/api/admin/categories/${deleteTarget.id}`);
      toast.success(`Deleted "${deleteTarget.name}".`);
      setDeleteTarget(null);
      await loadCategories();
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 409) {
        toast.error(err.message);
      } else {
        toast.error(
          err instanceof ApiClientError
            ? err.message
            : "Could not delete category.",
        );
      }
      setDeleteTarget(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const columns: DataTableColumn<CategoryItem>[] = useMemo(
    () => [
      {
        key: "category",
        header: "Category",
        cell: (row) => (
          <div className="flex min-w-[220px] items-center gap-3">
            <div className="relative h-11 w-14 shrink-0 overflow-hidden rounded-md border border-[#E5E7EB] bg-[#F3F4F2]">
              <Image
                src={row.image || "/file.svg"}
                alt={row.name}
                fill
                sizes="56px"
                className="object-cover"
              />
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-[#1F2937]">{row.name}</p>
              <p className="line-clamp-1 max-w-[300px] text-xs text-[#6B7280]">
                {row.description}
              </p>
            </div>
          </div>
        ),
      },
      {
        key: "listings",
        header: "Active Listings",
        cell: (row) => (
          <span className="text-sm font-medium text-[#1F2937]">
            {row.listingCount ?? 0}
          </span>
        ),
      },
      {
        key: "status",
        header: "Status",
        cell: (row) =>
          row.isActive ? (
            <Badge className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[11px] font-semibold text-[#15803D] hover:bg-[#DCFCE7]">
              Active
            </Badge>
          ) : (
            <Badge className="rounded-full bg-[#E5E7EB] px-2.5 py-0.5 text-[11px] font-semibold text-[#4B5563] hover:bg-[#E5E7EB]">
              Inactive
            </Badge>
          ),
      },
      {
        key: "actions",
        header: "Actions",
        headerClassName: "text-right",
        className: "text-right",
        cell: (row) => (
          <div className="flex items-center justify-end gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={togglingId === row.id}
              onClick={() => void handleToggleActive(row)}
              className="h-8 rounded-lg border-[#E5E7EB] bg-white px-2.5 text-xs font-semibold text-[#1F2937]"
            >
              <Power className="h-3.5 w-3.5 text-[#0F766E]" />
              {row.isActive ? "Disable" : "Enable"}
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => openEditDialog(row)}
              className="h-8 rounded-lg border-[#E5E7EB] bg-white px-2.5 text-xs font-semibold text-[#1F2937]"
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setDeleteTarget(row)}
              className="h-8 rounded-lg border-[#DC2626]/30 bg-white px-2.5 text-xs font-semibold text-[#DC2626] hover:bg-[#FEE2E2]/50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </Button>
          </div>
        ),
      },
    ],
    [handleToggleActive, openEditDialog, togglingId],
  );

  if (error && !isLoading) {
    return (
      <ErrorState
        title="Could not load categories"
        message={error}
        onRetry={() => void loadCategories()}
      />
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-[#6B7280]">
        Manage marketplace departments. Categories containing non-deleted
        listings are protected from deletion.
      </p>

      <DataTable
        columns={columns}
        rows={categories}
        rowKey={(row) => row.id}
        isLoading={isLoading}
        emptyIcon={FolderTree}
        emptyTitle="No categories yet"
        emptyDescription="Create your first category to organize marketplace listings."
        actions={
          <Button
            type="button"
            onClick={openCreateDialog}
            className="h-9 rounded-lg bg-[#0F766E] px-4 text-xs font-semibold text-white hover:bg-[#115E59]"
          >
            <Plus className="h-4 w-4" />
            Add Category
          </Button>
        }
      />

      <Dialog
        open={dialogOpen}
        onOpenChange={(open) => {
          if (!open && !isSaving) setDialogOpen(false);
        }}
      >
        <DialogContent className="rounded-xl border border-[#E5E7EB] bg-white p-6 sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-[#1F2937]">
              {editingCategory ? "Edit Category" : "Create Category"}
            </DialogTitle>
            <DialogDescription className="text-sm text-[#6B7280]">
              {editingCategory
                ? "Update the category details below."
                : "Add a new department for sellers to list items under."}
            </DialogDescription>
          </DialogHeader>

          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(handleSubmit)}
              className="mt-4 space-y-4"
              noValidate
            >
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-semibold text-[#1F2937]">
                      Category Name
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g. Electronics"
                        disabled={isSaving}
                        className="h-10 rounded-lg border-[#E5E7EB] bg-white"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-semibold text-[#1F2937]">
                      Description
                    </FormLabel>
                    <FormControl>
                      <Textarea
                        rows={3}
                        placeholder="Short description of items in this category..."
                        disabled={isSaving}
                        className="rounded-lg border-[#E5E7EB] bg-white"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="image"
                render={({ field, fieldState }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-semibold text-[#1F2937]">
                      Category Image
                    </FormLabel>
                    <ImageUploadField
                      value={field.value}
                      onChange={field.onChange}
                      endpoint="/api/upload"
                      label="Upload Image"
                      helperText="JPEG, PNG, or WebP up to 5 MB."
                      error={fieldState.error?.message}
                    />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="isActive"
                render={({ field }) => (
                  <FormItem>
                    <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-[#E5E7EB] bg-[#FAFAF7] p-3 text-sm font-medium text-[#1F2937]">
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={(checked) =>
                          field.onChange(Boolean(checked))
                        }
                      />
                      <span>Active (visible to buyers and sellers)</span>
                    </label>
                  </FormItem>
                )}
              />

              <DialogFooter className="-mx-6 -mb-6 mt-2 border-t border-[#E5E7EB] bg-[#FAFAF7] p-4">
                <Button
                  type="button"
                  variant="outline"
                  disabled={isSaving}
                  onClick={() => setDialogOpen(false)}
                  className="h-9 rounded-lg border-[#E5E7EB] bg-white"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSaving}
                  className="h-9 rounded-lg bg-[#0F766E] text-white hover:bg-[#115E59]"
                >
                  {isSaving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : null}
                  {editingCategory ? "Save Changes" : "Create Category"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setDeleteTarget(null);
        }}
        title="Delete category?"
        description={
          deleteTarget
            ? `Delete "${deleteTarget.name}"? If any non-deleted listing uses this category, deletion will be blocked (409 Conflict).`
            : ""
        }
        confirmLabel="Delete Category"
        variant="danger"
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
