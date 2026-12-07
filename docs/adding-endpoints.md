Adding an Endpoint
Every endpoint is the same few files, each in its own folder with a registry index.ts. Follow the steps in order. The example adds GET /api/admin/users, which lists all users for an admin.

The checklist
#	Step	Where	Skip when
1	Schema change and migration	prisma/schemas/*.prisma	No new data
2	Service	src/database/services/<domain>/	An existing service already does the query
3	Validator	src/app/validators/<domain>/	The request has no input, or an existing validator fits
4	Middleware	src/app/middlewares/	Existing ones cover the checks
5	Controller	src/app/controllers/<domain>/	Never
6	Route	src/app/routes/<domain>/	Never
7	Register and mount	each folder's index.ts, then routes/index.ts	Never
8	Seed	prisma/seed.ts	No new permission
9	Test	tests/<domain>/	Never
10	Docs	docs/api-reference.md	Never
The rules
One class per file, default-exported, with a registry entry in the folder's index.ts.

Services do one data operation. No hashing, no token signing, no env, no decisions. They return a row, a count, or null.

null from service.call() means "nothing found" or "the database failed". Controllers treat it as a 500, or a 404 when that's the only sensible reading.

Controllers decide. Status codes, orchestration, hashing and signing happen here.

Never trust the client for identity. Take the user ID from req.currentUser, never from the body or URL.

Never return req.currentUser directly. It contains the password hash. In auth controllers use publicUser(user, access).

Normalize in validators. Emails are trimmed and lowercased there, and services match them exactly.

Validator types come from the registry. Controllers import ValidatorTypes from validators/index.ts, never a per-file type.

Worked example: GET /api/admin/users
1. Schema
Nothing to change — User already has email (unique, indexed) and createdAt, which cover listing and search.

2. Service
One query, paginated with an items-and-total transaction.

ts
// src/database/services/user/user-list.ts
import BaseService from "@/database/system/base-service.js"
import type { UserWithProfile } from "@/types/user.js"
import type { Page } from "@/types/db.js"

export interface ListUsersInput extends Page {
  search?: string
}
export interface ListUsersResult {
  items: UserWithProfile[]
  total: number
}

class ListUsersService extends BaseService<ListUsersInput, ListUsersResult> {
  protected async transaction(
    data: ListUsersInput,
  ): Promise<ListUsersResult | null> {
    const { skip, take } = this.cursor(data)
    const where = data.search
      ? {
          OR: [
            { email: { contains: data.search, mode: "insensitive" as const } },
            {
              profile: {
                fullName: { contains: data.search, mode: "insensitive" as const },
              },
            },
          ],
        }
      : {}
    const [items, total] = await this.database.$transaction([
      this.database.user.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: "desc" },
        include: { profile: true },
      }),
      this.database.user.count({ where }),
    ])
    return { items, total }
  }
}

export default ListUsersService
Register it in src/database/services/user/index.ts:

ts
const User = {
  // ...existing
  List: new ListUsersService(),
}
3. Validator
Pagination is already handled by an existing Validators.User.List if you have one; if not, create it. For new input, create a class with a public schema and wrap it with bodyHandler, paramHandler or queryHandler:

ts
// src/app/validators/user/user-list.ts
import { NextFunction, Request, Response } from "express"
import BaseMiddleWare from "@/core/base/base-middleware.js"

class UserListValidator extends BaseMiddleWare {
  schema = this.z.object({
    page: this.z.coerce.number().int().min(1).default(1),
    pageSize: this.z.coerce.number().int().min(1).max(100).default(20),
    search: this.z.string().trim().max(100).optional(),
  })

  protected middleware(req: Request, res: Response, next: NextFunction): void {
    this.queryHandler(req, res, next, this.schema)
  }
}

export default UserListValidator
Register a new validator in two places:

The domain index.ts (User = { List: new UserListValidator(), ... }).

ValidatorTypes in src/app/validators/index.ts, so controllers get its type:

ts
export type ValidatorTypes = {
  User: {
    List: z.infer<typeof User.List.schema>
    // ...
  }
}
4. Middleware
Not needed. Admin routes use Middlewares.Auth.User (authenticates) then Middlewares.Authz.Admin (requires ADMIN role). Both already exist. If a route needs a rule that isn't a plain role or permission (for example ownership), write a middleware class like UserWriteAccess and register it under Middlewares.

5. Controller
ts
// src/app/controllers/admin/admin-list-users.ts
import { Request, Response } from "express"
import BaseAuthController from "@/app/controllers/auth/base-auth-controller.js"
import type { ValidatorTypes } from "@/app/validators/index.js"

type Query = ValidatorTypes["User"]["List"]

class AdminListUsersController extends BaseAuthController {
  protected async module(req: Request, res: Response): Promise<void> {
    const { page, pageSize, search } = req.query as unknown as Query

    const result = await this.Services.User.List.call({ page, pageSize, search })
    if (!result) {
      this.respond(res, "SERVER_ERROR")
      return
    }

    this.respond(res, "SUCCESS", {
      data: {
        items: result.items.map((u) => this.publicUser(u, undefined)),
        page,
        pageSize,
        total: result.total,
      },
    })
  }
}

export default AdminListUsersController
Register it in src/app/controllers/admin/index.ts as Controllers.Admin.ListUser.

Use respond(res, key, { message?, data? }). Available keys: SUCCESS, CREATED, BAD_REQUEST, UNAUTHORIZED, FORBIDDEN, NOT_FOUND, CONFLICT, TOO_MANY_REQUESTS, SERVER_ERROR. Add a key to HTTP_STATUS and HTTP_MSG if you need another status.

Admin controllers extend BaseAuthController for access to publicUser, loadAccess, and issueSession (for endpoints that touch sessions, like deactivation). Read-only list endpoints could extend BaseController, but BaseAuthController is the uniform choice for admin.

6. Route
A route receives its base path from the constructor. The path is defined once, in the folder's index.ts.

ts
// src/app/routes/admin/admin-list-users-route.ts
import Controllers from "@/app/controllers/index.js"
import Middlewares from "@/app/middlewares/index.js"
import Validators from "@/app/validators/index.js"
import BaseRoute from "@/core/base/base-route.js"

class AdminListUsersRoute extends BaseRoute {
  constructor(path: string) {
    super(path, {
      method: "get",
      route: "/users",
      rateLimit: { limit: 30, minutes: 5 },
      validators: [Validators.User.List],
      middlewares: [
        Middlewares.Auth.User,
        Middlewares.Authz.Admin,
      ],
      controller: Controllers.Admin.ListUser,
    })
  }
}

export default AdminListUsersRoute
Pipeline order is fixed: rate limit, validators, middlewares, controller. Inside middlewares, array order matters, so Middlewares.Auth.User must come before anything that reads req.currentUser or req.access.

Rate limits: pass { limit, minutes }. message is optional. Omit it to get the default text, or pass your own. Don't pass an empty string, it produces a blank 429. The default key is IP plus req.body.email. Pass keyGenerator for anything else.

7. Register and mount
Add the route to the domain's index.ts, which sets the path once:

ts
// src/app/routes/admin/index.ts
const path = "/admin"

const Admin = {
  ListUsers: new AdminListUsersRoute(path),
  GetUser: new AdminGetUserRoute(path),
  AssignRole: new AdminAssignRoleRoute(path),
  DeleteUser: new AdminDeleteUserRoute(path),
}
Then make sure the domain is mounted in src/app/routes/index.ts.

Order matters. Express matches in registration order. GET /admin/users/:userId must be registered after GET /admin/users, and any static sub-path (/users/me, if you ever add one) must come before /users/:userId, or the static segment is captured as an id and fails UUID validation with a 400. Static paths first, parameterized paths after.

8. Seed
Only needed for a new permission. Add it to the PERMISSIONS constant, then to the permission list and role mapping in prisma/seed.ts, and rerun pnpm prisma:seed. The seed is idempotent. This example reuses users:read, so nothing changes. If you add admin endpoints later that need users:write, it's already in PERMISSIONS and mapped to ADMIN.

9. Test
Tests go through the real app with Supertest. Create users with the helpers, and cover at least: unauthenticated (401), unauthorized (403), the happy path, validation (400), and the rate limit (429).

ts
// tests/admin/admin-list-users.test.ts
import { describe, expect, it } from "vitest"
import { api, ROUTES } from "../helpers/app.js"
import { authCookie, createUser } from "../helpers/db.js"

describe("GET /api/admin/users", () => {
  it("returns 401 without a token", async () => {
    expect((await api().get(ROUTES.adminUsers)).status).toBe(401)
  })

  it("returns 403 for a non-admin user", async () => {
    const user = await createUser() // default role: USER
    expect(
      (await api().get(ROUTES.adminUsers).set(authCookie(user))).status,
    ).toBe(403)
  })

  it("returns users for an admin", async () => {
    const admin = await createUser({ role: "ADMIN" })
    const other = await createUser()
    const res = await api().get(ROUTES.adminUsers).set(authCookie(admin))

    expect(res.status).toBe(200)
    const ids = res.body.data.items.map((u: { userId: string }) => u.userId)
    expect(ids).toContain(admin.userId)
    expect(ids).toContain(other.userId)
    expect(res.body.data.items[0]).not.toHaveProperty("password")
  })
})
Add the path to ROUTES in tests/helpers/app.ts (adminUsers: "/api/admin/users").

Test tips:

Assert exact status codes. not.toBe(401) hides bugs, and it once hid a route-ordering bug.

Assert the shape of publicUser, not the raw row. A leaked password field is a real bug — expect(...).not.toHaveProperty("password") catches it.

Mock the mailer with mockMailer() in beforeEach for any route that sends email. Never call Resend from tests.

Rate-limit tests use expectRateLimited(send, limit), and the limit must match the route config.

Users are created with test+...@example.com emails and deleted after each file.

10. Docs
Add the endpoint to the table at the top of api-reference.md and give it a section: request, response, error cases and rate limit.