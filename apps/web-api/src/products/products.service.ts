/* eslint-disable @typescript-eslint/no-unsafe-argument */

/* eslint-disable @typescript-eslint/no-unsafe-call */

import { Injectable, NotFoundException } from '@nestjs/common'
import { and, asc, count, eq, type SQL } from '@repo/db'
import { tb } from '@repo/db/types'
import type { MetaPaginated } from 'src/common/types/meta.type'
import { SendResponse } from 'src/common/utils/response'
import type { DatabaseService } from 'src/database/database.service'
import type { StorageService } from 'src/storage/storage.service'
import type { GetAllProductsDto } from './products.dto'

@Injectable()
export class ProductsService {
  constructor(
    private readonly databaseService: DatabaseService,
    private readonly storageService: StorageService,
  ) {}

  async getBySlug(slug: string): Promise<{ success: boolean; data: any }> {
    const category = await this.databaseService.db.query.productCategories.findFirst({
      where: eq(tb.productCategories.slug, slug),
      columns: {
        id: true,
        name: true,
        slug: true,
        delivery_type: true,
        description: true,
        image_url: true,
        is_featured: true,
        is_available: true,
        label: true,
        banner_url: true,
        publisher: true,
        is_seo_enabled: true,
        seo_title: true,
        seo_description: true,
        seo_image: true,
        sub_name: true,
      },
      with: {
        input_on_product_category: {
          with: {
            input_field: {
              columns: {
                name: true,
                type: true,
                options: true,
                placeholder: true,
                is_required: true,
                title: true,
              },
            },
          },
        },
        product_sub_categories: {
          columns: {
            name: true,
            sub_name: true,
            image_url: true,
            is_featured: true,
            is_available: true,
            label: true,
          },
          with: {
            products: {
              columns: {
                id: true,
                name: true,
                image_url: true,
                price: true,
                is_available: true,
                is_featured: true,
                notes: true,
                stock: true,
                billing_type: true,
                cut_off_start: true,
                cut_off_end: true,
                description: true,
                label_text: true,
                sku_code: true,
                sub_name: true,
                label_image: true,
              },
              orderBy: asc(tb.products.price),
            },
          },
        },
      },
    })

    if (!category) {
      throw new NotFoundException(`Category with slug ${slug} not found`)
    }

    const inputFields = category.input_on_product_category.map((input) => input.input_field)

    delete category.input_on_product_category

    const buildDiscounts = category.product_sub_categories.map((subCategory) => {
      const products = subCategory.products.map((product) => {
        return {
          image_url: this.storageService.getFileUrl(product.image_url),
          ...product,
          discount: 0,
          total_price: Math.round(product.price),
          offer: null,
        }
      })

      return {
        ...subCategory,
        image_url: this.storageService.getFileUrl(subCategory.image_url),
        products: products,
      }
    })

    delete category.product_sub_categories

    const buildProductFlashSale: any[] = []

    return SendResponse.success(
      {
        ...category,
        input_fields: inputFields,
        product_sub_categories: buildDiscounts,
        flash_sales: buildProductFlashSale,
      },
      'Category retrieved successfully',
    )
  }

  async getProducts(data: GetAllProductsDto) {
    const where: SQL[] = [eq(tb.products.billing_type, data.billing_type)]

    if (data.category_id) {
      where.push(eq(tb.productCategories.id, data.category_id))
    }

    const products = await this.databaseService.db
      .select({
        id: tb.products.id,
        name: tb.products.name,
        category_name: tb.productCategories.name,
        sub_category_name: tb.productSubCategories.name,
        image_url: tb.products.image_url,
        price: tb.products.price,
        is_available: tb.products.is_available,
        billing_type: tb.products.billing_type,
        cut_off_start: tb.products.cut_off_start,
        cut_off_end: tb.products.cut_off_end,
        description: tb.products.description,
        sku_code: tb.products.sku_code,
        sub_name: tb.products.sub_name,
      })
      .from(tb.products)
      .innerJoin(
        tb.productSubCategories,
        eq(tb.products.product_sub_category_id, tb.productSubCategories.id),
      )
      .innerJoin(
        tb.productCategories,
        eq(tb.productSubCategories.product_category_id, tb.productCategories.id),
      )
      .where(and(...where))
      .orderBy(asc(tb.productCategories.name), asc(tb.products.price))
      .limit(data.limit)
      .offset((data.page - 1) * data.limit)

    const [total] = await this.databaseService.db
      .select({
        count: count(),
      })
      .from(tb.products)
      .innerJoin(
        tb.productSubCategories,
        eq(tb.products.product_sub_category_id, tb.productSubCategories.id),
      )
      .innerJoin(
        tb.productCategories,
        eq(tb.productSubCategories.product_category_id, tb.productCategories.id),
      )
      .where(and(...where))

    const productsWithUrls = products.map((product) => ({
      ...product,
      image_url: this.storageService.getFileUrl(product.image_url),
    }))

    return SendResponse.success<typeof products, MetaPaginated>(
      productsWithUrls,
      'Products retrieved successfully',
      {
        meta: {
          limit: data.limit,
          page: data.page,
          total: total.count || 0,
          total_pages: Math.ceil((total.count || 0) / data.limit) || 1,
        },
      },
    )
  }
}
