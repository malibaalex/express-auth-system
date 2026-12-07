import Profile from "./profile/index.js"
import userIdValidator from "./user-id.js"

const User = {
  Profile,
  UserId: new userIdValidator(),
}

export default User
