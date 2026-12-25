"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  ImagePlus,
  LoaderCircle,
  Plus,
  Trash2,
  Upload,
} from "lucide-react";
import { useEffect, useState, type ChangeEvent } from "react";
import {
  Controller,
  useFieldArray,
  useForm,
  useWatch,
} from "react-hook-form";
import { toast } from "@/components/ui-kit/motion-toast";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ApiError, apiFetch } from "@/lib/api";
import {
  foodCategories,
  packageFormSchema,
  type ApiEnvelope,
  type CateringCategory,
  type CateringPackage,
  type PackageFormValues,
} from "@/lib/package-types";

type Props = Readonly<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: CateringCategory[];
  packageToEdit?: CateringPackage | null;
  onSaved: (packageItem: CateringPackage) => void;
  endpointBase?: string;
}>;

function getDefaults(
  packageToEdit?: CateringPackage | null,
): PackageFormValues {
  if (packageToEdit) {
    return {
      name: packageToEdit.name,
      description: packageToEdit.description,
      categoryId: packageToEdit.categoryId,
      images: packageToEdit.images,
      pricePerPerson: packageToEdit.pricePerPerson,
      minGuests: packageToEdit.minGuests,
      availability: packageToEdit.availability,
      extraInfo: packageToEdit.extraInfo,
      menuItems: packageToEdit.menuItems,
      status: packageToEdit.status,
    };
  }

  return {
    name: "",
    description: "",
    categoryId: "",
    images: [],
    pricePerPerson: 0,
    minGuests: 1,
    availability: "available",
    extraInfo: "",
    menuItems: [],
    status: "published",
  };
}

function uploadToImgBB(
  file: File,
  key: string,
  onProgress: (progress: number) => void,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    const body = new FormData();
    body.append("image", file);

    request.open(
      "POST",
      `https://api.imgbb.com/1/upload?key=${encodeURIComponent(key)}`,
    );
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };
    request.onerror = () => reject(new Error("Image upload connection failed."));
    request.onload = () => {
      let payload: unknown;
      try {
        payload = JSON.parse(request.responseText) as unknown;
      } catch {
        reject(new Error("Image host returned an invalid response."));
        return;
      }

      const data =
        typeof payload === "object" && payload !== null && "data" in payload
          ? payload.data
          : null;
      const imageUrl =
        typeof data === "object" &&
        data !== null &&
        "url" in data &&
        typeof data.url === "string"
          ? data.url
          : null;

      if (request.status >= 200 && request.status < 300 && imageUrl) {
        resolve(imageUrl);
        return;
      }

      const errorMessage =
        typeof payload === "object" &&
        payload !== null &&
        "error" in payload &&
        typeof payload.error === "object" &&
        payload.error !== null &&
        "message" in payload.error &&
        typeof payload.error.message === "string"
          ? payload.error.message
          : "Image upload failed. Please try another image.";
      reject(new Error(errorMessage));
    };
    request.send(body);
  });
}

export function PackageFormDialog({
  open,
  onOpenChange,
  categories,
  packageToEdit,
  onSaved,
  endpointBase = "/api/manager/packages",
}: Props) {
  const [uploadMessage, setUploadMessage] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const {
    control,
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<PackageFormValues>({
    resolver: zodResolver(packageFormSchema),
    defaultValues: getDefaults(packageToEdit),
  });
  const { fields, append, remove } = useFieldArray({
    control,
    name: "menuItems",
  });
  const images = useWatch({ control, name: "images" });

  useEffect(() => {
    if (open) {
      reset(getDefaults(packageToEdit));
    }
  }, [open, packageToEdit, reset]);

  async function handleUpload(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = "";

    if (!files.length) {
      return;
    }

    const key = process.env.NEXT_PUBLIC_IMGBB_KEY?.trim();
    if (!key) {
      setUploadMessage("Image upload is unavailable until NEXT_PUBLIC_IMGBB_KEY is configured.");
      return;
    }

    if (images.length + files.length > 20) {
      setUploadMessage("A package can have up to 20 images.");
      return;
    }

    setUploading(true);
    setUploadMessage("");
    const uploaded: string[] = [];

    try {
      for (const [index, file] of files.entries()) {
        if (!file.type.startsWith("image/") || file.size > 32 * 1024 * 1024) {
          throw new Error("Choose an image file smaller than 32 MB.");
        }

        const url = await uploadToImgBB(file, key, (progress) => {
          setUploadProgress(progress);
          setUploadMessage(`Uploading image ${index + 1} of ${files.length}… ${progress}%`);
        });
        uploaded.push(url);
      }

      setValue("images", [...images, ...uploaded], {
        shouldDirty: true,
        shouldValidate: true,
      });
      setUploadMessage(`${uploaded.length} image${uploaded.length === 1 ? "" : "s"} uploaded.`);
      toast.success("Package image uploaded.");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Image upload failed.";
      setUploadMessage(message);
      toast.error(message);
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  }

  async function onSubmit(values: PackageFormValues) {
    const endpoint = packageToEdit
      ? `${endpointBase}/${encodeURIComponent(packageToEdit.id)}`
      : endpointBase;

    try {
      const response = await apiFetch<ApiEnvelope<CateringPackage>>(endpoint, {
        method: packageToEdit ? "PUT" : "POST",
        body: JSON.stringify(values),
      });
      onSaved(response.data);
      toast.success(packageToEdit ? "Package updated." : "Package created.");
      onOpenChange(false);
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : "The package could not be saved.";
      toast.error(message);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && uploading) {
          return;
        }
        if (!nextOpen) {
          setUploadMessage("");
        }
        onOpenChange(nextOpen);
      }}
    >
      <DialogContent className="max-h-[92dvh] max-w-4xl overflow-y-auto p-0 sm:max-w-4xl">
        <form className="min-w-0" noValidate onSubmit={handleSubmit(onSubmit)}>
          <DialogHeader className="border-b border-border p-5 pr-14 sm:p-7">
            <DialogTitle className="font-display text-2xl">
              {packageToEdit ? "Edit package" : "Create a package"}
            </DialogTitle>
            <DialogDescription>
              Add accurate package details, pricing, images, and menu items.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-7 p-5 sm:p-7">
            <section aria-labelledby="package-details-heading">
              <h2
                className="mb-4 font-display text-xl font-semibold"
                id="package-details-heading"
              >
                Package details
              </h2>
              <div className="grid gap-5 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="package-name">Package name</Label>
                  <Input
                    aria-invalid={Boolean(errors.name)}
                    id="package-name"
                    maxLength={120}
                    {...register("name")}
                  />
                  {errors.name ? (
                    <p className="text-sm text-destructive" role="alert">
                      {errors.name.message}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="package-category">Category</Label>
                  <Controller
                    control={control}
                    name="categoryId"
                    render={({ field }) => (
                      <Select
                        onValueChange={(value) => field.onChange(value ?? "")}
                        value={field.value}
                      >
                        <SelectTrigger
                          aria-invalid={Boolean(errors.categoryId)}
                          className="w-full"
                          id="package-category"
                        >
                          <SelectValue placeholder="Choose a category" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map((category) => (
                            <SelectItem key={category.id} value={category.id}>
                              {category.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.categoryId ? (
                    <p className="text-sm text-destructive" role="alert">
                      {errors.categoryId.message}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="package-description">Description</Label>
                  <Textarea
                    aria-invalid={Boolean(errors.description)}
                    className="min-h-28"
                    id="package-description"
                    maxLength={3000}
                    {...register("description")}
                  />
                  {errors.description ? (
                    <p className="text-sm text-destructive" role="alert">
                      {errors.description.message}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="package-price">Price per person (BDT)</Label>
                  <Input
                    aria-invalid={Boolean(errors.pricePerPerson)}
                    id="package-price"
                    min="0.01"
                    step="0.01"
                    type="number"
                    {...register("pricePerPerson", { valueAsNumber: true })}
                  />
                  {errors.pricePerPerson ? (
                    <p className="text-sm text-destructive" role="alert">
                      {errors.pricePerPerson.message}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="package-min-guests">Minimum guests</Label>
                  <Input
                    aria-invalid={Boolean(errors.minGuests)}
                    id="package-min-guests"
                    min="1"
                    step="1"
                    type="number"
                    {...register("minGuests", { valueAsNumber: true })}
                  />
                  {errors.minGuests ? (
                    <p className="text-sm text-destructive" role="alert">
                      {errors.minGuests.message}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="package-status">Publication status</Label>
                  <Controller
                    control={control}
                    name="status"
                    render={({ field }) => (
                      <Select
                        onValueChange={(value) => field.onChange(value ?? "published")}
                        value={field.value}
                      >
                        <SelectTrigger className="w-full" id="package-status">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="published">Published</SelectItem>
                          <SelectItem value="hidden">Hidden</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="package-availability">Availability</Label>
                  <Controller
                    control={control}
                    name="availability"
                    render={({ field }) => (
                      <Select
                        onValueChange={(value) => field.onChange(value ?? "available")}
                        value={field.value}
                      >
                        <SelectTrigger
                          className="w-full"
                          id="package-availability"
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="available">Available</SelectItem>
                          <SelectItem value="unavailable">Unavailable</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="package-extra-info">
                    Extra information <span className="text-muted-foreground">(optional)</span>
                  </Label>
                  <Textarea
                    className="min-h-20"
                    id="package-extra-info"
                    maxLength={2000}
                    {...register("extraInfo")}
                  />
                  {errors.extraInfo ? (
                    <p className="text-sm text-destructive" role="alert">
                      {errors.extraInfo.message}
                    </p>
                  ) : null}
                </div>
              </div>
            </section>

            <section aria-labelledby="package-images-heading">
              <h2
                className="mb-2 font-display text-xl font-semibold"
                id="package-images-heading"
              >
                Package images
              </h2>
              <p className="mb-4 text-sm text-muted-foreground">
                Upload at least one image. Each file must be smaller than 32 MB.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Label
                  className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-control border border-border-strong px-4 font-medium hover:bg-muted"
                  htmlFor="package-images-upload"
                >
                  {uploading ? (
                    <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
                  ) : (
                    <Upload aria-hidden="true" className="size-4" />
                  )}
                  {uploading ? "Uploading…" : "Upload images"}
                </Label>
                {/* A plain input: the Input component's width would undo sr-only. */}
                <input
                  accept="image/*"
                  className="sr-only"
                  disabled={uploading}
                  id="package-images-upload"
                  multiple
                  onChange={handleUpload}
                  type="file"
                />
                {uploading ? (
                  <progress
                    aria-label="Image upload progress"
                    className="h-2 w-40 accent-primary"
                    max={100}
                    value={uploadProgress}
                  />
                ) : null}
              </div>
              {uploadMessage ? (
                <p
                  aria-live="polite"
                  className="mt-3 text-sm text-muted-foreground"
                  role="status"
                >
                  {uploadMessage}
                </p>
              ) : null}
              {errors.images ? (
                <p className="mt-2 text-sm text-destructive" role="alert">
                  {errors.images.message}
                </p>
              ) : null}
              {images.length ? (
                <ul className="mt-4 space-y-2">
                  {images.map((image, index) => (
                    <li
                      className="flex min-h-11 items-center gap-3 rounded-control border border-border bg-card px-3 py-2"
                      key={`${image}-${index}`}
                    >
                      <ImagePlus
                        aria-hidden="true"
                        className="size-4 shrink-0 text-accent"
                      />
                      <span className="min-w-0 flex-1 truncate text-sm">
                        {image}
                      </span>
                      <Button
                        aria-label={`Remove image ${index + 1}`}
                        onClick={() => {
                          const nextImages = images.filter(
                            (_item, imageIndex) => imageIndex !== index,
                          );
                          setValue("images", nextImages, {
                            shouldDirty: true,
                            shouldValidate: true,
                          });
                        }}
                        size="icon"
                        type="button"
                        variant="ghost"
                      >
                        <Trash2 aria-hidden="true" />
                      </Button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>

            <section aria-labelledby="package-menu-heading">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2
                    className="font-display text-xl font-semibold"
                    id="package-menu-heading"
                  >
                    Menu items
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Add items to the menu or leave it empty for now.
                  </p>
                </div>
                <Button
                  onClick={() =>
                    append({
                      id: crypto.randomUUID(),
                      name: "",
                      description: "",
                      foodCategory: "Other",
                      image: "",
                    })
                  }
                  type="button"
                  variant="outline"
                >
                  <Plus aria-hidden="true" />
                  Add menu item
                </Button>
              </div>
              {fields.length ? (
                <div className="space-y-4">
                  {fields.map((field, index) => (
                    <fieldset
                      className="grid gap-4 rounded-card border border-border bg-card p-4 md:grid-cols-2"
                      key={field.id}
                    >
                      <legend className="sr-only">
                        Menu item {index + 1}
                      </legend>
                      <input
                        type="hidden"
                        {...register(`menuItems.${index}.id` as const)}
                      />
                      <div className="space-y-2">
                        <Label htmlFor={`menu-name-${index}`}>Item name</Label>
                        <Input
                          aria-invalid={Boolean(errors.menuItems?.[index]?.name)}
                          id={`menu-name-${index}`}
                          {...register(`menuItems.${index}.name` as const)}
                        />
                        {errors.menuItems?.[index]?.name ? (
                          <p className="text-sm text-destructive" role="alert">
                            {errors.menuItems[index]?.name?.message}
                          </p>
                        ) : null}
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor={`menu-category-${index}`}>
                          Food category
                        </Label>
                        <select
                          className="h-11 w-full rounded-control border border-input bg-card px-3 text-sm"
                          id={`menu-category-${index}`}
                          {...register(
                            `menuItems.${index}.foodCategory` as const,
                          )}
                        >
                          {foodCategories.map((foodCategory) => (
                            <option key={foodCategory} value={foodCategory}>
                              {foodCategory}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label htmlFor={`menu-description-${index}`}>
                          Description
                        </Label>
                        <Textarea
                          className="min-h-16"
                          id={`menu-description-${index}`}
                          {...register(
                            `menuItems.${index}.description` as const,
                          )}
                        />
                        {errors.menuItems?.[index]?.description ? (
                          <p className="text-sm text-destructive" role="alert">
                            {errors.menuItems[index]?.description?.message}
                          </p>
                        ) : null}
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor={`menu-image-${index}`}>
                          Image URL <span className="text-muted-foreground">(optional)</span>
                        </Label>
                        <Input
                          id={`menu-image-${index}`}
                          placeholder="https://"
                          type="url"
                          aria-invalid={Boolean(errors.menuItems?.[index]?.image)}
                          {...register(`menuItems.${index}.image` as const)}
                        />
                        {errors.menuItems?.[index]?.image ? (
                          <p className="text-sm text-destructive" role="alert">
                            Enter a full image URL that starts with https://.
                          </p>
                        ) : (
                          <p className="text-xs text-muted-foreground">
                            Use an image from i.ibb.co, Unsplash, or Cloudinary.
                          </p>
                        )}
                      </div>
                      <div className="flex items-end justify-end">
                        <Button
                          aria-label={`Remove menu item ${index + 1}`}
                          onClick={() => remove(index)}
                          type="button"
                          variant="outline"
                        >
                          <Trash2 aria-hidden="true" />
                          Remove item
                        </Button>
                      </div>
                    </fieldset>
                  ))}
                </div>
              ) : (
                <p className="rounded-card border border-dashed border-border-strong px-4 py-6 text-center text-sm text-muted-foreground">
                  No menu items have been added.
                </p>
              )}
            </section>
          </div>

          <DialogFooter className="mx-0 mb-0 sticky bottom-0 z-10 border-t border-border bg-card p-4 sm:px-7">
            <Button
              disabled={isSubmitting || uploading}
              onClick={() => onOpenChange(false)}
              type="button"
              variant="outline"
            >
              Cancel
            </Button>
            <Button disabled={isSubmitting || uploading} type="submit">
              {isSubmitting ? (
                <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
              ) : null}
              {isSubmitting
                ? "Saving…"
                : packageToEdit
                  ? "Save changes"
                  : "Create package"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
