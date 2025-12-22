"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function LoginPage() {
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
          <form className="space-y-4">
            
            {/* Email field */}
            <div className="space-y-1">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="admin@behub.com"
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
                required
              />
            </div>

            {/* Login button */}
            <Button
              type="submit"
              className="w-full bg-primary text-white hover:bg-primary/70"
            >
              Login
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
