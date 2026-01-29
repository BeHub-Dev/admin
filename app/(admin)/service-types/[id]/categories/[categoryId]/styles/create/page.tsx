"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { api } from "@/lib/axios";
import { useAuth } from "@/context/auth-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type InputProps = {
  label: string;
  value: string | number;
  type?: string;
  onChange: (value: string) => void;
  placeholder?: string;
};

type TextareaProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
};

type SelectProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
};

function Input({
  label,
  value,
  onChange,
  type = "text",
  placeholder = "",
}: InputProps) {
  return (
    <div>
      <label className="block text-sm font-medium mb-1">{label}</label>
      <input
        type={type}
        className="w-full border rounded px-3 py-2"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
    </div>
  );
}

function Textarea({ label, value, onChange, placeholder = "" }: TextareaProps) {
  return (
    <div>
      <label className="block text-sm font-medium mb-1">{label}</label>
      <textarea
        className="w-full border rounded px-3 py-2"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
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

type StyleFormData = {
  name: string;
  basePrice: number;
  currency: string;
  duration: number;
  isActive: boolean;
  images: File[];
};

export default function CreateStylePage() {
  const router = useRouter();
  const { accessToken } = useAuth();
  const params = useParams<{ id: string; categoryId: string }>();
  const serviceTypeId = params.id;
  const categoryId = params.categoryId;

  const [form, setForm] = useState<StyleFormData>({
    name: "",
    basePrice: 0,
    currency: "USD",
    duration: 60, // Default 60 minutes
    isActive: true,
    images: [],
  });
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [dragOver, setDragOver] = useState(false);

  // Currency options - only USD
  const currencyOptions = [{ value: "USD", label: "USD - US Dollar" }];

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      const fileArray = Array.from(files);
      if (fileArray.length > 10) {
        alert("You can only upload up to 10 images");
        return;
      }
      setForm({ ...form, images: fileArray });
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
      setForm({ ...form, images: fileArray });
    }
  };

  const removeImage = (index: number) => {
    const newImages = [...form.images];
    newImages.splice(index, 1);
    setForm({ ...form, images: newImages });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!form.name.trim()) {
      setError("Style name is required");
      return;
    }

    if (form.basePrice <= 0) {
      setError("Base price must be greater than 0");
      return;
    }

    if (form.duration <= 0) {
      setError("Duration must be greater than 0");
      return;
    }

    if (form.images.length === 0) {
      setError("At least one image is required");
      return;
    }

    try {
      setCreating(true);
      setError("");

      // First, create the style
      const createRes = await api.post(
        `/admin/categories/${categoryId}/styles`,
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

      const newStyleId = createRes.data.data._id;

      // Then, upload images if there are any
      if (form.images.length > 0) {
        const formData = new FormData();
        form.images.forEach((file) => {
          formData.append("images", file);
        });

        await api.post(`/admin/styles/${newStyleId}/images`, formData, {
          headers: {
            Authorization: "Bearer password_auth",
            "X-User-Token": accessToken,
            "Content-Type": "multipart/form-data",
          },
        });
      }

      // Redirect to the new style details page
      router.push(
        `/service-types/${serviceTypeId}/categories/${categoryId}/styles/${newStyleId}`
      );
      router.refresh();
    } catch (err: any) {
      console.error("Create style error:", err);
      setError(err.response?.data?.message || "Failed to create style");
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Create New Style</CardTitle>
        </CardHeader>

        <CardContent>
          {error && <p className="text-red-500 mb-4">{error}</p>}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Basic Information</h3>

              <Input
                label="Style Name *"
                value={form.name}
                onChange={(v) => setForm({ ...form, name: v })}
                placeholder="Enter style name"
              />

              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Base Price *"
                  type="number"
                  value={form.basePrice}
                  onChange={(v) => setForm({ ...form, basePrice: Number(v) })}
                  placeholder="0.00"
                />

                <Select
                  label="Currency *"
                  value={form.currency}
                  onChange={(v) => setForm({ ...form, currency: v })}
                  options={currencyOptions}
                />
              </div>

              <Input
                label="Duration (minutes) *"
                type="number"
                value={form.duration}
                onChange={(v) => setForm({ ...form, duration: Number(v) })}
                placeholder="60"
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
              <h3 className="text-lg font-medium">Style Images *</h3>
              <p className="text-sm text-gray-600">
                Upload at least one image (up to 10 images allowed)
              </p>

              {/* Selected Images Preview */}
              {form.images.length > 0 && (
                <div className="space-y-3">
                  <p className="text-sm font-medium">
                    Selected Images ({form.images.length}):
                  </p>
                  <div className="grid grid-cols-3 gap-4">
                    {form.images.map((file, index) => (
                      <div key={index} className="relative group">
                        <div className="w-full h-32 border rounded-lg flex items-center justify-center bg-gray-50">
                          <div className="text-center">
                            <p className="text-xs text-gray-500 truncate px-2">
                              {file.name}
                            </p>
                            <p className="text-xs text-gray-400 mt-1">
                              {(file.size / 1024).toFixed(1)} KB
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Upload Area */}
              <div className="space-y-3">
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
                      <svg
                        className="mx-auto h-12 w-12 text-gray-400"
                        stroke="currentColor"
                        fill="none"
                        viewBox="0 0 48 48"
                        aria-hidden="true"
                      >
                        <path
                          d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                          strokeWidth={2}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      <p className="mt-2">Drag & drop images here or</p>
                      <Button type="button" variant="outline" className="mt-2">
                        Browse Files
                      </Button>
                      <p className="mt-2 text-xs text-gray-500">
                        PNG, JPG, GIF up to 10MB each
                      </p>
                    </div>
                  </label>
                </div>
              </div>
            </div>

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
                disabled={creating}
                className="bg-[#FFB320] text-white"
              >
                {creating ? "Creating..." : "Create Style"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
