import { Module } from '@nestjs/common'
import { DigiflazzModule } from 'src/integrations/h2h/digiflazz/digiflazz.module'
import { DatabaseModule } from '../database/database.module'
import { AdminController } from './admin.controller'
import { AdminService } from './admin.service'

@Module({
  imports: [DatabaseModule, DigiflazzModule],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}
