"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { api } from "@/lib/axios";
import { useAuth } from "@/context/auth-context";
import Image from "next/image";

type ServiceType = {
  _id: string;
  name: string;
  icon: string;
};

type Category = {
  _id: string;
  name: string;
  description: string;
  icon?: string;
};

type StyleImage = {
  url: string;
  _id: string;
};

type StyleOption = {
  _id: string;
  style: string;
  optionType: string;
  name: string;
  priceType: string;
  price: number;
  isRequired: boolean;
  isActive: boolean;
  sortOrder: number;
  description?: string;
  createdAt: string;
};

type Style = {
  _id: string;
  name: string;
  basePrice: number;
  currency: string;
  duration: number;
  isActive: boolean;
  images: StyleImage[];
  createdAt: string;
  updatedAt: string;
  serviceType: ServiceType;
  category: Category;
  __v?: number;
};

type StyleDetailsResponse = {
  success: boolean;
  data: {
    style: Style;
    options: StyleOption[];
  };
};

export default function StyleDetails() {
  const router = useRouter();
  const params = useParams();

  // Extract params - note: the parameter is stylesId (plural) not styleId
  const serviceTypeId =
    typeof params.id === "string"
      ? params.id
      : Array.isArray(params.id)
      ? params.id[0]
      : "";
  const categoryId =
    typeof params.categoryId === "string"
      ? params.categoryId
      : Array.isArray(params.categoryId)
      ? params.categoryId[0]
      : "";
  const stylesId =
    typeof params.stylesId === "string"
      ? params.stylesId
      : Array.isArray(params.stylesId)
      ? params.stylesId[0]
      : "";

  // For convenience, also set styleId to stylesId
  const styleId = stylesId;

  const { accessToken } = useAuth();

  const [style, setStyle] = useState<Style | null>(null);
  const [options, setOptions] = useState<StyleOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!accessToken || !styleId) {
      if (!styleId && !loading) {
        setError("Style ID is missing");
        setLoading(false);
      }
      return;
    }

    const fetchStyleDetails = async () => {
      try {
        const res = await api.get<StyleDetailsResponse>(
          `/admin/styles/${styleId}`,
          {
            headers: {
              Authorization: "Bearer password_auth",
              "X-User-Token": accessToken,
            },
          }
        );

        if (res.data.success) {
          setStyle(res.data.data.style);
          setOptions(res.data.data.options || []);
        } else {
          setError("Failed to load style details");
        }
      } catch (err: any) {
        setError(
          err.response?.data?.message ||
            err.message ||
            "Failed to load style details"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchStyleDetails();
  }, [accessToken, styleId]);

  const handleDelete = async () => {
    if (!styleId) return;
    setDeleting(true);
    try {
      await api.delete(`/admin/styles/${styleId}`, {
        headers: {
          Authorization: "Bearer password_auth",
          "X-User-Token": accessToken,
        },
      });
      router.push(`/service-types/${serviceTypeId}/categories/${categoryId}`);
    } catch (err: any) {
      alert("Failed to delete style");
    } finally {
      setDeleting(false);
      setShowDeleteModal(false);
    }
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;

    if (hours > 0 && mins > 0) {
      return `${hours}h ${mins}m`;
    } else if (hours > 0) {
      return `${hours}h`;
    } else {
      return `${mins}m`;
    }
  };

  // Show error if styleId is undefined
  if (!styleId && !loading) {
    return (
      <div className="p-6">
        <div className="text-red-500 mb-4">Error: Style ID is missing</div>
        <button
          onClick={() => router.back()}
          className="px-4 py-2 bg-gray-200 rounded-md hover:bg-gray-300"
        >
          Go Back
        </button>
      </div>
    );
  }

  if (loading) return <div className="p-6">Loading style details...</div>;
  if (error) return <div className="p-6 text-red-500">Error: {error}</div>;
  if (!style) return <div className="p-6">Style not found</div>;

  return (
    <div className="p-6 space-y-8 relative">
      {/* STYLE DETAILS */}
      <section className="flex justify-center">
        <Card className="w-full bg-white rounded-3xl px-8 py-6">
          {/* HEADER */}
          <div className="flex justify-between items-start mb-8">
            <div className="space-y-2">
              <span
                className={`inline-block px-4 py-1 rounded-full text-sm font-medium ${
                  style.isActive
                    ? "bg-green-100 text-green-700"
                    : "bg-gray-100 text-gray-500"
                }`}
              >
                {style.isActive ? "Active" : "Inactive"}
              </span>

              <h1 className="text-2xl font-semibold text-gray-900">
                {style.name}
              </h1>

              <p className="text-sm text-gray-500">ID: {style._id}</p>
            </div>

            <div className="flex gap-3">
              {/* Edit */}
              <button
                onClick={() =>
                  router.push(
                    `/service-types/${serviceTypeId}/categories/${categoryId}/styles/${style._id}/edit`,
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
                Edit Style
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Info label="Service Type" value={style.serviceType?.name || "—"} />
            <Info label="Category" value={style.category?.name || "—"} />
            <Info
              label="Base Price"
              value={`${style.currency} ${style.basePrice}`}
            />
            <Info label="Duration" value={formatDuration(style.duration)} />
            <Info
              label="Created At"
              value={new Date(style.createdAt).toLocaleString()}
            />
            <Info
              label="Updated At"
              value={new Date(style.updatedAt).toLocaleString()}
            />
          </div>

          {/* IMAGES SECTION */}
          {style.images && style.images.length > 0 && (
            <div className="mt-8 pt-8 border-t border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Style Images
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {style.images.map((image) => (
                  <div
                    key={image._id}
                    className="relative aspect-square rounded-lg overflow-hidden bg-gray-100"
                  >
                    {/* Simple img tag - no configuration needed */}
                    <img
                      src={image.url}
                      alt={style.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* OPTIONS SECTION - Grouped by Option Type */}
          {options.length > 0 && (
            <div className="mt-8 pt-8 border-t border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Style Options
              </h3>
              <div className="flex items-center gap-3">
                {/* Search */}
                <div className="relative w-72">
                  <input
                    type="text"
                    placeholder="Search service categories"
                    disabled
                    className="w-full pl-4 pr-10 py-2 rounded-full border border-gray-30 bg-white text-sm text-gray-600 cursor-not-allowed"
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
                    router.push(`/service-types/${style._id}/categories/{categoryId}/styles/${style._id}/options/create`)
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

              {/* Group options by optionType */}
              {(() => {
                // Group options by optionType
                const groupedOptions: Record<string, StyleOption[]> = {};
                options.forEach((option) => {
                  if (!groupedOptions[option.optionType]) {
                    groupedOptions[option.optionType] = [];
                  }
                  groupedOptions[option.optionType].push(option);
                });

                // Define display names for option types
                const optionTypeDisplay: Record<string, string> = {
                  length: "Length Options",
                  hair_type: "Hair Type Options",
                  optional_service: "Optional Services",
                };

                return Object.entries(groupedOptions).map(
                  ([optionType, typeOptions]) => (
                    <div key={optionType} className="mb-6">
                      <h4 className="text-md font-semibold text-gray-800 mb-3">
                        {optionTypeDisplay[optionType] || optionType}
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {typeOptions.map((option) => (
                          <div
                            key={option._id}
                            className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                            onClick={() =>
                              router.push(
                                `/service-types/${serviceTypeId}/categories/${categoryId}/styles/${styleId}/options/${option._id}`,
                              )
                            }
                          >
                            <div className="flex justify-between items-center">
                              <div>
                                <h4 className="font-medium text-gray-900">
                                  {option.name}
                                </h4>
                              </div>
                              <div className="flex items-center gap-3">
                                <span
                                  className={`text-xs px-2 py-1 rounded-full ${
                                    option.isActive
                                      ? "bg-green-100 text-green-700"
                                      : "bg-gray-100 text-gray-500"
                                  }`}
                                >
                                  {option.isActive ? "Active" : "Inactive"}
                                </span>
                                <span className="font-semibold text-lg">
                                  {option.priceType === "fixed"
                                    ? `$${option.price}`
                                    : `${option.price}%`}
                                </span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ),
                );
              })()}
            </div>
          )}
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
            <h2 className="text-lg mb-4">
              Are you sure you want to delete the{" "}
              <span className="font-bold text-red-600">{style?.name}</span>{" "}
              style?
            </h2>
            <div className="flex justify-end gap-4 mt-6">
              <button
                onClick={() => setShowDeleteModal(false)}
                disabled={deleting}
                className="px-4 py-2 rounded-md bg-gray-300 text-white hover:bg-gray-400 transition cursor-pointer"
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

// Info component
function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-sm text-gray-500 mb-1">{label}</p>
      <p className="text-sm font-semibold text-gray-800 wrap-break">{value}</p>
    </div>
  );
}
