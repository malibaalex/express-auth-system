import Controllers from "@/app/controllers/index.js"
import Middlewares from "@/app/middlewares/index.js"
import Validators from "@/app/validators/index.js"
import BaseRoute from "@/core/base/base-route.js"

class AdminAssignRoleRoute extends BaseRoute {
  constructor(path: string) {
    super(path, {
      method: "post",
      route: "/users/:userId/roles",
      rateLimit: { limit: 20, minutes: 5 },
      validators: [Validators.Authz.Assign],
      middlewares: [Middlewares.Auth.User, Middlewares.Authz.Admin],
      controller: Controllers.Admin.AssignRole,
    })
  }
}

export default AdminAssignRoleRoute
