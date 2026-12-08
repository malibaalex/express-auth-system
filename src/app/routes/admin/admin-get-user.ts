import Controllers from "@/app/controllers/index.js"
import Middlewares from "@/app/middlewares/index.js"
import BaseRoute from "@/core/base/base-route.js"

class AdminGetUserRoute extends BaseRoute {
  constructor(path: string) {
    super(path, {
      method: "get",
      route: "/users/:userId",
      rateLimit: { limit: 30, minutes: 5 },
      middlewares: [Middlewares.Auth.User, Middlewares.Authz.Admin],
      controller: Controllers.Admin.GetUser,
    })
  }
}

export default AdminGetUserRoute
