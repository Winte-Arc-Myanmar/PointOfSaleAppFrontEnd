/**
 * Role entity.
 * Domain layer - no framework dependencies.
 */

export interface Role {
  id: string;
  tenantId: string;
  parentId: string | null;
  name: string;
  isSystemDefault: boolean;
  /** The shop's Owner role: always holds every permission and cannot be deleted. */
  isOwner: boolean;
  /** The permissions the role holds, when the API sends them (a single role does). */
  permissionIds?: string[];
}

/** A template as a system admin manages it: permissions from the full catalog. */
export interface ManagedRoleTemplate {
  name: string;
  /** Ships with the platform: can be reset to its default, not deleted. */
  builtIn: boolean;
  /** Given to every new shop as a starter role. */
  onboarding: boolean;
  /** A system admin saved their own version. */
  edited: boolean;
  permissionIds: string[];
}

/** A starting point for a new role, with the permissions it would get in this shop. */
export interface RoleTemplate {
  name: string;
  permissionIds: string[];
  /** Permissions the template has that the signed-in user may not hand out. */
  leftOut: number;
}

