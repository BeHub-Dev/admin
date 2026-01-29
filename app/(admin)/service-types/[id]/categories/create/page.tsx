"use client";

import { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { api } from "@/lib/axios";
import { useAuth } from "@/context/auth-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type CategoryForm = {
  name: string;
  description: string;
  icon: string;
  sortOrder: number;
  isActive: boolean;
  requiresLicense: boolean;
  requiresSpecialEquipment: boolean;
};

export default function CreateCategoryPage() {
  const router = useRouter();
  const { accessToken } = useAuth();
  const params = useParams<{ id: string }>();
  const serviceTypeId = params?.id;

  const [form, setForm] = useState<CategoryForm>({
    name: "",
    description: "",
    icon: "",
    sortOrder: 0,
    isActive: true,
    requiresLicense: false,
    requiresSpecialEquipment: false,
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accessToken) return;

    if (!serviceTypeId) {
      setError(
        "Service type is missing. Please create category from a service type."
      );
      return;
    }

    try {
      setSaving(true);

      await api.post(`/admin/service-types/${serviceTypeId}/categories`, 
        form, 
        {
        headers: {
          Authorization: "Bearer password_auth",
          "X-User-Token": accessToken,
        },
      });

      router.back(); //back to the service details page
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to create category");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Create Category</CardTitle>
        </CardHeader>
        <CardContent>
          {error && <p className="text-red-500 mb-4">{error}</p>}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name */}
            <div>
              <label className="block text-sm font-medium mb-1">Name</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full border rounded px-3 py-2"
                required
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium mb-1">
                Description
              </label>
              <textarea
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                className="w-full border rounded px-3 py-2"
              />
            </div>

            {/* Icon */}
            <div>
              <label className="block text-sm font-medium mb-1">Icon</label>
              <input
                type="text"
                value={form.icon}
                onChange={(e) => setForm({ ...form, icon: e.target.value })}
                className="w-full border rounded px-3 py-2"
              />
            </div>

            {/* Sort Order */}
            <div>
              <label className="block text-sm font-medium mb-1">
                Sort Order
              </label>
              <input
                type="number"
                value={form.sortOrder}
                onChange={(e) =>
                  setForm({ ...form, sortOrder: Number(e.target.value) })
                }
                className="w-full border rounded px-3 py-2"
              />
            </div>

            {/* Activity Toggle */}
            <div className="border rounded-xl px-4 py-3 flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">
                Activity Status
                <p className="opacity-70">Is this Style currently active?</p>
              </span>
              <button
                type="button"
                onClick={() => setForm({ ...form, isActive: !form.isActive })}
                className={`relative w-12 h-6 rounded-full  cursor-pointer transition-colors duration-300 ${
                  form.isActive ? "bg-[#FFB320]" : "bg-gray-300"
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition-transform duration-300 ${
                    form.isActive ? "translate-x-6" : "translate-x-0"
                  }`}
                />
              </button>
            </div>

            {/* Requires License Toggle */}
            <div className="border rounded-xl px-4 py-3 flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">
                Requires License
              </span>
              <button
                type="button"
                onClick={() =>
                  setForm({ ...form, requiresLicense: !form.requiresLicense })
                }
                className={`relative w-12 h-6 rounded-full  cursor-pointer transition-colors duration-300 ${
                  form.requiresLicense ? "bg-[#FFB320]" : "bg-gray-300"
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition-transform duration-300 ${
                    form.requiresLicense ? "translate-x-6" : "translate-x-0"
                  }`}
                />
              </button>
            </div>

            {/* Requires Special Equipment Toggle */}
            <div className="border rounded-xl px-4 py-3 flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">
                Requires Special Equipment
              </span>
              <button
                type="button"
                onClick={() =>
                  setForm({
                    ...form,
                    requiresSpecialEquipment: !form.requiresSpecialEquipment,
                  })
                }
                className={`relative w-12 h-6 rounded-full  cursor-pointer transition-colors duration-300 ${
                  form.requiresSpecialEquipment ? "bg-[#FFB320]" : "bg-gray-300"
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition-transform duration-300 ${
                    form.requiresSpecialEquipment
                      ? "translate-x-6"
                      : "translate-x-0"
                  }`}
                />
              </button>
            </div>

            {/* Submit */}
            <Button
              type="submit"
              disabled={saving}
              className="bg-[#FFB320] text-white"
            >
              {saving ? "Saving..." : "Create Category"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
