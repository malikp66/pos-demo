import crypto from 'node:crypto'
import { BadRequestException, GatewayTimeoutException, Injectable } from '@nestjs/common'
import type { ConfigService } from '@nestjs/config'
import { eq } from '@repo/db'
import { OrderStatus, ProductProvider, tb } from '@repo/db/types'
import axios, { type AxiosInstance } from 'axios'
import type { DatabaseService } from 'src/database/database.service'
import type {
  DigiflazzApiTopupResponse,
  DigiflazzBayarTagihanData,
  DigiflazzBayarTagihanResponse,
  DigiflazzCekTagihanData,
  DigiflazzCekTagihanResponse,
  DigiflazzDepositResponse,
  DigiflazzPostpaidCallbackData,
  DigiflazzPrepaidCallbackData,
  DigiflazzPriceListResponse,
  DigiflazzTopupData,
  DigiflazzTopupResponse,
} from './digiflazz.type'

@Injectable()
export class DigiflazzService {
  private apikey: string
  private username: string
  private callbackSecret: string
  private testing: boolean = false
  private apiClient: AxiosInstance

  constructor(
    private readonly configService: ConfigService,
    private readonly databaseService: DatabaseService,
  ) {
    this.apikey = this.configService.get<string>('DIGIFLAZZ_API_KEY')
    this.username = this.configService.get<string>('DIGIFLAZZ_USERNAME')
    this.callbackSecret = this.configService.get<string>('DIGIFLAZZ_CALLBACK_SECRET')

    const environment = this.configService.get<string>('NODE_ENV')
    this.testing = environment === 'development' || environment === 'test'

    this.apiClient = axios.create({
      baseURL: 'https://api.digiflazz.com/v1',
    })
  }

  async topup(data: DigiflazzTopupData): Promise<DigiflazzTopupResponse> {
    try {
      const sign = this.generateSignature(data.order_id)

      const response = await this.apiClient.post<DigiflazzApiTopupResponse>('/transaction', {
        username: this.username,
        buyer_sku_code: data.provider_code,
        customer_no: data.customer_input,
        ref_id: data.order_id,
        max_price: data.max_price,
        testing: this.testing,
        cb_url: data.callback_url,
        allow_dot: data.allow_dot,
        sign: sign,
      })

      switch (response.data.data.rc) {
        case '00':
          return {
            provider_code: data.provider_code,
            customer_input: data.customer_input,
            order_id: data.order_id,
            max_price: data.max_price,
            callback_url: data.callback_url,
            allow_dot: data.allow_dot,
            status: OrderStatus.COMPLETED,
            buyer_last_saldo: response.data.data.buyer_last_saldo,
            provider_price: response.data.data.price,
            wa: response.data.data.wa,
            tele: response.data.data.tele,
            sn: response.data.data.sn || null,
            raw: response.data,
          }
        case '01':
          throw new GatewayTimeoutException(`DF: ${response.data.data.message}`)
        case '02':
          return {
            provider_code: data.provider_code,
            customer_input: data.customer_input,
            order_id: data.order_id,
            max_price: data.max_price,
            callback_url: data.callback_url,
            allow_dot: data.allow_dot,
            status: OrderStatus.FAILED,
            buyer_last_saldo: response.data.data.buyer_last_saldo,
            provider_price: response.data.data.price,
            wa: response.data.data.wa,
            tele: response.data.data.tele,
            sn: response.data.data.sn || null,
            raw: response.data,
          }
        case '03':
          return {
            provider_code: data.provider_code,
            customer_input: data.customer_input,
            order_id: data.order_id,
            max_price: data.max_price,
            callback_url: data.callback_url,
            allow_dot: data.allow_dot,
            status: OrderStatus.PENDING,
            buyer_last_saldo: response.data.data.buyer_last_saldo,
            provider_price: response.data.data.price,
            wa: response.data.data.wa,
            tele: response.data.data.tele,
            sn: response.data.data.sn || null,
            raw: response.data,
          }
        case '99':
          return {
            provider_code: data.provider_code,
            customer_input: data.customer_input,
            order_id: data.order_id,
            max_price: data.max_price,
            callback_url: data.callback_url,
            allow_dot: data.allow_dot,
            status: OrderStatus.PENDING,
            buyer_last_saldo: response.data.data.buyer_last_saldo,
            provider_price: response.data.data.price,
            wa: response.data.data.wa,
            tele: response.data.data.tele,
            sn: response.data.data.sn || null,
            raw: response.data,
          }
        default:
          return {
            provider_code: data.provider_code,
            customer_input: data.customer_input,
            order_id: data.order_id,
            max_price: data.max_price,
            callback_url: data.callback_url,
            allow_dot: data.allow_dot,
            status: OrderStatus.FAILED,
            buyer_last_saldo: response.data.data.buyer_last_saldo,
            provider_price: response.data.data.price,
            wa: response.data.data.wa,
            tele: response.data.data.tele,
            sn: response.data.data.sn || null,
            raw: response.data,
          }
      }
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new BadRequestException(`DF: ${error.response?.data.message}`)
      }

      throw new BadRequestException(`DF: ${error.message}`)
    }
  }

  async cekTagihan(data: DigiflazzCekTagihanData): Promise<DigiflazzCekTagihanResponse> {
    try {
      const sign = this.generateSignature(data.inquiry_id)

      const response = await this.apiClient.post('/transaction', {
        commands: 'inq-pasca',
        username: this.username,
        buyer_sku_code: data.provider_code,
        customer_no: data.customer_input,
        ref_id: data.inquiry_id,
        sign: sign,
      })

      switch (response.data.data.rc) {
        case '00':
          return {
            provider_code: data.provider_code,
            customer_input: data.customer_input,
            status: OrderStatus.COMPLETED,
            buyer_last_saldo: response.data.data.buyer_last_saldo,
            admin: response.data.data.admin,
            customer_name: response.data.data.customer_name,
            message: response.data.data.message,
            periode: response.data.data.periode,
            price: response.data.data.price,
            selling_price: response.data.data.selling_price,
            inquiry_id: response.data.data.inquiry_id,
            desc: response.data.data.desc,
          }
        case '01':
          throw new GatewayTimeoutException(`DF: ${response.data?.data?.message}`)
        case '02':
          return {
            provider_code: data.provider_code,
            customer_input: data.customer_input,
            status: OrderStatus.FAILED,
            buyer_last_saldo: response.data.data.buyer_last_saldo,
            admin: response.data.data.admin,
            customer_name: response.data.data.customer_name,
            message: response.data.data.message,
            periode: response.data.data.periode,
            price: response.data.data.price,
            selling_price: response.data.data.selling_price,
            inquiry_id: response.data.data.inquiry_id,
            desc: response.data.data.desc,
          }
        case ['03', '99']:
          return {
            provider_code: data.provider_code,
            customer_input: data.customer_input,
            status: OrderStatus.PENDING,
            buyer_last_saldo: response.data.data.buyer_last_saldo,
            admin: response.data.data.admin,
            customer_name: response.data.data.customer_name,
            message: response.data.data.message,
            periode: response.data.data.periode,
            price: response.data.data.price,
            selling_price: response.data.data.selling_price,
            inquiry_id: response.data.data.inquiry_id,
            desc: response.data.data.desc,
          }
        default:
          return {
            provider_code: data.provider_code,
            customer_input: data.customer_input,
            status: OrderStatus.FAILED,
            buyer_last_saldo: response.data.data.buyer_last_saldo,
            admin: response.data.data.admin,
            customer_name: response.data.data.customer_name,
            message: response.data.data.message,
            periode: response.data.data.periode,
            price: response.data.data.price,
            selling_price: response.data.data.selling_price,
            inquiry_id: response.data.data.inquiry_id,
            desc: response.data.data.desc,
          }
      }
    } catch (error) {
      if (axios.isAxiosError(error)) {
        // console.log('Digiflazz Cek Tagihan Error Response:', error.response?.data)
        throw new BadRequestException(
          `DF: ${error.response?.data?.message || error.response?.data?.data?.message}`,
        )
      }

      throw new BadRequestException(`DF: ${error.message}`)
    }
  }

  async bayarTagihan(data: DigiflazzBayarTagihanData): Promise<DigiflazzBayarTagihanResponse> {
    try {
      const sign = this.generateSignature(data.inquiry_id)

      const response = await this.apiClient.post('/transaction', {
        commands: 'pay-pasca',
        username: this.username,
        buyer_sku_code: data.provider_code,
        customer_no: data.customer_input,
        ref_id: data.inquiry_id,
        sign: sign,
        testing: this.testing,
      })

      switch (response.data.data.rc) {
        case '00':
          return {
            provider_code: data.provider_code,
            customer_input: data.customer_input,
            order_id: data.order_id,
            max_price: 0,
            callback_url: null,
            allow_dot: false,
            status: OrderStatus.COMPLETED,
            buyer_last_saldo: response.data.data.buyer_last_saldo,
            provider_price: response.data.data.price,
            wa: response.data.data.wa,
            tele: response.data.data.tele,
            sn: response.data.data.sn || null,

            admin: response.data.data.admin,
            customer_name: response.data.data.customer_name,
            message: response.data.data.message,
            inquiry_id: data.inquiry_id,
            periode: response.data.data.periode,
            price: response.data.data.price,
            selling_price: response.data.data.selling_price,
            desc: response.data.data.desc,
            raw: response.data,
          }
        case '01':
          throw new GatewayTimeoutException(`DF: ${response.data.data.message}`)
        case '02':
          return {
            provider_code: data.provider_code,
            customer_input: data.customer_input,
            order_id: data.order_id,
            max_price: 0,
            callback_url: null,
            allow_dot: false,
            status: OrderStatus.FAILED,
            buyer_last_saldo: response.data.data.buyer_last_saldo,
            provider_price: response.data.data.price,
            wa: response.data.data.wa,
            tele: response.data.data.tele,
            sn: response.data.data.sn || null,
            admin: response.data.data.admin,
            customer_name: response.data.data.customer_name,
            message: response.data.data.message,
            inquiry_id: data.inquiry_id,
            periode: response.data.data.periode,
            price: response.data.data.price,
            selling_price: response.data.data.selling_price,
            desc: response.data.data.desc,
            raw: response.data,
          }
        case '03':
          return {
            provider_code: data.provider_code,
            customer_input: data.customer_input,
            order_id: data.order_id,
            max_price: 0,
            callback_url: null,
            allow_dot: false,
            status: OrderStatus.PENDING,
            buyer_last_saldo: response.data.data.buyer_last_saldo,
            provider_price: response.data.data.price,
            wa: response.data.data.wa,
            tele: response.data.data.tele,
            sn: response.data.data.sn || null,
            admin: response.data.data.admin,
            customer_name: response.data.data.customer_name,
            message: response.data.data.message,
            inquiry_id: data.inquiry_id,
            periode: response.data.data.periode,
            price: response.data.data.price,
            selling_price: response.data.data.selling_price,
            desc: response.data.data.desc,
            raw: response.data,
          }
        case '99':
          return {
            provider_code: data.provider_code,
            customer_input: data.customer_input,
            order_id: data.order_id,
            max_price: 0,
            callback_url: null,
            allow_dot: false,
            status: OrderStatus.PENDING,
            buyer_last_saldo: response.data.data.buyer_last_saldo,
            provider_price: response.data.data.price,
            wa: response.data.data.wa,
            tele: response.data.data.tele,
            sn: response.data.data.sn || null,
            admin: response.data.data.admin,
            customer_name: response.data.data.customer_name,
            message: response.data.data.message,
            inquiry_id: data.inquiry_id,
            periode: response.data.data.periode,
            price: response.data.data.price,
            selling_price: response.data.data.selling_price,
            desc: response.data.data.desc,
            raw: response.data,
          }
        default:
          return {
            provider_code: data.provider_code,
            customer_input: data.customer_input,
            order_id: data.order_id,
            max_price: 0,
            callback_url: null,
            allow_dot: false,
            status: OrderStatus.FAILED,
            buyer_last_saldo: response.data.data.buyer_last_saldo,
            provider_price: response.data.data.price,
            wa: response.data.data.wa,
            tele: response.data.data.tele,
            sn: response.data.data.sn || null,
            admin: response.data.data.admin,
            customer_name: response.data.data.customer_name,
            message: response.data.data.message,
            inquiry_id: data.inquiry_id,
            periode: response.data.data.periode,
            price: response.data.data.price,
            selling_price: response.data.data.selling_price,
            desc: response.data.data.desc,
            raw: response.data,
          }
      }
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new BadRequestException(`DF: ${error.response?.data.message}`)
      }

      throw new BadRequestException(`DF: ${error.message}`)
    }
  }

  private generateSignature(value: string) {
    return crypto
      .createHash('md5')
      .update(this.username + this.apikey + value)
      .digest('hex')
  }

  public verifyCallbackSignature(
    payload: DigiflazzPrepaidCallbackData | DigiflazzPostpaidCallbackData,
    signFromPost: string,
  ) {
    const sign = crypto
      .createHmac('sha1', this.callbackSecret)
      .update(JSON.stringify(payload))
      .digest('hex')

    // console.log('Generated Sign:', sign, signFromPost)

    return {
      isValid: `sha1=${sign}` === signFromPost,
      sign: sign,
    }
  }

  async getPriceList(cmd: 'prepaid' | 'pasca'): Promise<DigiflazzPriceListResponse> {
    try {
      const sign = this.generateSignature('depo')

      const response = await this.apiClient.post<DigiflazzPriceListResponse>('/price-list', {
        cmd,
        username: this.username,
        sign,
      })

      return response.data
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new BadRequestException(
          `DF PriceList: ${error.response?.data?.message || error.message}`,
        )
      }
      throw new BadRequestException(`DF PriceList: ${(error as Error).message}`)
    }
  }

  async createDeposit(
    amount: number,
    bank: string,
    owner_name: string,
  ): Promise<DigiflazzDepositResponse> {
    try {
      const sign = this.generateSignature('deposit')

      const response = await this.apiClient.post<DigiflazzDepositResponse>('/deposit', {
        username: this.username,
        amount,
        bank,
        owner_name,
        sign,
      })

      return response.data
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new BadRequestException(
          `DF Deposit: ${error.response?.data?.data?.message || error.message}`,
        )
      }
      throw new BadRequestException(`DF Deposit: ${(error as Error).message}`)
    }
  }

  async syncAllProducts(
    prepaidResp: DigiflazzPriceListResponse,
    pascaResp: DigiflazzPriceListResponse,
  ) {
    const products = await this.databaseService.db
      .select({
        id: tb.products.id,
        provider_code: tb.products.provider_code,
      })
      .from(tb.products)
      .where(eq(tb.products.provider_name, ProductProvider.DIGIFLAZZ))

    const digiMap = new Map<string, number>()
    for (const item of prepaidResp.data) {
      digiMap.set(item.buyer_sku_code, item.price)
    }
    for (const item of pascaResp.data) {
      digiMap.set(item.buyer_sku_code, item.admin || item.price)
    }

    let updatedCount = 0
    for (const prod of products) {
      if (digiMap.has(prod.provider_code)) {
        await this.databaseService.db
          .update(tb.products)
          .set({ provider_price: digiMap.get(prod.provider_code) })
          .where(eq(tb.products.id, prod.id))
        updatedCount++
      }
    }

    return updatedCount
  }
}
