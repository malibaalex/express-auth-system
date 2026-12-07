import DeleteUserService from "./delete-user.js"
import CreateUserService from "./user-create.js"
import FindUserByEmailService from "./user-find-by-email.js"
import FindUserByIdService from "./user-find-by-id.js"
import ListUsersService from "./user-list.js"
import Profile from "./user-profile/index.js"
import UpdateUserService from "./user-update.js"

const User = {
  Create: new CreateUserService(),
  FindByEmail: new FindUserByEmailService(),
  FindById: new FindUserByIdService(),
  Update: new UpdateUserService(),
  List: new ListUsersService(),
  Delete: new DeleteUserService(),
  Profile,
}

export default User
