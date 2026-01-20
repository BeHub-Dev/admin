"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { api } from "@/lib/axios";
import { useAuth } from "@/context/auth-context";
import { Card } from "@/components/ui/card";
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
  const { id } = useParams<{ id: string }>();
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
        setError(
          err.response?.data?.message || "Failed to load service details"
        );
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
    <div className="flex justify-center">
      <Card className="relative w-full max-w-xl bg-white rounded-3xl px-8 pt-10 pb-8">
        {/* STATUS */}
        <div className="flex justify-center mb3">
          <span
            className={`px-4 py-1 rounded-full text-sm font-medium ${
              service.isActive
                ? "bg-green-100 text-green-700"
                : "bg-gray-100 text-gray-500"
            }`}
          >
            {service.isActive ? "Active" : "Inactive"}
          </span>
        </div>

        {/* HEADER */}
        <div className="text-center mb-4">
          <h1 className="text-2xl font-semibold text-gray-900">
            {service.name}
          </h1>
          <p className="text-sm text-gray-500 mt-1">ID: {service._id}</p>
        </div>

        {/* INFO GRID */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <InfoCard label="Description" value={service.description} />
          <InfoCard label="Icon" value={service.icon} />
          <InfoCard label="Slug" value={service.slug} />
          <InfoCard label="Sort Order" value={service.sortOrder} />
          <InfoCard
            label="Created At"
            value={new Date(service.createdAt).toLocaleString()}
          />
          <InfoCard
            label="Updated At"
            value={new Date(service.updatedAt).toLocaleString()}
          />

          {/* CREATED BY */}
          <div className="col-span-2">
            <div className="border rounded-xl p-4 bg-gray-50">
              <p className="text-sm text-gray-500 mb-2">Created By</p>
              <div className="space-y-1 text-sm">
                <p>
                  <strong>ID:</strong> {service.createdBy._id}
                </p>
                <p>
                  <strong>Name:</strong> {service.createdBy.fullName}
                </p>
                <p>
                  <strong>Email:</strong> {service.createdBy.email}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* CTA */}
        <Button
          onClick={() => router.push(`/service-types/${service._id}/edit`)}
          className="w-full bg-[#FFB320] text-white hover:opacity-90 rounded-xl py-3 text-sm font-medium cursor-pointer"
        >
          Edit Service Type
        </Button>
      </Card>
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
