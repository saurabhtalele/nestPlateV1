import { Module } from '@nestjs/common';
import { LookupService } from './lookup.service';
import { LookupTypeController } from './lookupType.controller';

@Module({
  imports: [],
  controllers: [LookupTypeController],
  providers: [LookupService],
  exports: [LookupService],
})
export class LookupModule {}
