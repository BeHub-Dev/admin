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
};

export default function ServiceTypesPage() {
  // Auth & router
  const router = useRouter();
  const { user, accessToken, isLoading, logout } = useAuth();

  // Service list state
  const [serviceTypes, setServiceTypes] = useState<ServiceType[]>([]);
  const [loadingServices, setLoadingServices] = useState(true);
  const [error, setError] = useState("");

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
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Welcome, {user.fullName}</h1>
        <Button
          className="bg-red-500 hover:bg-red-600 text-white"
          onClick={() => {
            logout();
            router.push("/login");
          }}
        >
          Logout
        </Button>
      </div>

      {/* Create Service */}
      <section className="border rounded-lg p-6 space-y-4">
        <h2 className="text-xl font-semibold">Create Service Type</h2>

        {createError && <p className="text-red-500">{createError}</p>}
        {createSuccess && <p className="text-green-600">{createSuccess}</p>}

        <form onSubmit={handleCreateServiceType} className="space-y-4">
          <input
            className="w-full border px-3 py-2 rounded"
            placeholder="Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />

          <textarea
            className="w-full border px-3 py-2 rounded"
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            required
          />

          <Button type="submit" disabled={creating}>
            {creating ? "Creating..." : "Create Service Type"}
          </Button>
        </form>
      </section>

      {/* Service Types */}
      <section>
        <h2 className="text-2xl font-semibold mb-4">Service Types</h2>

        {deleteMessage && (
          <span className="text-sm text-green-600">{deleteMessage}</span>
        )}

        {loadingServices && <p>Loading service types...</p>}
        {error && <p className="text-red-500">{error}</p>}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {serviceTypes.map((service) => {
            const displayName =
              service.slug === "hairstyle" ? "Hairstyling" : service.name;

            return (
              <Card key={service._id}>
                <CardHeader className="flex items-center gap-2">
                  {/* Icon */}
                  {service.icon === "scissors-icon" && (
                    <ScissorsIcon className="w-6 h-6 text-gray-700" />
                  )}
                  <CardTitle>{displayName}</CardTitle>
                </CardHeader>

                <CardContent>
                  <p>{service.description}</p>
                  <div className="mt-3 flex items-center justify-between">
                    {/* Status */}
                    <div className="flex items-center gap-2">
                      <span
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: service.color }}
                      />
                      <span
                        className={
                          service.isActive ? "text-green-600" : "text-red-600"
                        }
                      >
                        {service.isActive ? "Active" : "Inactive"}
                      </span>
                    </div>

                    {/* Delete button */}
                    <button
                      onClick={() => handleDeleteServiceType(service._id)}
                      className="text-sm text-red-600 hover:text-red-800 font-medium"
                    >
                      Delete
                    </button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
}
