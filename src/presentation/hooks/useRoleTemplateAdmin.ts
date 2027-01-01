"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import container from "@/core/infrastructure/di/container";
import type { ISystemAdminService } from "@/core/domain/services/ISystemAdminService";

const KEY = ["system-admin", "role-templates"];

function getService() {
  return container.resolve<ISystemAdminService>("systemAdminService");
}

export function useManagedRoleTemplates() {
  return useQuery({ queryKey: KEY, queryFn: () => getService().getRoleTemplates() });
}

export function useSaveRoleTemplate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ name, permissionIds }: { name: string; permissionIds: string[] }) =>
      getService().saveRoleTemplate(name, permissionIds),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: KEY });
      queryClient.invalidateQueries({ queryKey: ["roles", "templates"] });
    },
  });
}

export function useRemoveRoleTemplate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (name: string) => getService().removeRoleTemplate(name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: KEY });
      queryClient.invalidateQueries({ queryKey: ["roles", "templates"] });
    },
  });
}
