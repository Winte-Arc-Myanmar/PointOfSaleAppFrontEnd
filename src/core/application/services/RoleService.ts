/**
 * Role service implementation.
 * Application layer - delegates to IRoleRepository.
 */

import type { IRoleService } from "@/core/domain/services/IRoleService";
import type {
  GetRolesParams,
  IRoleRepository,
} from "@/core/domain/repositories/IRoleRepository";
import type { Role, RoleTemplate } from "@/core/domain/entities/Role";
import type { CreateRoleDto } from "@/core/application/dtos/RoleDto";
import type { PaginatedResult } from "@/core/domain/types/pagination";

export class RoleService implements IRoleService {
  constructor(private readonly repo: IRoleRepository) {}

  getAll(params?: GetRolesParams): Promise<PaginatedResult<Role>> {
    return this.repo.getAll(params);
  }

  getById(id: string): Promise<Role> {
    return this.repo.getById(id);
  }

  create(data: CreateRoleDto): Promise<Role> {
    return this.repo.create(data);
  }

  delete(id: string): Promise<void> {
    return this.repo.delete(id);
  }

  assignPermissions(roleId: string, permissionIds: string[]): Promise<void> {
    return this.repo.assignPermissions(roleId, permissionIds);
  }

  setPermissions(roleId: string, permissionIds: string[]): Promise<void> {
    return this.repo.setPermissions(roleId, permissionIds);
  }

  getAvailablePermissionIds(): Promise<string[]> {
    return this.repo.getAvailablePermissionIds();
  }

  getTemplates(tenantId?: string): Promise<RoleTemplate[]> {
    return this.repo.getTemplates(tenantId);
  }
}

