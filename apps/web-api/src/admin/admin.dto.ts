import { IsIn, IsNotEmpty, IsNumber, IsString, Min } from 'class-validator'

export class DigiflazzDepositDto {
  @IsNotEmpty()
  @IsNumber()
  @Min(10000)
  amount: number

  @IsNotEmpty()
  @IsString()
  @IsIn(['BCA', 'MANDIRI', 'BRI'])
  bank: string

  @IsNotEmpty()
  @IsString()
  owner_name: string
}

export class TopupUserDto {
  @IsNotEmpty()
  @IsNumber()
  @Min(10000)
  amount: number
}
