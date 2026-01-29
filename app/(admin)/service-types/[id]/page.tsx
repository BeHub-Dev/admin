"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { api } from "@/lib/axios";
import { useAuth } from "@/context/auth-context";
import { Card } from "@/components/ui/card";
import Image from "next/image";

type ServiceTypeDetails = {
  _id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  isActive: boolean;
  sortOrder: number;
  slug: string;
  createdAt: string;
  updatedAt: string;
  createdBy: {
    _id: string;
    email: string;
    fullName: string;
  };
};

type ServiceCategory = {
  _id: string;
  name: string;
  description: string;
  isActive: boolean;
};

export default function ServiceTypeDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { accessToken } = useAuth();

  const [service, setService] = useState<ServiceTypeDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [categories, setCategories] = useState<ServiceCategory[]>([]);

  const params = useParams<{ id: string; categoryId: string }>();
  const serviceTypeId = params.id; // service type
  

  useEffect(() => {
    if (!accessToken) return;

    const fetchService = async () => {
      try {
        const res = await api.get(`/admin/service-types/${id}`, {
          headers: {
            Authorization: "Bearer password_auth",
            "X-User-Token": accessToken,
          },
        });

        setService(res.data.data.serviceType);
      } catch (err: any) {
        setError(
          err.response?.data?.message || "Failed to load service details"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchService();
  }, [id, accessToken]);

  useEffect(() => {
    if (!accessToken) return;

    const fetchCategories = async () => {
      try {
        const res = await api.get("/admin/service-categories", {
          headers: {
            Authorization: "Bearer password_auth",
            "X-User-Token": accessToken,
          },
        });

        setCategories(res.data.data.categories || []);
      } catch (err: any) {
        setError(
          err.response?.data?.message || "Failed to load service categories"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, [accessToken]);


  if (loading) return <p className="p-8">Loading...</p>;
  if (error) return <p className="p-8 text-red-500">{error}</p>;
  if (!service) return null;

  return (
    <div className="p-6 space-y-8">
      {/* SERVICE DETAILS SECTION */}
      <section className="flex justify-center">
        <Card className="w-full bg-white rounded-3xl px-8 py-6">
          {/* HEADER */}
          <div className="flex justify-between items-start mb-8">
            {/* LEFT */}
            <div className="space-y-2">
              {/* ACTIVITY */}
              <span
                className={`inline-block px-4 py-1 rounded-full text-sm font-medium ${
                  service.isActive
                    ? "bg-green-100 text-green-700"
                    : "bg-gray-100 text-gray-500"
                }`}
              >
                {service.isActive ? "Active" : "Inactive"}
              </span>

              {/* NAME */}
              <h1 className="text-2xl font-semibold text-gray-900">
                {service.name}
              </h1>

              {/* ID */}
              <p className="text-sm text-gray-500">ID: {service._id}</p>
            </div>

            {/* RIGHT */}
            <button
              onClick={() => router.push(`/service-types/${service._id}/edit`)}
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
              Edit Service Type
            </button>
          </div>

          {/* BODY */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* DESCRIPTION */}
            <div>
              <p className="text-sm text-gray-500 mb-1">Description</p>
              <p className="text-sm text-gray-800 font-semibold">
                {service.description || "—"}
              </p>
            </div>

            {/* ICON */}
            <div>
              <p className="text-sm text-gray-500 mb-1">Icon</p>
              <p className="text-sm text-gray-800 font-semibold">
                {service.icon || "—"}
              </p>
            </div>

            {/* CREATED BY */}
            <div>
              <p className="text-sm text-gray-500 mb-1">Created By</p>
              <p className="text-sm text-gray-800 font-semibold">
                {service.createdBy?.fullName || "—"}
              </p>
            </div>

            {/* CREATED AT */}
            <div>
              <p className="text-sm text-gray-500 mb-1">Created At</p>
              <p className="text-sm text-gray-800 font-semibold">
                {new Date(service.createdAt).toLocaleString()}
              </p>
            </div>

            {/* UPDATED AT */}
            <div>
              <p className="text-sm text-gray-500 mb-1">Updated At</p>
              <p className="text-sm text-gray-800 font-semibold">
                {new Date(service.updatedAt).toLocaleString()}
              </p>
            </div>
          </div>
        </Card>
      </section>
      {/* SERVICE CATEGORIES SECTION */}
      <section>
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-semibold">Service Categories</h2>

          <div className="flex items-center gap-3">
            {/* Search */}
            <div className="relative w-72">
              <input
                type="text"
                placeholder="Search service categories"
                disabled
                className="
                  w-full pl-4 pr-10 py-2
                  rounded-full
                  border border-gray-300
                  bg-white
                  text-sm
                  text-gray-600
                  cursor-not-allowed
                "
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                <Image
                  src="/icons/search.png"
                  alt="Search"
                  width={18}
                  height={18}
                />
              </span>
            </div>

            {/* Create */}
            <button
              onClick={() =>
                router.push(`/service-types/${service._id}/categories/create`)
              }
              className="cursor-pointer"
            >
              <Image
                src="/icons/plus.png"
                alt="Create"
                width={40}
                height={40}
              />
            </button>
          </div>
        </div>

        {/* ERROR */}
        {error && <p className="text-red-500 mb-4">{error}</p>}

        {/* GRID */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading
            ? [...Array(6)].map((_, i) => (
                <div
                  key={i}
                  className="h-36 bg-gray-200 animate-pulse rounded-xl"
                />
              ))
            : categories.map((category) => (
                <Card
                  key={category._id}
                  onClick={() =>
                    router.push(
                      `/service-types/${serviceTypeId}/categories/${category._id}`
                    )
                  }
                  className="cursor-pointer rounded-xl p-5 hover:shadow-md transition"
                >
                  {/* Top */}
                  <div className="flex justify-between items-center mb-3">
                    <h3 className="font-semibold text-lg text-gray-900">
                      {category.name}
                    </h3>

                    <span
                      className={`text-xs px-2 py-1 rounded-full ${
                        category.isActive
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {category.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>

                  {/* Description */}
                  <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                    {category.description}
                  </p>
                </Card>
              ))}
        </div>
      </section>
    </div>
  );
}

function InfoCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="border rounded-xl p-4 bg-gray-50">
      <p className="text-sm text-gray-500 mb-1">{label}</p>
      <p className="text-sm font-medium text-gray-900 wrap-break-words">{value}</p>
    </div>
  );
}
