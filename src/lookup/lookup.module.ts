import { Module } from '@nestjs/common';
import { LookupService } from './lookup.service';
import { LookupTypeController } from './lookupType.controller';
import { LookupController } from './lookup.controller';



@Module({
  imports: [],
  controllers: [LookupTypeController, LookupController,],
  providers: [LookupService],
  exports: [LookupService],
})
export class LookupModule {}
