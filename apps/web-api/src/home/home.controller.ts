import { Controller, Get } from '@nestjs/common'
import { asc, eq } from '@repo/db'
import { tb } from '@repo/db/types'
import { SendResponse } from '../common/utils/response'
import type { DatabaseService } from '../database/database.service'
import type { StorageService } from '../storage/storage.service'

@Controller('home')
export class HomeController {
  constructor(
    private readonly databaseService: DatabaseService,
    private readonly storageService: StorageService,
  ) {}

  @Get('products')
  async getHomeProducts() {
    const categories = await this.databaseService.db.query.productCategories.findMany({
      where: eq(tb.productCategories.is_available, true),
      orderBy: asc(tb.productCategories.name),
      columns: {
        id: true,
        name: true,
        slug: true,
        type: true,
        image_url: true,
        publisher: true,
        is_featured: true,
        label: true,
      },
    })

    const groupedByType = categories.reduce(
      (acc, curr) => {
        const typeStr = curr.type || 'LAINNYA'
        if (!acc[typeStr]) {
          acc[typeStr] = { items: [] }
        }

        acc[typeStr].items.push({
          ...curr,
          image_url: this.storageService.getFileUrl(curr.image_url),
        })
        return acc
      },
      {} as Record<string, { items: any[] }>,
    )

    const data = Object.keys(groupedByType).map((key) => ({
      name: key,
      items: groupedByType[key].items,
    }))

    return SendResponse.success(data, 'Home products retrieved successfully')
  }
}
