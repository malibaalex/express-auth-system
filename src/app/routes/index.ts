import { IRoute } from "@/types/app.js"
import Auth from "./auth/index.js"
import User from "./user/index.js"

const routes: IRoute[] = [...Object.values(Auth), ...Object.values(User)]

export default routes
