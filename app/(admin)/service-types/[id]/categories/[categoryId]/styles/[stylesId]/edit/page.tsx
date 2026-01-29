"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { api } from "@/lib/axios";
import { useAuth } from "@/context/auth-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type ServiceType = {
  _id: string;
  name: string;
  icon: string;
};

type Category = {
  _id: string;
  name: string;
  description: string;
  icon?: string;
};

type StyleImage = {
  url: string;
  _id: string;
};

type StyleOption = {
  _id: string;
  style: string;
  optionType: string;
  name: string;
  priceType: string;
  price: number;
  isRequired: boolean;
  isActive: boolean;
  sortOrder: number;
  description?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
};

type StyleForm = {
  _id: string;
  name: string;
  basePrice: number;
  currency: string;
  duration: number;
  isActive: boolean;
  images: StyleImage[];
  serviceType: ServiceType;
  category: Category;
  options: StyleOption[];
};

type InputProps = {
  label: string;
  value: string | number;
  type?: string;
  onChange: (value: string) => void;
};

type TextareaProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
};

type SelectProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
};

function Input({ label, value, onChange, type = "text" }: InputProps) {
  return (
    <div>
      <label className="block text-sm font-medium mb-1">{label}</label>
      <input
        type={type}
        className="w-full border rounded px-3 py-2"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

function Textarea({ label, value, onChange }: TextareaProps) {
  return (
    <div>
      <label className="block text-sm font-medium mb-1">{label}</label>
      <textarea
        className="w-full border rounded px-3 py-2"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

function Select({ label, value, onChange, options }: SelectProps) {
  return (
    <div>
      <label className="block text-sm font-medium mb-1">{label}</label>
      <select
        className="w-full border rounded px-3 py-2 bg-white"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export default function EditStylePage() {
  const router = useRouter();
  const { accessToken } = useAuth();
  const params = useParams<{
    id: string;
    categoryId: string;
    stylesId: string;
  }>();
  const serviceTypeId = params.id;
  const categoryId = params.categoryId;
  const styleId = params.stylesId;

  const [form, setForm] = useState<StyleForm | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [deletingImages, setDeletingImages] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [dragOver, setDragOver] = useState(false);

  // Currency options - only USD
  const currencyOptions = [{ value: "USD", label: "USD - US Dollar" }];

  useEffect(() => {
    if (!accessToken) return;

    const fetchStyle = async () => {
      try {
        const res = await api.get(`/admin/styles/${styleId}`, {
          headers: {
            Authorization: "Bearer password_auth",
            "X-User-Token": accessToken,
          },
        });

        const data = res.data.data;
        setForm({
          _id: data.style._id,
          name: data.style.name,
          basePrice: data.style.basePrice,
          currency: data.style.currency || "USD",
          duration: data.style.duration,
          isActive: data.style.isActive,
          images: data.style.images || [],
          serviceType: data.style.serviceType,
          category: data.style.category,
          options: data.options || [],
        });
      } catch {
        setError("Failed to load style");
      }
    };

    fetchStyle();
  }, [styleId, accessToken]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      const fileArray = Array.from(files);
      if (fileArray.length > 10) {
        alert("You can only upload up to 10 images");
        return;
      }
      setSelectedFiles(fileArray);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);

    const files = e.dataTransfer.files;
    if (files) {
      const fileArray = Array.from(files);
      if (fileArray.length > 10) {
        alert("You can only upload up to 10 images");
        return;
      }
      setSelectedFiles(fileArray);
    }
  };

  const uploadImages = async () => {
    if (selectedFiles.length === 0) return;

    if (selectedFiles.length > 10) {
      alert("You can only upload up to 10 images");
      return;
    }

    try {
      setUploadingImages(true);
      const formData = new FormData();

      selectedFiles.forEach((file) => {
        formData.append("images", file);
      });

      const res = await api.post(`/admin/styles/${styleId}/images`, formData, {
        headers: {
          Authorization: "Bearer password_auth",
          "X-User-Token": accessToken,
          "Content-Type": "multipart/form-data",
        },
      });

      // Refresh style data to get new images
      const styleRes = await api.get(`/admin/styles/${styleId}`, {
        headers: {
          Authorization: "Bearer password_auth",
          "X-User-Token": accessToken,
        },
      });

      setForm({
        ...form!,
        images: styleRes.data.data.style.images || [],
      });
      setSelectedFiles([]);
      alert("Images uploaded successfully!");
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to upload images");
    } finally {
      setUploadingImages(false);
    }
  };

  const deleteImage = async (imageUrl: string, imageId: string) => {
    if (!confirm("Are you sure you want to delete this image?")) return;

    try {
      setDeletingImages([...deletingImages, imageId]);
      await api.delete(`/admin/styles/${styleId}/images`, {
        headers: {
          Authorization: "Bearer password_auth",
          "X-User-Token": accessToken,
        },
        params: { imageUrl },
      });

      // Remove image from local state
      setForm({
        ...form!,
        images: form!.images.filter((img) => img._id !== imageId),
      });
      alert("Image deleted successfully!");
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to delete image");
    } finally {
      setDeletingImages(deletingImages.filter((id) => id !== imageId));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;

    try {
      setSaving(true);

      await api.put(
        `/admin/styles/${styleId}`,
        {
          name: form.name,
          basePrice: form.basePrice,
          currency: form.currency,
          duration: form.duration,
          isActive: form.isActive,
        },
        {
          headers: {
            Authorization: "Bearer password_auth",
            "X-User-Token": accessToken,
          },
        }
      );

      router.push(
        `/service-types/${serviceTypeId}/categories/${categoryId}/styles/${styleId}`
      );
    } catch {
      setError("Failed to update style");
    } finally {
      setSaving(false);
    }
  };

  if (!form) return <p className="p-8">Loading...</p>;

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Edit Style</CardTitle>
        </CardHeader>

        <CardContent>
          {error && <p className="text-red-500 mb-4">{error}</p>}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Basic Information</h3>

              <Input
                label="Name"
                value={form.name}
                onChange={(v) => setForm({ ...form, name: v })}
              />

              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Base Price"
                  type="number"
                  value={form.basePrice}
                  onChange={(v) => setForm({ ...form, basePrice: Number(v) })}
                />

                <Select
                  label="Currency"
                  value={form.currency}
                  onChange={(v) => setForm({ ...form, currency: v })}
                  options={currencyOptions}
                />
              </div>

              <Input
                label="Duration (minutes)"
                type="number"
                value={form.duration}
                onChange={(v) => setForm({ ...form, duration: Number(v) })}
              />

              <div className="border rounded-xl px-4 py-3 flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">
                  Activity Status
                  <p className="opacity-70">Is this Style currently active?</p>
                </span>

                <button
                  type="button"
                  onClick={() => setForm({ ...form, isActive: !form.isActive })}
                  className={`relative w-12 h-6 rounded-full transition-colors duration-300
                    ${
                      form.isActive ? "bg-[#FFB320]" : "bg-gray-300"
                    } cursor-pointer`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white
                      transition-transform duration-300
                      ${form.isActive ? "translate-x-6" : "translate-x-0"}`}
                  />
                </button>
              </div>
            </div>

            {/* Images Section */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Style Images</h3>

              {/* Current Images */}
              {form.images.length > 0 && (
                <div className="space-y-3">
                  <p className="text-sm text-gray-600">Current Images:</p>
                  <div className="grid grid-cols-3 gap-4">
                    {form.images.map((image) => (
                      <div key={image._id} className="relative group">
                        <img
                          src={image.url}
                          alt="Style"
                          className="w-full h-32 object-cover rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => deleteImage(image.url, image._id)}
                          disabled={deletingImages.includes(image._id)}
                          className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                        >
                          {deletingImages.includes(image._id) ? "..." : "x"}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Upload New Images */}
              <div className="space-y-3">
                <p className="text-sm text-gray-600">
                  Upload New Images (up to 10):
                </p>

                {/* Drag and Drop Area */}
                <div
                  className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                    dragOver
                      ? "border-[#FFB320] bg-yellow-50"
                      : "border-gray-300"
                  }`}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                >
                  <input
                    type="file"
                    id="image-upload"
                    multiple
                    accept="image/*"
                    className="hidden"
                    onChange={handleFileSelect}
                  />
                  <label
                    htmlFor="image-upload"
                    className="cursor-pointer block"
                  >
                    <div className="text-gray-500">
                      <p className="mb-2">Drag & drop images here or</p>
                      <Button type="button" variant="outline">
                        Browse Files
                      </Button>
                    </div>
                  </label>
                </div>

                {/* Selected Files Preview */}
                {selectedFiles.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-sm font-medium">
                      Selected Files ({selectedFiles.length}):
                    </p>
                    <div className="space-y-1">
                      {selectedFiles.map((file, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between text-sm"
                        >
                          <span className="truncate">{file.name}</span>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedFiles(
                                selectedFiles.filter((_, i) => i !== index)
                              );
                            }}
                            className="text-red-500 hover:text-red-700"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                    <Button
                      type="button"
                      onClick={uploadImages}
                      disabled={uploadingImages || selectedFiles.length === 0}
                      className="bg-[#FFB320] text-white"
                    >
                      {uploadingImages
                        ? "Uploading..."
                        : `Upload ${selectedFiles.length} Image(s)`}
                    </Button>
                  </div>
                )}
              </div>
            </div>

            {/* Service Type and Category (Read-only) */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Category Information</h3>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Service Type
                  </label>
                  <div className="border rounded px-3 py-2 bg-gray-50">
                    {form.serviceType?.name || "—"}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Category
                  </label>
                  <div className="border rounded px-3 py-2 bg-gray-50">
                    {form.category?.name || "—"}
                  </div>
                </div>
              </div>
            </div>

            {/* Options */}

            {/* Form Actions */}
            <div className="flex gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
              >
                Cancel
              </Button>

              <Button
                type="submit"
                disabled={saving}
                className="bg-[#FFB320] text-white"
              >
                {saving ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
