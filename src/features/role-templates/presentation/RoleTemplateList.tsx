"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Button } from "@/presentation/components/ui/button";
import { Input } from "@/presentation/components/ui/input";
import { AppLoader } from "@/presentation/components/loader";
import { usePermissions } from "@/presentation/hooks/usePermissions";
import { useManagedRoleTemplates } from "@/presentation/hooks/useRoleTemplateAdmin";

export function RoleTemplateList() {
  const router = useRouter();
  const { isSystemAdmin } = usePermissions();
  const { data: templates, isLoading, error, refetch } = useManagedRoleTemplates();
  const [newName, setNewName] = useState("");

  if (!isSystemAdmin) {
    return <p className="text-sm text-muted">Only a system admin can manage role templates.</p>;
  }
  if (isLoading) return <AppLoader fullScreen={false} size="md" message="Loading templates..." />;
  if (error || !templates) {
    return (
      <div className="space-y-3">
        <p className="text-red-500">Failed to load role templates.</p>
        <Button variant="outline" onClick={() => refetch()}>
          Retry
        </Button>
      </div>
    );
  }

  const taken = new Set(templates.map((t) => t.name.toLowerCase()));
  const name = newName.trim();
  const canAdd = name.length > 0 && !taken.has(name.toLowerCase());

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">
        Shops pick these under <b>Roles → Add Role → Start from</b>. Onboarding templates are also
        the starter roles every new shop gets.
      </p>

      <form
        className="flex flex-col gap-2 sm:flex-row sm:items-center"
        onSubmit={(event) => {
          event.preventDefault();
          if (canAdd) router.push(`/role-templates/${encodeURIComponent(name)}?new=1`);
        }}
      >
        <Input
          value={newName}
          onChange={(event) => setNewName(event.target.value)}
          placeholder="New template name, e.g. Night Cashier"
          className="sm:max-w-xs"
        />
        <Button type="submit" disabled={!canAdd}>
          <Plus className="mr-2 h-4 w-4" />
          New template
        </Button>
        {name && !canAdd ? <span className="text-xs text-red-600">That name is already used.</span> : null}
      </form>

      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-sm">
          <thead className="bg-muted/40 text-left text-xs uppercase text-muted">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Permissions</th>
              <th className="px-4 py-3">New shops get it</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {templates.map((t) => (
              <tr key={t.name} className="border-t border-border hover:bg-muted/30">
                <td className="px-4 py-3 font-medium">
                  <Link href={`/role-templates/${encodeURIComponent(t.name)}`} className="hover:underline">
                    {t.name}
                  </Link>
                </td>
                <td className="px-4 py-3">{t.name === "Owner" ? "All" : t.permissionIds.length}</td>
                <td className="px-4 py-3">{t.onboarding ? "Yes" : "–"}</td>
                <td className="px-4 py-3 text-muted">
                  {!t.builtIn ? "Added" : t.edited ? "Edited" : "Default"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
