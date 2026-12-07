import Controllers from "@/app/controllers/index.js"
import Middlewares from "@/app/middlewares/index.js"
import BaseRoute from "@/core/base/base-route.js"

class AdminDeleteUserRoute extends BaseRoute {
  constructor(path: string) {
    super(path, {
      method: "delete",
      route: "/users/:userId",
      rateLimit: { limit: 10, minutes: 5 },
      middlewares: [Middlewares.Auth.User, Middlewares.Authz.Admin],
      controller: Controllers.Admin.Delete,
    })
  }
}

export default AdminDeleteUserRoute
