"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { api } from "@/lib/axios";
import { useAuth } from "@/context/auth-context";

type Category = {
  _id: string;
  name: string;
  description: string;
  icon: string;
  isActive: boolean;
  requiresLicense: boolean;
  requiresSpecialEquipment: boolean;
  totalProviders: number;
  totalBookings: number;
  averageRating: number;
  createdBy?: {
    fullName: string;
  };
  createdAt: string;
  updatedAt: string;
};

type ToggleProps = {
  enabled: boolean;
};

export default function CategoryDetails() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const { accessToken } = useAuth();

  const [category, setCategory] = useState<Category | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const Toggle = ({ enabled }: ToggleProps) => (
    <div
      className={`relative w-12 h-6 rounded-full cursor-pointer transition-colors ${
        enabled ? "bg-[#FFB320]" : "bg-gray-300"
      }`}
    >
      <span
        className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
          enabled ? "translate-x-6" : "translate-x-0"
        }`}
      />
    </div>
  );

  useEffect(() => {
    if (!accessToken) return;

    const fetchCategory = async () => {
      try {
        const res = await api.get(`/admin/service-categories/${params.id}`, {
          headers: {
            Authorization: "Bearer password_auth",
            "X-User-Token": accessToken,
          },
        });

        // CORRECT RESPONSE HANDLING
        setCategory(res.data.data.category);
      } catch (err: any) {
        setError(err.response?.data?.message || "Failed to load category");
      } finally {
        setLoading(false);
      }
    };

    fetchCategory();
  }, [accessToken, params.id]);

  // RENDER GUARDS (CRITICAL)
  if (loading) {
    return <div className="p-6">Loading category...</div>;
  }

  if (error) {
    return <div className="p-6 text-red-500">{error}</div>;
  }

  if (!category) {
    return <div className="p-6">Category not found</div>;
  }

  return (
    <div className="p-6 space-y-8">
      {/* CATEGORY DETAILS */}
      <section className="flex justify-center">
        <Card className="w-full bg-white rounded-3xl px-8 py-6">
          {/* HEADER */}
          <div className="flex justify-between items-start mb-8">
            {/* LEFT */}
            <div className="space-y-2">
              {/* STATUS */}
              <span
                className={`inline-block px-4 py-1 rounded-full text-sm font-medium ${
                  category.isActive
                    ? "bg-green-100 text-green-700"
                    : "bg-gray-100 text-gray-500"
                }`}
              >
                {category.isActive ? "Active" : "Inactive"}
              </span>

              {/* NAME */}
              <h1 className="text-2xl font-semibold text-gray-900">
                {category.name}
              </h1>

              {/* ID */}
              <p className="text-sm text-gray-500">ID: {category._id}</p>
            </div>

            {/* RIGHT */}
            <button
              onClick={() =>
                router.push(`/service-categories/${category._id}/edit`)
              }
              className="
                px-5 py-2.5
                rounded-md
                bg-[#FFB320]
                text-white
                text-sm
                font-medium
                cursor-pointer
                hover:opacity-90
                transition
              "
            >
              Edit Category
            </button>
          </div>

          {/* BODY */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* DESCRIPTION */}
            <div>
              <p className="text-sm text-gray-500 mb-1">Description</p>
              <p className="text-sm text-gray-800 font-semibold">
                {category.description || "—"}
              </p>
            </div>

            {/* ICON */}
            <div>
              <p className="text-sm text-gray-500 mb-1">Icon</p>
              <p className="text-sm text-gray-800 font-semibold">
                {category.icon}
              </p>
            </div>

            {/* LICENSE TOGGLE */}
            <div>
              <p className="text-sm text-gray-500 mb-2">Requires License</p>
              <Toggle enabled={category.requiresLicense} />
            </div>

            {/* EQUIPMENT TOGGLE */}
            <div>
              <p className="text-sm text-gray-500 mb-2">
                Requires Special Equipment
              </p>
              <Toggle enabled={category.requiresSpecialEquipment} />
            </div>

            {/* CREATED BY */}
            <div>
              <p className="text-sm text-gray-500 mb-1">Created By</p>
              <p className="text-sm text-gray-800 font-semibold">
                 {category.createdBy?.fullName ?? "Unknown"}
              </p>
            </div>

            {/* CREATED AT */}
            <div>
              <p className="text-sm text-gray-500 mb-1">Created At</p>
              <p className="text-sm text-gray-800 font-semibold">
                {new Date(category.createdAt).toLocaleString()}
              </p>
            </div>

            {/* UPDATED AT */}
            <div>
              <p className="text-sm text-gray-500 mb-1">Updated At</p>
              <p className="text-sm text-gray-800 font-semibold">
                {new Date(category.updatedAt).toLocaleString()}
              </p>
            </div>
          </div>
        </Card>
      </section>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-sm text-gray-500 mb-1">{label}</p>
      <p className="text-sm font-semibold text-gray-800">{value}</p>
    </div>
  );
}
