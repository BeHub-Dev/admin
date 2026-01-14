"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/axios";
import { useAuth } from "@/context/auth-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Image from "next/image";



type ServiceType = {
  _id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  isActive: boolean;
  slug: string;
  sortOrder: number;
};

export default function ServiceTypesPage() {
  // Auth & router
  const router = useRouter();
  const { user, accessToken, isLoading, logout } = useAuth();

  // Service list state
  const [serviceTypes, setServiceTypes] = useState<ServiceType[]>([]);
  const [loadingServices, setLoadingServices] = useState(true);
  const [error, setError] = useState("");

  //sort service types
  const sortedServiceTypes = [...serviceTypes].reverse();

  // Create form state
  const [form, setForm] = useState({
    name: "",
    description: "",
    isActive: true,
    sortOrder: 1,
  });

  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");
  const [createSuccess, setCreateSuccess] = useState("");

  // Protect route
  useEffect(() => {
    if (!isLoading && (!user || user.role !== "admin")) {
      router.push("/login");
    }
  }, [user, isLoading, router]);

  // Fetch service types
  useEffect(() => {
    if (!accessToken) return;

    const fetchServiceTypes = async () => {
      try {
        const res = await api.get("/admin/service-types", {
          headers: {
            Authorization: "Bearer password_auth",
            "X-User-Token": accessToken,
          },
        });

        setServiceTypes(res.data.data.serviceTypes);
      } catch (err: any) {
        setError(
          err.response?.data?.message || "Failed to fetch service types"
        );
      } finally {
        setLoadingServices(false);
      }
    };

    fetchServiceTypes();
  }, [accessToken]);

  //  Create service type
  const handleCreateServiceType = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setCreateError("");
    setCreateSuccess("");

    try {
      const res = await api.post(
        "/admin/service-types",
        { ...form, icon: "scissors-icon" },
        {
          headers: {
            Authorization: "Bearer password_auth",
            "X-User-Token": accessToken,
          },
        }
      );

      setServiceTypes((prev) => [res.data.data.serviceType, ...prev]);

      setForm({
        name: "",
        description: "",
        isActive: true,
        sortOrder: 1,
      });

      setCreateSuccess("Service type created successfully");
    } catch (err: any) {
      setCreateError(
        err.response?.data?.message || "Failed to create service type"
      );
    } finally {
      setCreating(false);
    }
  };

  if (isLoading || !user) {
    return <p className="p-8">Loading...</p>;
  }

  const [deleteMessage, setDeleteMessage] = useState("");

  const handleDeleteServiceType = async (id: string) => {
    if (!confirm("Are you sure you want to delete this service type?")) return;

    try {
      await api.delete(`/admin/service-types/${id}`, {
        headers: {
          Authorization: "Bearer password_auth",
          "X-User-Token": accessToken,
        },
      });

      // Remove from UI immediately
      setServiceTypes((prev) => prev.filter((s) => s._id !== id));

      // Show success message
      setDeleteMessage("Service type deleted successfully");

      // Auto-hide after 5 seconds
      setTimeout(() => setDeleteMessage(""), 5000);
    } catch (err: any) {
      setDeleteMessage(
        err.response?.data?.message || "Failed to delete service type"
      );
      setTimeout(() => setDeleteMessage(""), 5000);
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold">Service Types</h2>

        <div className="flex items-center gap-3">
          {/* Search bar */}
          <div className="relative w-72">
            <input
              type="text"
              placeholder="Search service types"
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

          {/* Create button */}
          <button
            onClick={() => router.push("/service-types/create")}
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

      {/* Cards */}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {sortedServiceTypes.map((service) => (
          <div
            key={service._id}
            onClick={() => router.push(`/service-types/${service._id}`)}
            className="bg-white border rounded-xl p-5 cursor-pointer hover:shadow-md transition"
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-lg">{service.name}</h3>

              <span
                className={`text-xs px-2 py-1 rounded-full border ${
                  service.isActive
                    ? "bg-green-100 text-green-700 border-green-300"
                    : "bg-gray-100 text-gray-500 border-gray-300"
                }`}
              >
                {service.isActive ? "Active" : "Inactive"}
              </span>
            </div>

            <p className="text-sm text-gray-600 mb-4 line-clamp-3">
              {service.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}