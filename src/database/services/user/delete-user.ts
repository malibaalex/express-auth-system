import BaseService from "@/database/system/base-service.js"
import type { User } from "@/generated/prisma/client.js"

export interface DeleteUserInput {
  userId: string
}

class DeleteUserService extends BaseService<DeleteUserInput, User> {
  protected async transaction(data: DeleteUserInput): Promise<User | null> {
    return await this.database.user.delete({
      where: { userId: data.userId },
    })
  }
}

export default DeleteUserService
