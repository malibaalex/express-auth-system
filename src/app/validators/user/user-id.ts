import BaseMiddleWare from "@/core/base/base-middleware.js"
import { Request, Response, NextFunction } from "express"

class userIdValidator extends BaseMiddleWare {
  schema = this.z.object({
    userId: this.z.uuid(),
  })

  protected async middleware(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    this.paramHandler(req, res, next, this.schema)
  }
}

export default userIdValidator
