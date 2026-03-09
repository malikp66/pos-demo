import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common'
import { ApiSecurity } from '@nestjs/swagger'
import { AdminGuard } from '../auth/guards/admin.guard'
import { JwtAuthGuard } from '../auth/guards/jwt.guard'
import type { DigiflazzDepositDto, TopupUserDto } from './admin.dto'
import type { AdminService } from './admin.service'

@ApiSecurity('access-token')
@UseGuards(JwtAuthGuard, AdminGuard)
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Post('digiflazz-deposit')
  async createDigiflazzDeposit(@Body() body: DigiflazzDepositDto) {
    return this.adminService.createDigiflazzDeposit(body)
  }

  @Post('users/:id/topup')
  async topupUser(@Param('id') id: string, @Body() body: TopupUserDto) {
    return this.adminService.topupUser(id, body)
  }

  @Get('branch-stats')
  async getBranchStats() {
    return this.adminService.getBranchStats()
  }

  @Get('dashboard')
  async getDashboard() {
    return this.adminService.getDashboard()
  }

  @Get('deposits')
  async getDeposits(@Query() query: any) {
    return this.adminService.getDeposits(query)
  }

  @Get('orders')
  async getOrders(@Query() query: any) {
    return this.adminService.getOrders(query)
  }

  @Get('mutations')
  async getMutations(@Query() query: any) {
    return this.adminService.getMutations(query)
  }

  @Get('users/list')
  async getUsersList() {
    return this.adminService.getUsersList()
  }

  @Get('users')
  async getUsers(@Query() query: any) {
    return this.adminService.getUsers(query)
  }
}
