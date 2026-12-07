import BaseAuthController from "@/app/controllers/auth/base-auth-controller.js"
import { Request, Response } from "express"

class ListUsersController extends BaseAuthController {
  protected async module(req: Request, res: Response): Promise<void> {
    const { User } = this.Services

    const rawPage = Number(req.query.page)
    const rawLimit = Number(req.query.limit)

    const page =
      Number.isFinite(rawPage) && rawPage > 0 ? Math.floor(rawPage) : 1
    const limit =
      Number.isFinite(rawLimit) && rawLimit > 0
        ? Math.min(100, Math.floor(rawLimit))
        : 20
    const search =
      typeof req.query.search === "string" && req.query.search.trim()
        ? req.query.search.trim()
        : undefined

    const result = await User.List.call({ page, limit, search })
    const items = result?.items ?? []
    const total = result?.total ?? 0

    this.respond(res, "SUCCESS", {
      data: {
        items: items.map((u) =>
          this.publicUser(u, { roles: [], permissions: [] }),
        ),
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  }
}

export default ListUsersController
