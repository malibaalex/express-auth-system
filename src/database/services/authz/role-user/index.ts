import AssignUserRoleService from "./role-user-assign.js"
import FindUserRolesByUserIdService from "./role-user-find-by-user-id.js"
import RevokeUserRoleService from "./role-user-revoke.js"

const UserRole = {
  Assign: new AssignUserRoleService(),
  Revoke: new RevokeUserRoleService(),
  FindByUserId: new FindUserRolesByUserIdService(),
}

export default UserRole
