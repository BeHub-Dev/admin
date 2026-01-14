"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/auth-context";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { usePathname } from "next/navigation";


function NavItem({
  href,
  label,
  icon,
}: {
  href: string;
  label: string;
  icon: string;
}) {
  const pathname = usePathname();
  const isActive = pathname === href;

  return (
    <Link
      href={href}
      className={`
        flex items-center gap-3
        px-3 py-2 rounded-md
        transition
        ${
          isActive
            ? "bg-[#FFB320]/20 text-gray-900"
            : "text-gray-700 hover:bg-[#FFB320]/10 hover:text-gray-900"
        }
      `}
    >
      <Image src={icon} alt={label} width={18} height={18} />
      <span>{label}</span>
    </Link>
  );
}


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
    <div className="min-h-screen flex bg-[#FFFBF2]">
      {/* SIDENAV */}
      <aside className="w-64 bg-[#FFF3D6] border-r border-[#FFB320]/20 px-4 py-6">
        {/* Logo */}
        <div className="flex items-center gap-2 mb-8">
          <Image
            src="/logo.png"
            alt="BeHub logo"
            width={32}
            height={32}
            priority
          />
          <span className="font-bold text-lg text-gray-900">BeHub Admin</span>
        </div>

        {/* Nav */}
        <nav className="space-y-2">
          <NavItem href="/dashboard" label="Dashboard" icon="/icons/home.png" />
          <NavItem
            href="/service-types"
            label="Service Types"
            icon="/icons/star.png"
          />
          <NavItem href="/profile" label="Profile" icon="/icons/profile.png" />
        </nav>
      </aside>

      {/* MAIN */}
      <div className="flex-1 flex flex-col">
        {/* TOP BAR */}
        <header className="h-16 bg-white border-b border-[#FFB320]/20 px-6 flex items-center justify-between">
          <h1 className="text-lg font-bold text-gray-800">
            Welcome, {user.fullName}
          </h1>

          <button
            onClick={() => {
              logout();
              router.push("/login");
            }}
            className="text-sm font-medium text-[#FFB320] hover:underline"
          >
            Logout
          </button>
        </header>

        {/* PAGE CONTENT */}
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
