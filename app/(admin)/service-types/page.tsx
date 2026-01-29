"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/axios";
import { useAuth } from "@/context/auth-context";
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
  const { user, accessToken, isLoading: authLoading, logout } = useAuth();

  // Service list state
  const [serviceTypes, setServiceTypes] = useState<ServiceType[]>([]);
  const [filteredServiceTypes, setFilteredServiceTypes] = useState<
    ServiceType[]
  >([]);
  const [loadingServices, setLoadingServices] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [searchTimeout, setSearchTimeout] = useState<NodeJS.Timeout | null>(
    null,
  );

  // Protect route
  useEffect(() => {
    if (!authLoading && (!user || user.role !== "admin")) {
      router.push("/login");
    }
  }, [user, authLoading, router]);

  // Debounce search input
  useEffect(() => {
    if (searchTimeout) {
      clearTimeout(searchTimeout);
    }

    const timeout = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 300); // 300ms debounce delay

    setSearchTimeout(timeout);

    return () => {
      if (searchTimeout) clearTimeout(searchTimeout);
    };
  }, [searchQuery]);

  // Filter service types based on search query
  useEffect(() => {
    if (!debouncedQuery.trim()) {
      setFilteredServiceTypes([...serviceTypes].reverse());
      return;
    }

    const query = debouncedQuery.toLowerCase();
    const filtered = serviceTypes.filter(
      (service) =>
        service.name.toLowerCase().includes(query) ||
        service.description.toLowerCase().includes(query) ||
        service.slug.toLowerCase().includes(query),
    );

    setFilteredServiceTypes([...filtered].reverse());
  }, [serviceTypes, debouncedQuery]);

  // Fetch service types
  useEffect(() => {
    if (!accessToken) return;

    const fetchServiceTypes = async () => {
      try {
        setLoadingServices(true);
        const res = await api.get("/admin/service-types", {
          headers: {
            Authorization: "Bearer password_auth",
            "X-User-Token": accessToken,
          },
        });

        const services = res.data.data.serviceTypes || [];
        setServiceTypes(services);
        setFilteredServiceTypes([...services].reverse()); // Initial sort (reverse)
      } catch (err: any) {
        setError(
          err.response?.data?.message || "Failed to fetch service types",
        );
      } finally {
        setLoadingServices(false);
      }
    };

    fetchServiceTypes();
  }, [accessToken]);

  // Handle search input change
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  // Clear search
  const handleClearSearch = () => {
    setSearchQuery("");
    setDebouncedQuery("");
  };

  // Skeleton loading component
  const SkeletonCard = () => (
    <div className="bg-white border rounded-xl p-5 animate-pulse">
      <div className="flex items-center justify-between mb-3">
        <div className="h-6 bg-gray-200 rounded w-1/3"></div>
        <div className="h-5 bg-gray-200 rounded-full w-16"></div>
      </div>
      <div className="space-y-2">
        <div className="h-4 bg-gray-200 rounded w-full"></div>
        <div className="h-4 bg-gray-200 rounded w-5/6"></div>
        <div className="h-4 bg-gray-200 rounded w-4/6"></div>
      </div>
    </div>
  );

  // Show loading skeletons while loading
  if (authLoading || loadingServices) {
    return (
      <div className="p-6">
        {/* Header skeleton */}
        <div className="flex justify-between items-center mb-6">
          <div className="h-8 bg-gray-200 rounded w-48"></div>
          <div className="flex items-center gap-3">
            <div className="w-72 h-10 bg-gray-200 rounded-full"></div>
            <div className="w-10 h-10 bg-gray-200 rounded"></div>
          </div>
        </div>

        {/* Cards skeleton */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className="p-8">
        <div className="text-red-500 mb-4">{error}</div>
        <button
          onClick={() => window.location.reload()}
          className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold">Service Types</h2>

        <div className="flex items-center gap-3">
          {/* Search bar */}
          <div className="relative w-72">
            <input
              type="text"
              placeholder="Search service types"
              value={searchQuery}
              onChange={handleSearchChange}
              className="
                w-full pl-4 pr-10 py-2
                rounded-full
                border border-gray-300
                bg-white
                text-sm
                text-gray-600
                focus:outline-none focus:border-[#FFB320] focus:ring-[#FFB320]
                transition-colors"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2">
              {searchQuery ? (
                <button
                  onClick={handleClearSearch}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                  aria-label="Clear search"
                >
                  <Image
                    src="/icons/close.png"
                    alt="Clear"
                    width={18}
                    height={16}
                    className="cursor-pointer pt-1.5"
                  />
                </button>
              ) : (
                <Image
                  src="/icons/search.png"
                  alt="Search"
                  width={18}
                  height={18}
                  className="cursor-pointer"
                />
              )}
            </span>
          </div>

          {/* Create button */}
          <button
            onClick={() => router.push("/service-types/create")}
            className="p-2 rounded-lg transition-colors"
            aria-label="Create new service type"
          >
            <Image
              src="/icons/plus.png"
              alt="Create"
              width={40}
              height={40}
              className="cursor-pointer"
            />
          </button>
        </div>
      </div>

      {/* Search results info */}
      {debouncedQuery && (
        <div className="mb-4 text-sm text-gray-600">
          Found {filteredServiceTypes.length} service type
          {filteredServiceTypes.length !== 1 ? "s" : ""} matching "
          {debouncedQuery}"
        </div>
      )}

      {/* No results message */}
      {debouncedQuery && filteredServiceTypes.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-400 mb-2">No service types found</div>
          <div className="text-sm text-gray-500">
            Try different search terms or create a new service type
          </div>
        </div>
      )}

      {/* Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredServiceTypes.map((service) => (
          <div
            key={service._id}
            onClick={() => router.push(`/service-types/${service._id}`)}
            className="bg-white border rounded-xl p-5 cursor-pointer hover:shadow-md transition-all duration-200 hover:-translate-y-0.5"
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-lg text-gray-900">
                {service.name}
              </h3>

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
