"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/auth-context";
import { Button } from "@/components/ui/button";


export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isLoading, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && (!user || user.role !== "admin")) {
      router.push("/login");
    }
  }, [user, isLoading, router]);

  if (isLoading || !user) return <p className="p-6">Loading...</p>;

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* 🔝 TOP HEADER */}
      <header className="flex items-center justify-between px-6 h-16 bg-white border-b border-gray-200">
        {/* Logo / Title */}
        <div className="text-lg font-semibold text-gray-800">BeHub Admin</div>

        {/* Welcome + Logout */}
        <div className="flex items-center gap-4">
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
      </header>

      {/* BODY */}
      <div className="flex flex-1">
        {/* SIDENAV */}
        <aside className="w-64 bg-white border-r border-gray-200">
          <nav className="p-4 space-y-1">
            <Link
              href="/dashboard"
              className="block px-3 py-2 rounded-md text-gray-700 hover:bg-gray-100"
            >
              Dashboard
            </Link>
            <Link
              href="/service-types"
              className="block px-3 py-2 rounded-md text-gray-700 hover:bg-gray-100"
            >
              Service Types
            </Link>
            <Link
              href="/profile"
              className="block px-3 py-2 rounded-md text-gray-700 hover:bg-gray-100"
            >
              Profile
            </Link>
          </nav>
        </aside>

        {/* PAGE CONTENT */}
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
