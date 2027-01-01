/**
 * System Admin repository - calls system-admin API endpoints.
 * Infrastructure layer.
 */

import type { ManagedRoleTemplate } from "@/core/domain/entities/Role";
import type { ISystemAdminRepository } from "@/core/domain/repositories/ISystemAdminRepository";
import type {
  OnboardTenantDto,
  SystemAdminCreateUserDto,
  CreatedUserDto,
  OnboardTenantResultDto,
  AssignPermissionsDto,
  AssignRoleDto,
} from "@/core/application/dtos/SystemAdminDto";
import type { HttpClient } from "../api/HttpClient";
import { API_ENDPOINTS } from "../api/constants";

export class ApiSystemAdminRepository implements ISystemAdminRepository {
  constructor(private readonly httpClient: HttpClient) {}

  async onboardTenant(data: OnboardTenantDto): Promise<OnboardTenantResultDto> {
    return this.httpClient.post<OnboardTenantResultDto>(
      API_ENDPOINTS.SYSTEM_ADMIN.ONBOARD_TENANT,
      data,
    );
  }

  async deleteTenant(id: string): Promise<void> {
    await this.httpClient.delete(API_ENDPOINTS.SYSTEM_ADMIN.DELETE_TENANT(id));
  }

  async createUser(data: SystemAdminCreateUserDto): Promise<CreatedUserDto> {
    return this.httpClient.post<CreatedUserDto>(
      API_ENDPOINTS.SYSTEM_ADMIN.CREATE_USER,
      data,
    );
  }

  async assignPermissions(data: AssignPermissionsDto): Promise<void> {
    await this.httpClient.post(API_ENDPOINTS.SYSTEM_ADMIN.ASSIGN_PERMISSIONS, data);
  }

  async assignRole(data: AssignRoleDto): Promise<void> {
    await this.httpClient.post(API_ENDPOINTS.SYSTEM_ADMIN.ASSIGN_ROLE, data);
  }

  async getTenantModules(tenantId: string): Promise<string[]> {
    const result = await this.httpClient.get<{ modules?: unknown }>(
      API_ENDPOINTS.SYSTEM_ADMIN.TENANT_MODULES(tenantId),
    );
    return Array.isArray(result?.modules) ? result.modules.map(String) : [];
  }

  async getRoleTemplates(): Promise<ManagedRoleTemplate[]> {
    const result = await this.httpClient.get<unknown>(API_ENDPOINTS.SYSTEM_ADMIN.ROLE_TEMPLATES);
    if (!Array.isArray(result)) return [];
    return result.map((item) => {
      const t = item as Partial<ManagedRoleTemplate>;
      return {
        name: String(t.name ?? ""),
        builtIn: Boolean(t.builtIn),
        onboarding: Boolean(t.onboarding),
        edited: Boolean(t.edited),
        permissionIds: Array.isArray(t.permissionIds) ? t.permissionIds.map(String) : [],
      };
    });
  }

  async saveRoleTemplate(name: string, permissionIds: string[]): Promise<void> {
    await this.httpClient.put(API_ENDPOINTS.SYSTEM_ADMIN.ROLE_TEMPLATE(name), { permissionIds });
  }

  async removeRoleTemplate(name: string): Promise<void> {
    await this.httpClient.delete(API_ENDPOINTS.SYSTEM_ADMIN.ROLE_TEMPLATE(name));
  }
}

