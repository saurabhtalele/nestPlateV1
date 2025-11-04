import { Controller, UseGuards, Get, Param } from '@nestjs/common';

import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { LookupService } from './lookup.service';
import { AtGuard, RolesGuard } from 'src/common/guards';
import { Role } from 'src/common/constants/Role.constants';
import { Roles } from 'src/common/decorators';

@ApiTags('lookup')
@Controller('lookup')
export class LookupController {
  constructor(private readonly lookupService: LookupService) {}

  @ApiBearerAuth()
  @UseGuards(AtGuard)
  @Get('/getalllokuptypeipad')
  async findAllLookuptypeAndLookupsForIpad() {
    return this.lookupService.findAllLookuptypeAndLookupsForIpad();
  }

  @ApiOperation({ summary: 'get sublookups' })
  @ApiBearerAuth()
  @Roles(Role.SuperAdmin, Role.Consultant, Role.OfficeAdmin)
  @UseGuards(RolesGuard)
  @Get(':id/subLookup')
  async getByLookupIdAndItsSublookup(@Param('id') id: string) {
    return await this.lookupService.getByLookupIdAndItsSublookup(+id);
  }
}
