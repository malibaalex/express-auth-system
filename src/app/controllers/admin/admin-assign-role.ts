import BaseAuthController from "@/app/controllers/auth/base-auth-controller.js"
import { ValidatorTypes } from "@/app/validators/index.js"
import { ROLES } from "@/core/utils/utils-constants.js"
import { Request, Response } from "express"

type RoleName = (typeof ROLES)[keyof typeof ROLES]

class AssignRoleController extends BaseAuthController {
  protected async module(req: Request, res: Response): Promise<void> {
    const { User, Authz } = this.Services
    const { userId } = req.params as ValidatorTypes["User"]["UserId"]
    const { role, action } = req.body as {
      role?: RoleName
      action?: "add" | "remove"
    }

    if (!userId || !role || (action !== "add" && action !== "remove")) {
      this.respond(res, "BAD_REQUEST", {
        message: "userId, role, and action (add|remove) are required",
      })
      return
    }

    if (!Object.values(ROLES).includes(role)) {
      this.respond(res, "BAD_REQUEST", { message: "unknown role" })
      return
    }

    // Guard: admin can't strip their own admin role
    if (
      req.currentUser?.userId === userId &&
      role === ROLES.ADMIN &&
      action === "remove"
    ) {
      this.respond(res, "FORBIDDEN", {
        message: "cannot remove own admin role",
      })
      return
    }

    const target = await User.FindById.call({ userId })
    if (!target) {
      this.respond(res, "NOT_FOUND", { message: "user not found" })
      return
    }

    // Resolve role name → role row
    const roleRow = await Authz.Role.FindByName.call({ name: role })
    if (!roleRow) {
      this.respond(res, "NOT_FOUND", { message: "role not found" })
      return
    }

    if (action === "add") {
      await Authz.UserRole.Assign.call({ userId, roleId: roleRow.id })
    } else {
      await Authz.UserRole.Revoke.call({ userId, roleId: roleRow.id })
    }

    // Return the user's current role set so the demo shows the effect
    const roles = await Authz.UserRole.FindByUserId.call({ userId })

    this.respond(res, "SUCCESS", {
      data: { userId, roles: (roles ?? []).map((r) => r.role.name) },
    })
  }
}

export default AssignRoleController
