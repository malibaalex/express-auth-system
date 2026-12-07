import BaseService from "@/database/system/base-service.js"
import type { Prisma } from "@/generated/prisma/client.js"
import type { UserWithProfile } from "@/types/user.js"

export interface ListUsersInput {
  page?: number
  limit?: number
  search?: string
}

export interface ListUsersOutput {
  items: UserWithProfile[]
  total: number
}

class ListUsersService extends BaseService<ListUsersInput, ListUsersOutput> {
  protected async transaction(
    data: ListUsersInput = {},
  ): Promise<ListUsersOutput | null> {
    const page = data.page ?? 1
    const pageSize = data.limit ?? this.PAGE_SIZE
    const { skip, take } = this.cursor({ page, pageSize })

    const where: Prisma.UserWhereInput = data.search
      ? {
          OR: [
            { email: { contains: data.search, mode: "insensitive" } },
            {
              profile: {
                fullName: { contains: data.search, mode: "insensitive" },
              },
            },
          ],
        }
      : {}

    const [items, total] = await Promise.all([
      this.database.user.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: "desc" },
        include: { profile: true },
      }),
      this.database.user.count({ where }),
    ])

    return { items, total }
  }
}

export default ListUsersService
