import BaseService from "@/database/system/base-service.js"
import type { UserRole } from "@/generated/prisma/client.js"

export interface RevokeUserRoleInput {
  userId: string
  roleId: string
}

// deleteMany makes this idempotent: revoking a role the user doesn't have is not an error
class RevokeUserRoleService extends BaseService<RevokeUserRoleInput, UserRole> {
  protected async transaction(
    data: RevokeUserRoleInput,
  ): Promise<UserRole | null> {
    const existing = await this.database.userRole.findUnique({
      where: { userId_roleId: { userId: data.userId, roleId: data.roleId } },
    })

    if (!existing) {
      return null
    }

    return await this.database.userRole.delete({
      where: { userId_roleId: { userId: data.userId, roleId: data.roleId } },
    })
  }
}

export default RevokeUserRoleService
