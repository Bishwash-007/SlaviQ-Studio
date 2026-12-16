import { createAccessControl } from "better-auth/plugins/access";
import { adminAc, defaultStatements } from "better-auth/plugins/admin/access";

/** Shared by the server auth config and the client so both agree on roles. */
export const ac = createAccessControl(defaultStatements);

export const roles = {
  /** Everything, including inviting and removing teammates. */
  admin: ac.newRole({ ...adminAc.statements }),
  /** Content and leads, no team management. */
  editor: ac.newRole({ user: [], session: [] }),
};

export type Role = keyof typeof roles;
export const ROLES = Object.keys(roles) as Role[];
