import { IsNotEmpty, IsNumber, IsString } from 'class-validator'

export class DigiflazzDepositDto {
  @IsNumber()
  @IsNotEmpty()
  amount: number

  @IsString()
  @IsNotEmpty()
  bank: string

  @IsString()
  @IsNotEmpty()
  owner_name: string
}
