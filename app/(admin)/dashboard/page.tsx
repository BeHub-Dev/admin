"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/axios";
import { useAuth } from "@/context/auth-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type ServiceType = {
  _id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  isActive: boolean;
};

export default function DashboardPage() {
  const router = useRouter();
  const { user, accessToken, isLoading, logout } = useAuth();

  const [serviceTypes, setServiceTypes] = useState<ServiceType[]>([]);
  const [loadingServices, setLoadingServices] = useState(true);
  const [error, setError] = useState("");

  //  Protect route: redirect if not logged in or not admin
  useEffect(() => {
    if (!isLoading && (!user || user.role !== "admin")) {
      router.push("/login");
    }
  }, [user, isLoading, router]);

  //  Fetch service types
  useEffect(() => {
    if (!accessToken) return;

    const fetchServiceTypes = async () => {
      setLoadingServices(true);
      setError("");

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

  // Show loading while auth state is restoring
  if (isLoading || !user) return <p className="p-8">Loading...</p>;

  return (
    <div className="p-8 space-y-6">
      {/* Welcome & logout */}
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

      {/* Service types */}
      <section>
        <h2 className="text-2xl font-semibold mb-4">Service Types</h2>

        {loadingServices && <p>Loading service types...</p>}
        {error && <p className="text-red-500">{error}</p>}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {serviceTypes.map((service) => (
            <Card key={service._id} className="border">
              <CardHeader>
                <CardTitle>{service.name}</CardTitle>
              </CardHeader>
              <CardContent>
                <p>{service.description}</p>
                <div className="mt-2 flex items-center gap-2">
                  <span
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: service.color }}
                  ></span>
                  <span
                    className={
                      service.isActive ? "text-green-600" : "text-red-600"
                    }
                  >
                    {service.isActive ? "Active" : "Inactive"}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
