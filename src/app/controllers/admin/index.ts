import AssignRoleController from "./admin-assign-role.js"
import DeleteUserController from "./admin-delete-user.js"
import GetUserController from "./admin-get-user.js"
import ListUsersController from "./admin-list-users.js"

const Admin = {
  AssignRole: new AssignRoleController(),
  GetUser: new GetUserController(),
  ListUser: new ListUsersController(),
  Delete: new DeleteUserController(),
}

export default Admin
