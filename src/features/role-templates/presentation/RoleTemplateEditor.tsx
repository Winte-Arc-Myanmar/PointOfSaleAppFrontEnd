"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/presentation/components/ui/button";
import { AppLoader } from "@/presentation/components/loader";
import { DetailPageHeader } from "@/presentation/components/detail";
import { useToast } from "@/presentation/providers/ToastProvider";
import { useConfirm } from "@/presentation/hooks/useConfirm";
import { usePermissions } from "@/presentation/hooks/usePermissions";
import { usePermissionCatalog } from "@/presentation/hooks/usePermissionCatalog";
import { getPaginatedItems } from "@/presentation/hooks/pagination";
import {
  useManagedRoleTemplates,
  useRemoveRoleTemplate,
  useSaveRoleTemplate,
} from "@/presentation/hooks/useRoleTemplateAdmin";
import { getHttpErrorMessage } from "@/lib/http-error";
import { RolePermissionGrid } from "@/features/roles/presentation/RolePermissionGrid";

const sameSet = (a: Set<string>, b: Set<string>) =>
  a.size === b.size && [...a].every((id) => b.has(id));

export function RoleTemplateEditor({ name }: { name: string }) {
  const router = useRouter();
  const isNew = useSearchParams().get("new") === "1";
  const toast = useToast();
  const confirm = useConfirm();
  const { isSystemAdmin } = usePermissions();
  const { data: templates, isLoading } = useManagedRoleTemplates();
  const { data: catalog, isLoading: isCatalogLoading } = usePermissionCatalog();
  const permissions = useMemo(() => getPaginatedItems(catalog), [catalog]);
  const save = useSaveRoleTemplate();
  const remove = useRemoveRoleTemplate();

  const template = templates?.find((t) => t.name === name);
  const held = useMemo(() => new Set(template?.permissionIds ?? []), [template?.permissionIds]);
  const [edits, setEdits] = useState<Set<string> | null>(null);
  const selected = edits ?? held;
  const changed = edits !== null && !sameSet(edits, held);
  const isOwner = name === "Owner";

  if (!isSystemAdmin) {
    return <p className="text-sm text-muted">Only a system admin can manage role templates.</p>;
  }
  if (isLoading || isCatalogLoading) {
    return <AppLoader fullScreen={false} size="md" message="Loading template..." />;
  }
  if (!template && !isNew) {
    return (
      <div className="space-y-4">
        <p className="text-red-500">No template named &quot;{name}&quot;.</p>
        <Button variant="outline" onClick={() => router.push("/role-templates")}>
          Back to Role templates
        </Button>
      </div>
    );
  }

  const onSave = () =>
    save.mutate(
      { name, permissionIds: Array.from(selected) },
      {
        onSuccess: () => {
          setEdits(null);
          toast.success("Template saved. Shops see it next time they add a role.");
          if (isNew) router.replace(`/role-templates/${encodeURIComponent(name)}`);
        },
        onError: (err) => toast.error(getHttpErrorMessage(err, "Failed to save the template.")),
      },
    );

  const onRemove = async () => {
    const reset = Boolean(template?.builtIn);
    const ok = await confirm({
      title: reset ? "Reset to default" : "Delete template",
      description: reset
        ? `Put "${name}" back to its original permissions? Roles shops already made from it are not changed.`
        : `Delete "${name}"? Roles shops already made from it are not changed.`,
      confirmLabel: reset ? "Reset" : "Delete",
      variant: "destructive",
    });
    if (!ok) return;
    remove.mutate(name, {
      onSuccess: () => {
        setEdits(null);
        toast.success(reset ? "Template reset to default." : "Template deleted.");
        if (!reset) router.push("/role-templates");
      },
      onError: (err) => toast.error(getHttpErrorMessage(err, "Failed to change the template.")),
    });
  };

  const status = !template ? "New" : !template.builtIn ? "Added" : template.edited ? "Edited" : "Default";

  return (
    <div className="space-y-6">
      <DetailPageHeader backHref="/role-templates" backLabel="Role templates" title={name} />

      <div className="flex flex-wrap items-center gap-3 text-sm text-muted">
        <span>Status: {status}</span>
        {template?.onboarding ? <span>· New shops get this as a starter role</span> : null}
        {template && (template.edited || !template.builtIn) && !isOwner ? (
          <Button type="button" variant="outline" size="sm" onClick={onRemove} disabled={remove.isPending}>
            {template.builtIn ? "Reset to default" : "Delete template"}
          </Button>
        ) : null}
      </div>

      {isOwner ? (
        <p className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-muted">
          The Owner template always has every permission, so it cannot be changed.
        </p>
      ) : (
        <p className="text-sm text-muted">
          Tick what this template gives. A shop only gets the ticked permissions it has turned on, and
          roles already made from this template are not changed.
        </p>
      )}

      <RolePermissionGrid
        permissions={permissions}
        selected={isOwner ? new Set(permissions.map((p) => p.id)) : selected}
        onChange={setEdits}
        readOnly={isOwner}
      />

      {!isOwner && (changed || (isNew && !template)) ? (
        <div className="sticky bottom-24 z-10 mb-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-mint/50 bg-background/95 px-5 py-3 shadow-lg backdrop-blur">
          <span className="text-sm font-medium">
            {template ? "Unsaved template changes" : `New template · ${selected.size} permissions`}
          </span>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={save.isPending}
              onClick={() => (template ? setEdits(null) : router.push("/role-templates"))}
            >
              {template ? "Discard" : "Cancel"}
            </Button>
            <Button type="button" disabled={save.isPending} onClick={onSave}>
              {save.isPending ? "Saving..." : "Save"}
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
