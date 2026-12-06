import { Module } from '@nestjs/common';
import { SyncService } from './application/sync.service.js';
import { SyncController } from './presentation/sync.controller.js';

@Module({
  controllers: [SyncController],
  providers: [SyncService],
})
export class SyncModule {}
