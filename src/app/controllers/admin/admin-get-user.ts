import BaseAuthController from "@/app/controllers/auth/base-auth-controller.js"
import { ValidatorTypes } from "@/app/validators/index.js"
import { Request, Response } from "express"

class GetUserController extends BaseAuthController {
  protected async module(req: Request, res: Response): Promise<void> {
    const { User, Authz } = this.Services
    const { userId } = req.params as ValidatorTypes["User"]["UserId"]

    if (!userId) {
      this.respond(res, "BAD_REQUEST", { message: "userId is required" })
      return
    }

    const user = await User.FindById.call({ userId })
    if (!user) {
      this.respond(res, "NOT_FOUND", { message: "user not found" })
      return
    }

    // Roles are part of the demo: show what the user currently has
    const userRoles = await Authz.UserRole.FindByUserId.call({ userId })
    const roles = (userRoles ?? []).map((r) => r.role.name)
    const permissions = [
      ...new Set(
        (userRoles ?? []).flatMap((r) =>
          r.role.rolePermissions.map((rp) => rp.permission.name),
        ),
      ),
    ]

    this.respond(res, "SUCCESS", {
      data: {
        user: this.publicUser(user, { roles, permissions }),
        roles,
      },
    })
  }
}

export default GetUserController
