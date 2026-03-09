import { Body, Controller, Post } from '@nestjs/common'
import type { DigiflazzService } from './digiflazz.service'
import type { DigiflazzDepositDto } from './dto/deposit.dto'

@Controller('integrations/digiflazz')
export class DigiflazzController {
  constructor(private readonly digiflazzService: DigiflazzService) {}

  @Post('deposit')
  async createDeposit(@Body() dto: DigiflazzDepositDto) {
    return this.digiflazzService.createDeposit(dto.amount, dto.bank, dto.owner_name)
  }

  @Post('sync-price')
  async syncPrice() {
    const prepaid = await this.digiflazzService.getPriceList('prepaid')
    const pasca = await this.digiflazzService.getPriceList('pasca')
    const updatedCount = await this.digiflazzService.syncAllProducts(prepaid, pasca)

    return {
      success: true,
      prepaid_count: prepaid.data.length,
      pasca_count: pasca.data.length,
      updated_products: updatedCount,
    }
  }
}
