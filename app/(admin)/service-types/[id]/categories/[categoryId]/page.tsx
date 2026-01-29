"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { api } from "@/lib/axios";
import { useAuth } from "@/context/auth-context";
import Image from "next/image";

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
  createdBy?: { fullName: string };
  createdAt: string;
  updatedAt: string;
};

type CategoryStyle = {
  _id: string;
  name: string;
  description: string;
  isActive: boolean;
};


export default function CategoryDetails() {
  const router = useRouter();
  const params = useParams<{ id: string; categoryId: string }>();
  const categoryId = params.categoryId;
  const serviceTypeId = params.id;

  const { accessToken } = useAuth();

  const [category, setCategory] = useState<Category | null>(null);
  const [styles, setStyles] = useState<CategoryStyle[]>([]);
  const [stylesLoading, setStylesLoading] = useState(true);
  const [stylesError, setStylesError] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Modal state
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!accessToken || !categoryId) return;

    const fetchCategory = async () => {
      try {
        const res = await api.get(`/admin/service-categories/${categoryId}`, {
          headers: {
            Authorization: "Bearer password_auth",
            "X-User-Token": accessToken,
          },
        });

        setCategory(res.data.data.category);
      } catch (err: any) {
        setError(err.response?.data?.message || "Failed to load category");
      } finally {
        setLoading(false);
      }
    };

    fetchCategory();
  }, [accessToken, categoryId]);

  useEffect(() => {
    if (!accessToken || !categoryId) return;

    const fetchStyles = async () => {
      try {
        const res = await api.get(
          `/services/categories/${categoryId}/styles`, // remove /admin
          {
            headers: {
              Authorization: "Bearer password_auth",
              "X-User-Token": accessToken,
            },
          }
        );

        const stylesData = res.data?.data?.styles;
        setStyles(Array.isArray(stylesData) ? stylesData : []);
      } catch (err: any) {
        setStyles([]);
        setStylesError(
          err.response?.data?.message || "Failed to load category styles"
        );
      } finally {
        setStylesLoading(false);
      }
    };

    fetchStyles();
  }, [accessToken, categoryId]);


  const handleDelete = async () => {
    if (!categoryId) return;
    setDeleting(true);
    try {
      await api.delete(`/admin/service-categories/${categoryId}`, {
        headers: {
          Authorization: "Bearer password_auth",
          "X-User-Token": accessToken,
        },
      });
      router.push(`/service-types/${serviceTypeId}`);
    } catch {
      alert("Failed to delete category");
    } finally {
      setDeleting(false);
      setShowDeleteModal(false);
    }
  };

  if (loading) return <div className="p-6">Loading category...</div>;
  if (error) return <div className="p-6 text-red-500">{error}</div>;
  if (!category) return <div className="p-6">Category not found</div>;

  return (
    <div className="p-6 space-y-8 relative">
      {/* CATEGORY DETAILS */}
      <section className="flex justify-center">
        <Card className="w-full bg-white rounded-3xl px-8 py-6">
          {/* HEADER */}
          <div className="flex justify-between items-start mb-8">
            <div className="space-y-2">
              <span
                className={`inline-block px-4 py-1 rounded-full text-sm font-medium ${
                  category.isActive
                    ? "bg-green-100 text-green-700"
                    : "bg-gray-100 text-gray-500"
                }`}
              >
                {category.isActive ? "Active" : "Inactive"}
              </span>

              <h1 className="text-2xl font-semibold text-gray-900">
                {category.name}
              </h1>

              <p className="text-sm text-gray-500">ID: {category._id}</p>
            </div>

            <div className="flex gap-3">
              {/* Edit */}
              <button
                onClick={() =>
                  router.push(
                    `/service-types/${serviceTypeId}/categories/${category._id}/edit`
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
                Edit Category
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
            <Info label="Description" value={category.description} />
            <Info label="Icon" value={category.icon} />
            <Info
              label="Requires License"
              value={category.requiresLicense ? "Yes" : "No"}
            />
            <Info
              label="Requires Special Equipment"
              value={category.requiresSpecialEquipment ? "Yes" : "No"}
            />
            <Info
              label="Created By"
              value={category.createdBy?.fullName ?? "Unknown"}
            />
            <Info
              label="Created At"
              value={new Date(category.createdAt).toLocaleString()}
            />
            <Info
              label="Updated At"
              value={new Date(category.updatedAt).toLocaleString()}
            />
          </div>
        </Card>
      </section>

      {/* CATEGORY STYLES SECTION */}
      <section>
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-semibold">Category Styles</h2>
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
                          router.push(`/service-types/${category._id}/categories/create`)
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
        {stylesError && <p className="text-red-500 mb-4">{stylesError}</p>}

        {/* GRID */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {stylesLoading
            ? [...Array(6)].map((_, i) => (
                <div
                  key={i}
                  className="h-32 bg-gray-200 animate-pulse rounded-xl"
                />
              ))
            : styles.map((style) => (
                <Card
                  key={style._id}
                  className="rounded-xl p-5 hover:shadow-md transition cursor-pointer"
                  onClick={() =>
                  router.push(
                    `/service-types/${serviceTypeId}/categories/${category._id}/styles/${style._id}`
                  )}
                >
                  {/* Top */}
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="font-semibold text-lg text-gray-900">
                      {style.name}
                    </h3>

                    <span
                      className={`text-xs px-2 py-1 rounded-full ${
                        style.isActive
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {style.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>

                  {/* Description */}
                  <p className="text-sm text-gray-600 line-clamp-2">
                    {style.description || "—"}
                  </p>
                </Card>
              ))}
        </div>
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
              <span className="font-bold text-red-600">{category?.name}</span>{" "}
              category?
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
