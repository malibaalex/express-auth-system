import AdminAssignRoleRoute from "./admin-assign-role.js"
import AdminDeleteUserRoute from "./admin-delete-user.js"
import AdminGetUserRoute from "./admin-get-user.js"
import AdminListUsersRoute from "./admin-list-users.js"

const path = "/admin"

const AdminRoutes = {
  ListUsers: new AdminListUsersRoute(path),
  GetUser: new AdminGetUserRoute(path),
  AssignRole: new AdminAssignRoleRoute(path),
  DeleteUser: new AdminDeleteUserRoute(path),
}

export default AdminRoutes
