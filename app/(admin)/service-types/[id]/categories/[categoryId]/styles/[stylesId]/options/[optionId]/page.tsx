"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { api } from "@/lib/axios";
import { useAuth } from "@/context/auth-context";

type Option = {
  _id: string;
  name: string;
  description?: string;
  optionType: string;
  priceType: string;
  price: number;
  isRequired: boolean;
  isActive: boolean;
  sortOrder: number;
  style: string;
  createdBy?: string;
  createdAt: string;
  updatedAt: string;
};

export default function OptionDetails() {
  const router = useRouter();
  const params = useParams<{
    id: string;
    categoryId: string;
    stylesId: string;
    optionId: string;
  }>();

  const serviceTypeId = params.id;
  const categoryId = params.categoryId;
  const styleId = params.stylesId;
  const optionId = params.optionId;

  const { accessToken } = useAuth();

  const [option, setOption] = useState<Option | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!accessToken || !optionId) return;

    const fetchOption = async () => {
      try {
        // First try to fetch from the style and find the option
        const styleRes = await api.get(`/admin/styles/${styleId}`, {
          headers: {
            Authorization: "Bearer password_auth",
            "X-User-Token": accessToken,
          },
        });

        const options = styleRes.data.data.options || [];
        const foundOption = options.find((opt: any) => opt._id === optionId);

        if (foundOption) {
          setOption(foundOption);
        } else {
          setError("Option not found");
        }
      } catch (err: any) {
        setError(err.response?.data?.message || "Failed to load option");
      } finally {
        setLoading(false);
      }
    };

    fetchOption();
  }, [accessToken, optionId, styleId]);

  const handleDelete = async () => {
    if (!optionId) return;
    setDeleting(true);
    try {
      // Try different delete endpoints
      try {
        await api.delete(`/admin/options/${optionId}`, {
          headers: {
            Authorization: "Bearer password_auth",
            "X-User-Token": accessToken,
          },
        });
      } catch (deleteErr) {
        // If main endpoint fails, try style-specific endpoint
        await api.delete(`/admin/styles/${styleId}/options/${optionId}`, {
          headers: {
            Authorization: "Bearer password_auth",
            "X-User-Token": accessToken,
          },
        });
      }

      router.push(
        `/service-types/${serviceTypeId}/categories/${categoryId}/styles/${styleId}`,
      );
    } catch {
      alert("Failed to delete option");
    } finally {
      setDeleting(false);
      setShowDeleteModal(false);
    }
  };

  if (loading) return <div className="p-6">Loading option...</div>;
  if (error) return <div className="p-6 text-red-500">{error}</div>;
  if (!option) return <div className="p-6">Option not found</div>;

  // Format the price display
  const formatPrice = () => {
    if (option.priceType === "fixed") {
      return `$${option.price}`;
    } else {
      return `${option.price}%`;
    }
  };

  // Format option type for display
  const formatOptionType = (type: string) => {
    const typeMap: Record<string, string> = {
      length: "Length",
      hair_type: "Hair Type",
      optional_service: "Optional Service",
    };
    return typeMap[type] || type;
  };

  return (
    <div className="p-6 space-y-8 relative">
      {/* OPTION DETAILS */}
      <section className="flex justify-center">
        <Card className="w-full bg-white rounded-3xl px-8 py-6">
          {/* HEADER */}
          <div className="flex justify-between items-start mb-8">
            <div className="space-y-2">
              <span
                className={`inline-block px-4 py-1 rounded-full text-sm font-medium ${
                  option.isActive
                    ? "bg-green-100 text-green-700"
                    : "bg-gray-100 text-gray-500"
                }`}
              >
                {option.isActive ? "Active" : "Inactive"}
              </span>

              <h1 className="text-2xl font-semibold text-gray-900">
                {option.name}
              </h1>

              <p className="text-sm text-gray-500">ID: {option._id}</p>
            </div>

            <div className="flex gap-3">
              {/* Edit */}
              <button
                onClick={() =>
                  router.push(
                    `/service-types/${serviceTypeId}/categories/${categoryId}/styles/${styleId}/options/${option._id}/edit`,
                  )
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
                Edit Option
              </button>

              {/* Delete */}
              <button
                onClick={() => setShowDeleteModal(true)}
                className="
                  px-5 py-2.5
                  rounded-md
                  bg-red-600
                  text-white
                  text-sm
                  font-medium
                  cursor-pointer
                  hover:bg-red-700
                  transition
                "
              >
                Delete
              </button>
            </div>
          </div>

          {/* BODY */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Info label="Description" value={option.description || "—"} />
            <Info
              label="Option Type"
              value={formatOptionType(option.optionType)}
            />
            <Info
              label="Price Type"
              value={
                option.priceType === "fixed" ? "Fixed Price" : "Percentage"
              }
            />
            <Info label="Price" value={formatPrice()} />
            <Info label="Sort Order" value={option.sortOrder.toString()} />
            <Info label="Required" value={option.isRequired ? "Yes" : "No"} />
            <Info label="Created By" value={option.createdBy || "Unknown"} />
            <Info
              label="Created At"
              value={new Date(option.createdAt).toLocaleString()}
            />
            <Info
              label="Updated At"
              value={new Date(option.updatedAt).toLocaleString()}
            />
          </div>
        </Card>
      </section>

      {/* DELETE CONFIRMATION MODAL */}
      {showDeleteModal && (
        <div className="fixed inset-0 flex items-center justify-center z-50">
          {/* Dark overlay */}
          <div
            className="absolute inset-0 bg-black opacity-50"
            onClick={() => !deleting && setShowDeleteModal(false)}
          />

          {/* Modal card */}
          <Card className="relative p-6 w-full max-w-md z-50 rounded-2xl">
            <h2 className="text-lg font-semibold mb-4">
              Are you sure you want to delete the{" "}
              <span className="font-bold text-red-600">{option?.name}</span>{" "}
              option?
            </h2>
            <div className="flex justify-end gap-4 mt-6">
              <button
                onClick={() => setShowDeleteModal(false)}
                disabled={deleting}
                className="px-4 py-2 rounded-md bg-gray-300 text-gray-700 hover:bg-gray-400 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="px-4 py-2 rounded-md bg-red-600 text-white hover:bg-red-700 transition cursor-pointer"
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </Card>
        </div>
      )}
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
