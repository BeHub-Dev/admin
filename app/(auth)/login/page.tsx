"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/axios";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await api.post("/auth/login", {
        email,
        password,
        rememberMe: true,
      });

      const { user, passwordToken } = res.data.data;

      // Save auth data
      localStorage.setItem("token", passwordToken);
      localStorage.setItem("user", JSON.stringify(user));

      // Optional admin check
      //if (user.role !== "admin") {
        //throw new Error("Unauthorized access");
      //}

      // Redirect to admin dashboard
      router.push("/dashboard");
    } catch (err: any) {
      console.error("LOGIN ERROR:", err.response?.data || err.message);
      setError(err.response?.data?.message || "Login failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100">
      {/* Card container */}
      <Card className="w-full max-w-md shadow-lg">
        {/* Header */}
        <CardHeader>
          <CardTitle className="text-center text-2xl font-bold">
            BeHub Admin Login
          </CardTitle>
        </CardHeader>

        {/* Form content */}
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            {/* Email field */}
            <div className="space-y-1">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="admin@behub.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            {/* Password field */}
            <div className="space-y-1">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {/* Login button */}
            <Button
              type="submit"
              className="w-full bg-primary text-white hover:bg-primary/70"
              disabled={loading}
            >
              {loading ? "Logging in..." : "Login"}
            </Button>
            {error && <p className="text-sm text-red-500">{error}</p>}
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
