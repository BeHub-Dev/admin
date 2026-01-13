"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/axios";
import { useAuth } from "@/context/auth-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScissorsIcon } from "@heroicons/react/24/solid";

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
    <div className="p-8 space-y-6">
      {/* Service Types */}
      <section className="bg-white rounded-lg border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
          <h2 className="text-lg font-semibold text-gray-800">Service Types</h2>
          <Button type="submit" disabled={creating}>
            {creating ? "Creating..." : "Create Service Type"}
          </Button>

          {/* delete response message can appear here later */}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500">
                <th className="px-6 py-3 font-medium">Name</th>
                <th className="px-6 py-3 font-medium">Description</th>
                <th className="px-6 py-3 font-medium">Icon</th>
                <th className="px-6 py-3 font-medium">Status</th>
                <th className="px-6 py-3 font-medium">Sort Order</th>
              </tr>
            </thead>

            <tbody>
              {sortedServiceTypes.map((service) => (
                <tr
                  key={service._id}
                  onClick={() => router.push(`/service-types/${service._id}`)}
                  className="cursor-pointer hover:bg-gray-50 border-b border-gray-200"
                >
                  {/* Name */}
                  <td className="px-6 py-4 font-medium text-gray-800">
                    {service.name}
                  </td>

                  {/* Description (truncate) */}
                  <td className="px-6 py-4 text-gray-600 max-w-xs truncate">
                    {service.description}
                  </td>

                  {/* Icon string */}
                  <td className="px-6 py-4 text-gray-600">{service.icon}</td>

                  {/* Status */}
                  <td className="px-6 py-4">
                    {service.isActive ? (
                      <span className="inline-flex items-center gap-2 text-[#6366F1] font-medium">
                        <span className="w-2 h-2 rounded-full bg-[#6366F1]" />
                        Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-2 text-gray-400">
                        <span className="w-2 h-2 rounded-full bg-gray-400" />
                        Inactive
                      </span>
                    )}
                  </td>

                  {/* Sort Order */}
                  <td className="px-6 py-4 text-gray-600">
                    {service.sortOrder}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {sortedServiceTypes.length === 0 && (
            <p className="p-6 text-gray-500">No service types found.</p>
          )}
        </div>
      </section>
    </div>
  );
}
