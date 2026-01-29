"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { api } from "@/lib/axios";
import { useAuth } from "@/context/auth-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type OptionForm = {
  _id: string;
  name: string;
  optionType: string;
  priceType: string;
  price: number;
  isRequired: boolean;
  isActive: boolean;
  sortOrder: number;
  description?: string;
  style: string;
};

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

export default function EditOptionPage() {
  const router = useRouter();
  const { accessToken } = useAuth();
  const params = useParams<{
    id: string;
    categoryId: string;
    stylesId: string;
    optionId: string;
  }>();

  const serviceTypeId = params.id;
  const categoryId = params.categoryId;
  const styleId = params.stylesId;
  const optionId = params.optionId;

  const [form, setForm] = useState<OptionForm | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const optionTypeOptions = [
    { value: "length", label: "Length" },
    { value: "hair_type", label: "Hair Type" },
    { value: "optional_service", label: "Optional Service" },
  ];

  const priceTypeOptions = [
    { value: "fixed", label: "Fixed Price" },
    { value: "percentage", label: "Percentage" },
  ];

  useEffect(() => {
    if (!accessToken || !optionId) return;

    const fetchOption = async () => {
      try {
        // First, try to fetch the option directly from the style
        const styleRes = await api.get(`/admin/styles/${styleId}`, {
          headers: {
            Authorization: "Bearer password_auth",
            "X-User-Token": accessToken,
          },
        });

        const options = styleRes.data.data.options || [];
        const foundOption = options.find((opt: any) => opt._id === optionId);

        if (foundOption) {
          setForm({
            _id: foundOption._id,
            name: foundOption.name,
            optionType: foundOption.optionType,
            priceType: foundOption.priceType,
            price: foundOption.price,
            isRequired: foundOption.isRequired,
            isActive: foundOption.isActive,
            sortOrder: foundOption.sortOrder,
            description: foundOption.description,
            style: foundOption.style || styleId,
          });
        } else {
          setError("Option not found");
        }
      } catch (err: any) {
        console.error("Error fetching option:", err);
        setError(err.response?.data?.message || "Failed to load option");
      } finally {
        setLoading(false);
      }
    };

    fetchOption();
  }, [accessToken, optionId, styleId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;

    try {
      setSaving(true);
      setError("");

      // Prepare update data
      const updateData = {
        name: form.name,
        optionType: form.optionType,
        priceType: form.priceType,
        price: form.price,
        isRequired: form.isRequired,
        isActive: form.isActive,
        sortOrder: form.sortOrder,
        description: form.description,
      };

      // Use the correct endpoint: /admin/styles/:styleId/options/:optionId
      await api.put(
        `/admin/styles/${styleId}/options/${optionId}`,
        updateData,
        {
          headers: {
            Authorization: "Bearer password_auth",
            "X-User-Token": accessToken,
          },
        },
      );

      // Redirect back to option details
      router.push(
        `/service-types/${serviceTypeId}/categories/${categoryId}/styles/${styleId}/options/${optionId}`,
      );
      router.refresh();
    } catch (err: any) {
      console.error("Error updating option:", err);

      // Try alternative endpoint if the first one fails
      try {
        // Try the main options endpoint as fallback
        await api.put(
          `/admin/options/${optionId}`,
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

        // If successful, redirect
        router.push(
          `/service-types/${serviceTypeId}/categories/${categoryId}/styles/${styleId}/options/${optionId}`,
        );
        router.refresh();
      } catch (fallbackErr: any) {
        setError(
          fallbackErr.response?.data?.message ||
            "Failed to update option. Please check the endpoint.",
        );
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="p-8">Loading...</p>;
  if (error) return <div className="p-8 text-red-500">{error}</div>;
  if (!form) return <div className="p-8">Option not found</div>;

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Edit Option</CardTitle>
        </CardHeader>

        <CardContent>
          {error && <p className="text-red-500 mb-4">{error}</p>}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Option Information</h3>

              <Input
                label="Name"
                value={form.name}
                onChange={(v) => setForm({ ...form, name: v })}
              />

              <Textarea
                label="Description"
                value={form.description || ""}
                onChange={(v) => setForm({ ...form, description: v })}
              />

              <div className="grid grid-cols-2 gap-4">
                <Select
                  label="Option Type"
                  value={form.optionType}
                  onChange={(v) => setForm({ ...form, optionType: v })}
                  options={optionTypeOptions}
                />

                <Select
                  label="Price Type"
                  value={form.priceType}
                  onChange={(v) => setForm({ ...form, priceType: v })}
                  options={priceTypeOptions}
                />
              </div>

              <Input
                label={
                  form.priceType === "percentage" ? "Percentage (%)" : "Price"
                }
                type="number"
                value={form.price}
                onChange={(v) => setForm({ ...form, price: Number(v) })}
              />

              <Input
                label="Sort Order"
                type="number"
                value={form.sortOrder}
                onChange={(v) => setForm({ ...form, sortOrder: Number(v) })}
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
            <div className="flex gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
              >
                Cancel
              </Button>

              <Button
                type="submit"
                disabled={saving}
                className="bg-[#FFB320] text-white cursor-pointer"
              >
                {saving ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
