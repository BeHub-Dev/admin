"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { api } from "@/lib/axios";
import { useAuth } from "@/context/auth-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type InputProps = {
  label: string;
  value: string | number;
  type?: string;
  onChange: (value: string) => void;
  placeholder?: string;
};

type TextareaProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
};

type SelectProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
};

function Input({
  label,
  value,
  onChange,
  type = "text",
  placeholder = "",
}: InputProps) {
  return (
    <div>
      <label className="block text-sm font-medium mb-1">{label}</label>
      <input
        type={type}
        className="w-full border rounded px-3 py-2"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
    </div>
  );
}

function Textarea({ label, value, onChange, placeholder = "" }: TextareaProps) {
  return (
    <div>
      <label className="block text-sm font-medium mb-1">{label}</label>
      <textarea
        className="w-full border rounded px-3 py-2"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
    </div>
  );
}

function Select({ label, value, onChange, options }: SelectProps) {
  return (
    <div>
      <label className="block text-sm font-medium mb-1">{label}</label>
      <select
        className="w-full border rounded px-3 py-2 bg-white"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

type OptionFormData = {
  name: string;
  optionType: string;
  priceType: string;
  price: number;
  isRequired: boolean;
  isActive: boolean;
  sortOrder: number;
  description: string;
};

export default function CreateOptionPage() {
  const router = useRouter();
  const { accessToken } = useAuth();
  const params = useParams<{
    id: string;
    categoryId: string;
    stylesId: string;
  }>();

  const serviceTypeId = params.id;
  const categoryId = params.categoryId;
  const styleId = params.stylesId;

  const [form, setForm] = useState<OptionFormData>({
    name: "",
    optionType: "length",
    priceType: "fixed",
    price: 0,
    isRequired: false,
    isActive: true,
    sortOrder: 0,
    description: "",
  });

  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");

  // Option type and price type options
  const optionTypeOptions = [
    { value: "length", label: "Length" },
    { value: "hair_type", label: "Hair Type" },
    { value: "optional_service", label: "Optional Service" },
  ];

  const priceTypeOptions = [
    { value: "fixed", label: "Fixed Price" },
    { value: "percentage", label: "Percentage" },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!form.name.trim()) {
      setError("Option name is required");
      return;
    }

    if (form.price <= 0) {
      setError("Price must be greater than 0");
      return;
    }

    if (form.priceType === "percentage" && form.price > 100) {
      setError("Percentage cannot exceed 100%");
      return;
    }

    if (form.sortOrder < 0) {
      setError("Sort order cannot be negative");
      return;
    }

    try {
      setCreating(true);
      setError("");

      // Create the option - adjust endpoint based on your API
      const createRes = await api.post(
        `/admin/styles/${styleId}/options`,
        {
          name: form.name,
          optionType: form.optionType,
          priceType: form.priceType,
          price: form.price,
          isRequired: form.isRequired,
          isActive: form.isActive,
          sortOrder: form.sortOrder,
          description: form.description,
        },
        {
          headers: {
            Authorization: "Bearer password_auth",
            "X-User-Token": accessToken,
          },
        },
      );

      // Redirect to the style details page
      router.push(
        `/service-types/${serviceTypeId}/categories/${categoryId}/styles/${styleId}`,
      );
      router.refresh();
    } catch (err: any) {
      console.error("Create option error:", err);
      setError(err.response?.data?.message || "Failed to create option");
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Create New Option</CardTitle>
        </CardHeader>

        <CardContent>
          {error && <p className="text-red-500 mb-4">{error}</p>}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Option Information</h3>

              <Input
                label="Option Name *"
                value={form.name}
                onChange={(v) => setForm({ ...form, name: v })}
                placeholder="Enter option name"
              />

              <Textarea
                label="Description"
                value={form.description}
                onChange={(v) => setForm({ ...form, description: v })}
                placeholder="Enter option description (optional)"
              />

              <div className="grid grid-cols-2 gap-4">
                <Select
                  label="Option Type *"
                  value={form.optionType}
                  onChange={(v) => setForm({ ...form, optionType: v })}
                  options={optionTypeOptions}
                />

                <Select
                  label="Price Type *"
                  value={form.priceType}
                  onChange={(v) => setForm({ ...form, priceType: v })}
                  options={priceTypeOptions}
                />
              </div>

              <Input
                label={
                  form.priceType === "percentage"
                    ? "Percentage (%) *"
                    : "Price *"
                }
                type="number"
                value={form.price}
                onChange={(v) => setForm({ ...form, price: Number(v) })}
                placeholder={form.priceType === "percentage" ? "0" : "0.00"}
              />

              <Input
                label="Sort Order"
                type="number"
                value={form.sortOrder}
                onChange={(v) => setForm({ ...form, sortOrder: Number(v) })}
                placeholder="0"
              />

              {/* Toggle Switches */}
              <div className="border rounded-xl px-4 py-3 flex items-center justify-between">
                <div>
                  <span className="text-sm font-medium text-gray-700">
                    Required Option
                  </span>
                  <p className="text-sm opacity-70">
                    Is this option mandatory for the style?
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setForm({ ...form, isRequired: !form.isRequired })
                  }
                  className={`relative w-12 h-6 rounded-full transition-colors duration-300
                    ${
                      form.isRequired ? "bg-[#FFB320]" : "bg-gray-300"
                    } cursor-pointer`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white
                      transition-transform duration-300
                      ${form.isRequired ? "translate-x-6" : "translate-x-0"}`}
                  />
                </button>
              </div>

              <div className="border rounded-xl px-4 py-3 flex items-center justify-between">
                <div>
                  <span className="text-sm font-medium text-gray-700">
                    Activity Status
                  </span>
                  <p className="text-sm opacity-70">
                    Is this option currently active?
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, isActive: !form.isActive })}
                  className={`relative w-12 h-6 rounded-full transition-colors duration-300
                    ${
                      form.isActive ? "bg-[#FFB320]" : "bg-gray-300"
                    } cursor-pointer`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white
                      transition-transform duration-300
                      ${form.isActive ? "translate-x-6" : "translate-x-0"}`}
                  />
                </button>
              </div>
            </div>

            {/* Form Actions */}
              <Button
                type="submit"
                disabled={creating}
                className="bg-[#FFB320] text-white cursor-pointer"
              >
                {creating ? "Creating..." : "Create Option"}
              </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
