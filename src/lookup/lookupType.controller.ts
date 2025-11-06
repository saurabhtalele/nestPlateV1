import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { LookupService } from './lookup.service';

import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { AtGuard } from 'src/common/guards';
import { GlobleRolesGuard } from 'src/common/guards/globle.role.guard';
import { GlobleRole } from 'src/common/constants/GlobleRole.constants';
import { GlobleRoles } from 'src/common/decorators/globle-role.decorator';

@ApiTags('lookupType')
@Controller('lookupType')
export class LookupTypeController {
  constructor(private readonly lookupService: LookupService) {}

  @ApiOperation({
    description: 'searchstrings as  example ["RELATIONSHIP"]',
  })
  @ApiBearerAuth()
  @ApiQuery({
    name: 'viewOn',
    required: false,
    enum: ['Client', 'Case'],
    isArray: true,
  })
  @UseGuards(AtGuard)
  @Get(':searchstrings')
  async findAllQC(@Param('searchstrings') searchstrings: string) {
    let searchKeys = searchstrings ? JSON.parse(searchstrings) : [];

    let lookuptypes = await this.lookupService.searchByParams(searchKeys);

    return lookuptypes;
  }

  @ApiOperation({
    description: 'searchstrings as  example ["RELATIONSHIP"]',
  })
  @ApiBearerAuth()
  @GlobleRoles(GlobleRole.GlobleAdmin, GlobleRole.ClientAdmin)
  @UseGuards(GlobleRolesGuard)
  @Get('globle/:searchstrings')
  async findAllGlobleQC(@Param('searchstrings') searchstrings: string) {
    let searchKeys = searchstrings ? JSON.parse(searchstrings) : [];

    let lookuptypes =
      await this.lookupService.globaleSearchByParams(searchKeys);
    // lookuptypes = lookuptypes?.map(result=> {
    //   return {[result.name]: result.Lookup}
    // });
    return lookuptypes;
  }
}
