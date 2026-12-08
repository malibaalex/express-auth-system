import RequirePermission from "./authz-require-permission.js"
import RequireRole from "./authz-require-role.js"
import { ROLES } from "@/core/utils/utils-constants.js"

export const Authz = {
  Permission: (...permissions: string[]) => new RequirePermission(permissions),
  Role: (...roles: string[]) => new RequireRole(roles),
  Admin: new RequireRole([ROLES.ADMIN]),
}
