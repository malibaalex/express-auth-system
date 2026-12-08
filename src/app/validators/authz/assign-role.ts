import BaseMiddleWare from "@/core/base/base-middleware.js"
import { ROLES } from "@/core/utils/utils-constants.js"
import { Request, Response, NextFunction } from "express"

const roleValues = Object.values(ROLES) as [string, ...string[]]

class AssignRoleValidator extends BaseMiddleWare {
  paramSchema = this.z.object({
    userId: this.z.uuid(),
  })

  bodySchema = this.z.object({
    role: this.z.enum(roleValues),
    action: this.z.enum(["add", "remove"]),
  })

  protected async middleware(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    this.paramHandler(
      req,
      res,
      () => {
        if (res.headersSent) return
        this.bodyHandler(req, res, next, this.bodySchema)
      },
      this.paramSchema,
    )
  }
}

export default AssignRoleValidator
