"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/axios";
import { useAuth } from "@/context/auth-context";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type CreateServiceTypeForm = {
  name: string;
  description: string;
  icon: string;
  sortOrder: number;
};

export default function CreateServiceTypePage() {
  const router = useRouter();
  const { accessToken } = useAuth();

  const [form, setForm] = useState<CreateServiceTypeForm>({
    name: "",
    description: "",
    icon: "",
    sortOrder: 0,
  });

  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accessToken) return;

    try {
      setSaving(true);
      setError(null);

      await api.post(
        "/admin/service-types",
        {
          ...form,
          isActive,
        },
        {
          headers: {
            Authorization: "Bearer password_auth",
            "X-User-Token": accessToken,
          },
        }
      );

      router.push("/service-types");
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to create service type");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Create Service Type</CardTitle>
        </CardHeader>

        <CardContent>
          {error && <p className="text-red-500 mb-4">{error}</p>}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* NAME */}
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700">Name</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
                className="w-full border rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-[#FFB320]/40 outline-none"
              />
            </div>

            {/* DESCRIPTION */}
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700">
                Description
              </label>
              <textarea
                rows={4}
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                className="w-full border rounded-md px-3 py-2 text-sm resize-none focus:ring-2 focus:ring-[#FFB320]/40 outline-none"
              />
            </div>

            {/* ICON */}
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700">Icon</label>
              <input
                type="text"
                value={form.icon}
                onChange={(e) => setForm({ ...form, icon: e.target.value })}
                className="w-full border rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-[#FFB320]/40 outline-none"
              />
            </div>

            {/* SORT ORDER */}
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700">
                Sort Order
              </label>
              <input
                type="number"
                value={form.sortOrder}
                onChange={(e) =>
                  setForm({
                    ...form,
                    sortOrder: Number(e.target.value),
                  })
                }
                className="w-full border rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-[#FFB320]/40 outline-none"
              />
            </div>

            {/* ACTIVITY TOGGLE */}
            <div className="border rounded-xl px-4 py-3 flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">
                Activity Status
                <p className="opacity-70">Is this Style currently active?</p>
              </span>

              <button
                type="button"
                onClick={() => setIsActive((prev: boolean) => !prev)}
                className={`relative w-12 h-6 rounded-full transition-colors duration-300 cursor-pointer
                  ${isActive ? "bg-[#FFB320]" : "bg-gray-300"}
                `}
              >
                <span
                  className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white
                    transition-transform duration-300
                    ${isActive ? "translate-x-6" : "translate-x-0"}
                  `}
                />
              </button>
            </div>

            {/* SUBMIT */}
            <Button
              type="submit"
              disabled={saving}
              className="bg-[#FFB320] text-white"
            >
              {saving ? "Saving..." : "Create Service Type"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
