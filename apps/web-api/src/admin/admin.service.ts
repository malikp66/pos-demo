import { randomUUID } from 'node:crypto'
import { Injectable } from '@nestjs/common'
import { and, desc, eq, sql } from '@repo/db'
import { BalanceMutationRefType, BalanceMutationType, tb } from '@repo/db/types'
import type { DigiflazzService } from 'src/integrations/h2h/digiflazz/digiflazz.service'
import { SendResponse } from '../common/utils/response'
import type { DatabaseService } from '../database/database.service'
import type { DigiflazzDepositDto, TopupUserDto } from './admin.dto'

@Injectable()
export class AdminService {
  constructor(
    private readonly databaseService: DatabaseService,
    private readonly digiflazzService: DigiflazzService,
  ) {}

  async createDigiflazzDeposit(data: DigiflazzDepositDto) {
    const result = await this.digiflazzService.createDeposit(
      data.amount,
      data.bank,
      data.owner_name,
    )
    return SendResponse.success(result.data, 'Berhasil membuat request deposit Digiflazz')
  }

  async topupUser(userId: string, data: TopupUserDto) {
    const result = await this.databaseService.db.transaction(async (tx) => {
      const user = await tx.query.users.findFirst({
        where: eq(tb.users.id, userId),
      })

      if (!user) {
        throw new Error('User tidak ditemukan')
      }

      const newBalance = user.balance + data.amount

      await tx.update(tb.users).set({ balance: newBalance }).where(eq(tb.users.id, userId))

      await tx.insert(tb.balanceMutations).values({
        name: 'Alokasi saldo dari Admin',
        user_id: userId,
        amount: data.amount,
        type: BalanceMutationType.CREDIT,
        ref_type: BalanceMutationRefType.OTHER,
        ref_id: randomUUID(),
        balance_before: user.balance,
        balance_after: newBalance,
      })

      return { newBalance, user }
    })

    return SendResponse.success(result, 'Berhasil mengalokasikan saldo cabang')
  }

  async getBranchStats() {
    // Get all non-admin users with their balance
    const users = await this.databaseService.db.query.users.findMany({
      where: sql`LOWER(${tb.users.role}) != 'admin'`,
      columns: { id: true, name: true, balance: true, role: true },
    })

    // For each user, get their order count
    const result = await Promise.all(
      users.map(async (user) => {
        const orderCount = await this.databaseService.db
          .select({ count: sql<number>`count(*)` })
          .from(tb.orders)
          .where(eq(tb.orders.user_id, user.id))
        return {
          name: user.name,
          saldo: user.balance,
          orders: Number(orderCount[0].count),
        }
      }),
    )

    return SendResponse.success(result, 'Success')
  }

  async getDashboard() {
    const [totalUsers, totalOrders, totalDeposits] = await Promise.all([
      this.databaseService.db.select({ count: sql<number>`count(*)` }).from(tb.users),
      this.databaseService.db.select({ count: sql<number>`count(*)` }).from(tb.orders),
      this.databaseService.db.select({ count: sql<number>`count(*)` }).from(tb.deposits),
    ])

    return SendResponse.success({
      total_users: Number(totalUsers[0].count),
      total_orders: Number(totalOrders[0].count),
      total_deposits: Number(totalDeposits[0].count),
    })
  }

  async getDeposits(query: any) {
    const page = Number(query.page) || 1
    const limit = Number(query.limit) || 10
    const offset = (page - 1) * limit

    const conditions = []
    if (query.user_id) conditions.push(eq(tb.deposits.user_id, query.user_id))

    const data = await this.databaseService.db.query.deposits.findMany({
      where: conditions.length > 0 ? and(...conditions) : undefined,
      with: {
        user: { columns: { id: true, name: true, email: true } },
      },
      orderBy: [desc(tb.deposits.created_at)],
      limit,
      offset,
    })

    // Simplistic pagination count for now
    const total = await this.databaseService.db
      .select({ count: sql<number>`count(*)` })
      .from(tb.deposits)
      .where(conditions.length > 0 ? and(...conditions) : undefined)

    const count = Number(total[0].count)

    return SendResponse.success(data, 'Success', {
      meta: {
        pagination: { total: count, total_pages: Math.ceil(count / limit), page, limit },
      },
    })
  }

  async getOrders(query: any) {
    const page = Number(query.page) || 1
    const limit = Number(query.limit) || 10
    const offset = (page - 1) * limit

    const conditions = []
    if (query.user_id) conditions.push(eq(tb.orders.user_id, query.user_id))

    const data = await this.databaseService.db.query.orders.findMany({
      where: conditions.length > 0 ? and(...conditions) : undefined,
      with: {
        user: { columns: { id: true, name: true, email: true } },
      },
      orderBy: [desc(tb.orders.created_at)],
      limit,
      offset,
    })

    const total = await this.databaseService.db
      .select({ count: sql<number>`count(*)` })
      .from(tb.orders)
      .where(conditions.length > 0 ? and(...conditions) : undefined)

    const count = Number(total[0].count)

    return SendResponse.success(data, 'Success', {
      meta: {
        pagination: { total: count, total_pages: Math.ceil(count / limit), page, limit },
      },
    })
  }

  async getMutations(query: any) {
    const page = Number(query.page) || 1
    const limit = Number(query.limit) || 10
    const offset = (page - 1) * limit

    const conditions = []
    if (query.user_id) conditions.push(eq(tb.balanceMutations.user_id, query.user_id))

    const data = await this.databaseService.db.query.balanceMutations.findMany({
      where: conditions.length > 0 ? and(...conditions) : undefined,
      with: {
        user: { columns: { id: true, name: true, email: true } },
      },
      orderBy: [desc(tb.balanceMutations.created_at)],
      limit,
      offset,
    })

    const total = await this.databaseService.db
      .select({ count: sql<number>`count(*)` })
      .from(tb.balanceMutations)
      .where(conditions.length > 0 ? and(...conditions) : undefined)

    const count = Number(total[0].count)

    return SendResponse.success(data, 'Success', {
      meta: {
        pagination: { total: count, total_pages: Math.ceil(count / limit), page, limit },
      },
    })
  }

  async getUsersList() {
    const data = await this.databaseService.db.query.users.findMany({
      columns: { id: true, name: true, role: true },
      orderBy: [desc(tb.users.created_at)],
    })

    return SendResponse.success(data, 'Success')
  }

  async getUsers(query: any) {
    const page = Number(query.page) || 1
    const limit = Number(query.limit) || 10
    const offset = (page - 1) * limit

    const conditions = []
    if (query.role) conditions.push(eq(tb.users.role, query.role))

    const data = await this.databaseService.db.query.users.findMany({
      where: conditions.length > 0 ? and(...conditions) : undefined,
      columns: { id: true, name: true, email: true, role: true, balance: true, created_at: true },
      orderBy: [desc(tb.users.created_at)],
      limit,
      offset,
    })

    const total = await this.databaseService.db
      .select({ count: sql<number>`count(*)` })
      .from(tb.users)
      .where(conditions.length > 0 ? and(...conditions) : undefined)

    const count = Number(total[0].count)

    return SendResponse.success(data, 'Success', {
      meta: {
        pagination: { total: count, total_pages: Math.ceil(count / limit), page, limit },
      },
    })
  }
}
