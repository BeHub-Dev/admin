"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { api } from "@/lib/axios";
import { useAuth } from "@/context/auth-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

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


export default function ServiceTypeDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const { accessToken } = useAuth();

  const [service, setService] = useState<ServiceTypeDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
        setError(err.response?.data?.message || "Failed to load service type");
      } finally {
        setLoading(false);
      }
    };

    fetchService();
  }, [id, accessToken]);

  if (loading) return <p className="p-8">Loading...</p>;
  if (error) return <p className="p-8 text-red-500">{error}</p>;
  if (!service) return null;

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Service Type Details</CardTitle>

          {/* 🔧 Edit button (UI only) */}
          <Button variant="outline">Edit Service Type</Button>
        </CardHeader>

        <CardContent className="space-y-4">
          <Detail label="ID" value={service._id} />
          <Detail label="Name" value={service.name} />
          <Detail label="Description" value={service.description} />
          <Detail label="Icon" value={service.icon} />
          <Detail label="Slug" value={service.slug} />
          <Detail label="Sort Order" value={service.sortOrder} />

          {/* Status */}
          <div className="flex items-center gap-3">
            <span className="font-medium text-gray-600">Status</span>
            <div
              className={`w-10 h-5 rounded-full relative ${
                service.isActive ? "bg-[#6366F1]" : "bg-gray-300"
              }`}
            >
              <div
                className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition ${
                  service.isActive ? "right-0.5" : "left-0.5"
                }`}
              />
            </div>
            <span
              className={`text-sm ${
                service.isActive ? "text-[#6366F1]" : "text-gray-500"
              }`}
            >
              {service.isActive ? "Active" : "Inactive"}
            </span>
          </div>

          {/* Created By */}
          <div className="border rounded-md p-4">
            <p className="font-semibold mb-2">Created By</p>
            <Detail label="ID" value={service.createdBy._id} />
            <Detail label="Email" value={service.createdBy.email} />
            <Detail label="Full Name" value={service.createdBy.fullName} />
          </div>

          <Detail
            label="Created At"
            value={new Date(service.createdAt).toLocaleString()}
          />
          <Detail
            label="Updated At"
            value={new Date(service.updatedAt).toLocaleString()}
          />
        </CardContent>
      </Card>
    </div>
  );
}

/* Reusable field row */
function Detail({ label, value }: { label: string; value: any }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="font-medium text-gray-600">{label}</span>
      <span className="text-gray-800 break-all">{value}</span>
    </div>
  );
}
