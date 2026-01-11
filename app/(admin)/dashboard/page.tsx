"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/axios";
import { useAuth } from "@/context/auth-context";
import { Button } from "@/components/ui/button";

type ServiceType = {
  _id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  isActive: boolean;
  slug: string;
};

export default function DashboardPage() {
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
    icon: "",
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

  // 📡 Fetch service types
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

  // ➕ Create service type
  const handleCreateServiceType = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setCreateError("");
    setCreateSuccess("");

    try {
      const res = await api.post("/admin/service-types", form, {
        headers: {
          Authorization: "Bearer password_auth",
          "X-User-Token": accessToken,
        },
      });

      setServiceTypes((prev) => [res.data.data.serviceType, ...prev]);

      setForm({
        name: "",
        description: "",
        icon: "",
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

  return (
    <div className="p-8 space-y-6">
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

          <input
            className="w-full border px-3 py-2 rounded"
            placeholder="Icon"
            value={form.icon}
            onChange={(e) => setForm({ ...form, icon: e.target.value })}
            required
          />

          <Button type="submit" disabled={creating}>
            {creating ? "Creating..." : "Create Service Type"}
          </Button>
        </form>
      </section>
    </div>
  );
}
