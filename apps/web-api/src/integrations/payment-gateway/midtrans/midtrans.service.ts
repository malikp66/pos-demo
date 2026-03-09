import { BadRequestException, Injectable, Logger } from '@nestjs/common'
import type { ConfigService } from '@nestjs/config'
import { PaymentMethodFeeType, PaymentMethodProvider, PaymentStatus } from '@repo/db/types'
import * as midtransClient from 'midtrans-client'
import type { DBInstance } from 'src/common/types/db-instance'
import type { PaymentGateway } from '../payment.interface'
import type {
  CreatePaymentGatewayRequest,
  CreatePaymentGatewayResponse,
} from '../payment-gateway.type'

@Injectable()
export class MidtransService implements PaymentGateway {
  private logger = new Logger(MidtransService.name)
  private coreApi: midtransClient.CoreApi

  constructor(private readonly configService: ConfigService) {
    this.coreApi = new midtransClient.CoreApi({
      isProduction: this.configService.get<string>('MIDTRANS_IS_PRODUCTION') === 'true',
      serverKey: this.configService.get<string>('MIDTRANS_SERVER_KEY') || '',
      clientKey: this.configService.get<string>('MIDTRANS_CLIENT_KEY') || '',
    })
  }

  async createTransaction(
    data: CreatePaymentGatewayRequest,
    _dbInstance?: DBInstance,
  ): Promise<CreatePaymentGatewayResponse> {
    const fee = this.calculateFee(data.amount, data.fee_in_percent, data.fee_static)

    let amountTotal = data.amount
    let amountReceived = data.amount

    if (data.fee_type === PaymentMethodFeeType.BUYER) {
      amountTotal = data.amount + fee
    } else if (data.fee_type === PaymentMethodFeeType.MERCHANT) {
      amountReceived = data.amount - fee
    } else {
      amountTotal = data.amount + fee
    }

    const parameter = {
      payment_type: data.provider_code,
      transaction_details: {
        order_id: data.id,
        gross_amount: amountTotal,
      },
      customer_details: {
        first_name: data.customer_name || 'Customer',
        email: data.customer_email || 'test@example.com',
        phone: data.customer_phone || '08123456789',
      },
    }

    try {
      const resp = await this.coreApi.charge(parameter)

      let payUrl: string | undefined
      let payCode: string | undefined
      let qrUrl: string | undefined

      if (resp.actions) {
        const action = resp.actions.find((a: any) => a.name === 'generate-qr-code')
        if (action) qrUrl = action.url
      }
      if (resp.va_numbers && resp.va_numbers.length > 0) {
        payCode = resp.va_numbers[0].va_number
      }
      if (resp.redirect_url) {
        payUrl = resp.redirect_url
      }

      return {
        id: data.id,
        ref_id: resp.transaction_id || data.id,
        provider_name: PaymentMethodProvider.MIDTRANS,
        provider_code: data.provider_code,
        amount: data.amount,
        amount_received: amountReceived,
        amount_total: amountTotal,
        total_fee: fee,
        fee_type: data.fee_type,
        customer_name: data.customer_name,
        customer_email: data.customer_email,
        customer_phone: data.customer_phone,
        order_items: data.order_items,
        expired_at: new Date(Date.now() + data.expired_in * 1000),
        status: PaymentStatus.PENDING,
        pay_code: payCode,
        pay_url: payUrl,
        qr_url: qrUrl,
      }
    } catch (_e: any) {
      this.logger.error('Midtrans create transaction error', _e)
      throw new BadRequestException(`Midtrans Error: ${_e.message}`)
    }
  }

  async cancelTransaction(data: any): Promise<any> {
    try {
      return await (this.coreApi as any).transaction.cancel(data.id)
    } catch (error) {
      this.logger.error(`Error canceling Midtrans transaction ${data.id}`, error)
      return null
    }
  }

  async handleCallback(data: any): Promise<any> {
    try {
      return await (this.coreApi as any).transaction.notification(data)
    } catch (error) {
      this.logger.error('Error handling Midtrans notification', error)
      return null
    }
  }

  calculateFee(amountReceived: number, feePercent: number, feeFixed: number): number {
    return Math.ceil((amountReceived * feePercent) / 100) + feeFixed
  }
}
