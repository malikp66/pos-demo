import { Module } from '@nestjs/common'
import { DatabaseModule } from '../database/database.module'
import { StorageModule } from '../storage/storage.module'
import { HomeController } from './home.controller'

@Module({
  imports: [DatabaseModule, StorageModule],
  controllers: [HomeController],
})
export class HomeModule {}
