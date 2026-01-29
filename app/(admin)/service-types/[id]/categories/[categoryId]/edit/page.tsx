"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { api } from "@/lib/axios";
import { useAuth } from "@/context/auth-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type CategoryForm = {
  _id: string;
  name: string;
  description: string;
  icon: string;
  sortOrder: number;
  isActive: boolean;
  requiresLicense: boolean;
  requiresSpecialEquipment: boolean;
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

export default function EditCategoryPage() {
  const router = useRouter();
  const { accessToken } = useAuth();
  const params = useParams<{ id: string; categoryId: string }>();
  const serviceTypeId = params.id;
  const categoryId = params.categoryId;

  const [form, setForm] = useState<CategoryForm | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!accessToken) return;

    const fetchCategory = async () => {
      try {
        const res = await api.get(`/admin/service-categories/${categoryId}`, {
          headers: {
            Authorization: "Bearer password_auth",
            "X-User-Token": accessToken,
          },
        });

        const c = res.data.data.category;

        setForm({
          _id: c._id,
          name: c.name,
          description: c.description,
          icon: c.icon,
          sortOrder: c.sortOrder,
          isActive: c.isActive,
          requiresLicense: c.requiresLicense,
          requiresSpecialEquipment: c.requiresSpecialEquipment,
        });
      } catch {
        setError("Failed to load category");
      }
    };

    fetchCategory();
  }, [categoryId, accessToken]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;

    try {
      setSaving(true);

      await api.put(
        `/admin/service-categories/${categoryId}`,
        {
          name: form.name,
          description: form.description,
          icon: form.icon,
          sortOrder: form.sortOrder,
          isActive: form.isActive,
        },
        {
          headers: {
            Authorization: "Bearer password_auth",
            "X-User-Token": accessToken,
          },
        }
      );

      router.push(`/service-types/${serviceTypeId}/categories/${categoryId}`);
    } catch {
      setError("Failed to update category");
    } finally {
      setSaving(false);
    }
  };

  if (!form) return <p className="p-8">Loading...</p>;

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Edit Category</CardTitle>
        </CardHeader>

        <CardContent>
          {error && <p className="text-red-500 mb-4">{error}</p>}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Name"
              value={form.name}
              onChange={(v) => setForm({ ...form, name: v })}
            />

            <Textarea
              label="Description"
              value={form.description}
              onChange={(v) => setForm({ ...form, description: v })}
            />

            <Input
              label="Icon"
              value={form.icon}
              onChange={(v) => setForm({ ...form, icon: v })}
            />

            <Input
              label="Sort Order"
              type="number"
              value={form.sortOrder}
              onChange={(v) => setForm({ ...form, sortOrder: Number(v) })}
            />

            {/* ACTIVITY TOGGLE */}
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

            {/* REQUIRES LICENSE TOGGLE */}
            <div className="border rounded-xl px-4 py-3 flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">
                Requires License
              </span>

              <button
                type="button"
                onClick={() =>
                  setForm({
                    ...form,
                    requiresLicense: !form.requiresLicense,
                  })
                }
                className={`relative w-12 h-6 rounded-full transition-colors duration-300 ${
                  form.requiresLicense ? "bg-[#FFB320]" : "bg-gray-300"
                } cursor-pointer`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition-transform duration-300 ${
                    form.requiresLicense ? "translate-x-6" : "translate-x-0"
                  }`}
                />
              </button>
            </div>

            {/* REQUIRES SPECIAL EQUIPMENT TOGGLE */}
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
                className={`relative w-12 h-6 rounded-full transition-colors duration-300
                ${
                  form.requiresSpecialEquipment ? "bg-[#FFB320]" : "bg-gray-300"
                } cursor-pointer`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition-transform duration-300 ${
                    form.requiresSpecialEquipment
                      ? "translate-x-6"
                      : "translate-x-0"
                  } `}
                />
              </button>
            </div>

            <Button
              type="submit"
              disabled={saving}
              className="bg-[#FFB320] text-white"
            >
              {saving ? "Saving..." : "Save Changes"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
