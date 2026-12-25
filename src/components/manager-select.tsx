"use client";

import { adminUserPageSchema } from "@/lib/admin-types";
import { useApiResource } from "@/lib/use-api-resource";

export function ManagerSelect({
  value,
  onChange,
}: Readonly<{ value: string; onChange: (managerId: string) => void }>) {
  const managers = useApiResource(
    "/api/admin/managers?page=1&limit=100",
    adminUserPageSchema,
  );

  return (
    <label className="grid gap-1.5 text-sm font-medium">
      Catering manager
      <select
        className="h-11 w-full min-w-0 rounded-control border border-input bg-background px-3 font-normal"
        disabled={!managers.data}
        onChange={(event) => onChange(event.target.value)}
        value={value}
      >
        <option value="">
          {managers.loading
            ? "Loading managers…"
            : managers.error
              ? "Managers unavailable"
              : "All managers"}
        </option>
        {managers.data?.items.map((manager) => (
          <option key={manager.id} value={manager.id}>
            {manager.businessName || manager.name || manager.email}
          </option>
        ))}
      </select>
    </label>
  );
}
