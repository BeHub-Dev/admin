"use client"; 

import { ReactNode } from "react";
import { AuthProvider } from "@/context/auth-context";

export default function AuthWrapper({ children }: { children: ReactNode }) {
  return <AuthProvider>{children}</AuthProvider>;
}
