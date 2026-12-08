import BaseAuthController from "@/app/controllers/auth/base-auth-controller.js"
import { ValidatorTypes } from "@/app/validators/index.js"
import { Request, Response } from "express"

class DeleteUserController extends BaseAuthController {
  protected async module(req: Request, res: Response): Promise<void> {
    const { User } = this.Services
    const { userId } = req.params as ValidatorTypes["User"]["UserId"]

    if (!userId) {
      this.respond(res, "BAD_REQUEST", { message: "userId is required" })
      return
    }

    // Guard: admin can't delete themselves (avoids locking out the last admin)
    if (req.currentUser?.userId === userId) {
      this.respond(res, "FORBIDDEN", {
        message: "cannot delete own account",
      })
      return
    }

    const target = await User.FindById.call({ userId })
    if (!target) {
      this.respond(res, "NOT_FOUND", { message: "user not found" })
      return
    }

    // Cascade in schema already removes profile/providers/otps/refreshTokens/userRoles
    const deleted = await User.Delete.call({ userId })
    if (!deleted) {
      this.respond(res, "SERVER_ERROR", { message: "delete failed" })
      return
    }

    this.respond(res, "SUCCESS", { data: { userId } })
  }
}

export default DeleteUserController
