/* eslint-disable @typescript-eslint/no-unsafe-argument */

/* eslint-disable @typescript-eslint/no-unsafe-call */

import { Injectable, NotFoundException } from '@nestjs/common'
import { and, asc, eq } from '@repo/db'
import { tb } from '@repo/db/types'
import { SendResponse } from 'src/common/utils/response'
import type { DatabaseService } from 'src/database/database.service'
import type { StorageService } from 'src/storage/storage.service'
import type {
  ProductCategoriesQueryDto,
  ProductCategoryGetByTypeParamsDto,
} from './product-categories.dto'
import type { ProductCategoriesRepository } from './product-categories.repository'

@Injectable()
export class ProductCategoriesService {
  constructor(
    private readonly databaseService: DatabaseService,
    private readonly storageService: StorageService,
    private readonly productCategoriesRepository: ProductCategoriesRepository,
  ) {}

  async getAllCategories(query: ProductCategoriesQueryDto) {
    const categories = await this.productCategoriesRepository.findAll(query)

    return SendResponse.success(
      categories.map((category) => ({
        ...category,
        image_url: this.storageService.getFileUrl(category.image_url),
        icon_url: this.storageService.getFileUrl(category.icon_url),
      })),
      'Categories retrieved successfully',
    )
  }

  async getCategoryById(id: string): Promise<{ success: boolean; data: any }> {
    const category = await this.databaseService.db.query.productCategories.findFirst({
      where: eq(tb.productCategories.id, id),
      with: {
        input_on_product_category: {
          with: {
            input_field: true,
          },
        },
        product_sub_categories: {
          with: {
            products: true,
          },
        },
      },
    })

    if (!category) {
      throw new NotFoundException(`Category with ID ${id} not found`)
    }

    const inputFields = category.input_on_product_category.map((input) => input.input_field)

    delete category.input_on_product_category

    return {
      success: true,
      data: {
        ...category,
        image_url: this.storageService.getFileUrl(category.image_url),
        banner_url: this.storageService.getFileUrl(category.banner_url),
        icon_url: this.storageService.getFileUrl(category.icon_url),
        input_fields: inputFields,
        product_sub_categories: category.product_sub_categories.map((subCategory) => ({
          ...subCategory,
          image_url: this.storageService.getFileUrl(subCategory.image_url),
          products: subCategory.products.map((product) => ({
            ...product,
            image_url: this.storageService.getFileUrl(product.image_url),
          })),
        })),
      },
    }
  }

  async getBySlug(slug: string) {
    const category = await this.databaseService.db.query.productCategories.findFirst({
      where: and(
        eq(tb.productCategories.slug, slug),
        eq(tb.productCategories.is_special_feature, false),
      ),
      columns: {
        id: true,
        name: true,
        slug: true,
        delivery_type: true,
        description: true,
        image_url: true,
        icon_url: true,
        banner_url: true,
        is_featured: true,
        is_available: true,
        label: true,
        publisher: true,
        is_seo_enabled: true,
        seo_title: true,
        seo_description: true,
        seo_image: true,
        sub_name: true,
        product_billing_type: true,
        tags1: true,
        tags2: true,
        type: true,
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
                cut_off_start: true,
                cut_off_end: true,
                description: true,
                label_text: true,
                sku_code: true,
                sub_name: true,
                label_image: true,
              },
              orderBy: asc(tb.products.price), // ✅ sudah ASC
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
          ...product,
          image_url: this.storageService.getFileUrl(product.image_url),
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
        image_url: this.storageService.getFileUrl(category.image_url),
        banner_url: this.storageService.getFileUrl(category.banner_url),
        icon_url: this.storageService.getFileUrl(category.icon_url),
        input_fields: inputFields,
        product_sub_categories: buildDiscounts,
        flash_sales: buildProductFlashSale,
      },
      'Category retrieved successfully',
    )
  }

  async getByType(data: ProductCategoryGetByTypeParamsDto) {
    const categories = await this.productCategoriesRepository.findByType(data.type)

    return SendResponse.success(
      categories.map((category) => ({
        ...category,
        image_url: this.storageService.getFileUrl(category.image_url),
        icon_url: this.storageService.getFileUrl(category.icon_url),
      })),
      'Categories retrieved successfully',
    )
  }
}
