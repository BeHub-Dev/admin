"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/axios";
import { useAuth } from "@/context/auth-context";
import { Eye, EyeOff } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      setLoading(true);
      setError(null);

      const res = await api.post("/auth/login", {
        email,
        password,
        rememberMe: true,
      });

      const { user, passwordToken } = res.data.data;

      // Save auth data
      login(user, passwordToken);

      //admin check
      if (user.role !== "admin") {
        setError("Unauthorized access");
        return;
      }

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
      <Card className="w-full max-w-md">
        {/* Header */}
        <CardHeader>
          <CardTitle className="text-left text-2xl font-bold">
            BeHub Admin
          </CardTitle>
          <p className="mt-1 text-sm text-gray-600 opacity-70 text-left">
            Enter your credentials to access the admin dashboard
          </p>
        </CardHeader>

        {/* Form content */}
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            {/* Email field */}
            <div className="space-y-1">
              <label className="block text-sm font-medium text-black mb-2">
                Email
              </label>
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
            <div className="space-y-1 relative">
              <label className="block text-sm font-medium text-black mb-2">
                Password
              </label>
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                className="w-full rounded-md border px-3 py-2 pr-10 focus:outline-none focus:ring-2 focus:ring-primary"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-9.5 cursor-pointer text-gray-500 hover:text-gray-700"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            {/* Login button */}
            <Button
              type="submit"
              className="w-full bg-primary text-white hover:bg-primary/70 cursor-pointer"
              disabled={loading}
            >
              {loading ? (
                <>
                  Logging in...
                  <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin opacity-70" />
                </>
              ) : (
                "Login"
              )}
            </Button>
            {error && <p className="text-sm text-red-500">{error}</p>}
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
