import { Module } from '@nestjs/common'
import { DatabaseModule } from 'src/database/database.module'
import { DigiflazzController } from './digiflazz.controller'
import { DigiflazzService } from './digiflazz.service'

@Module({
  imports: [DatabaseModule],
  controllers: [DigiflazzController],

  providers: [DigiflazzService],
  exports: [DigiflazzService],
})
export class DigiflazzModule {}
