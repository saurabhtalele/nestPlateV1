import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  UseGuards,
  Query,
} from '@nestjs/common';
import { LookupService } from './lookup.service';
import { CreateLookupTypeDto } from './dto/create-lookuptype.dto';

import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { AtGuard, RolesGuard } from 'src/common/guards';
import { Roles } from 'src/common/decorators';
import { Role } from 'src/common/constants/Role.constants';
import { UpdateLookupDto, UpdateSubLookupDto } from './dto/update-lookup-dto';
import { CreateSubLookupDto } from './dto/create-sublookup.dto';
import { CreateLookupDto } from './dto/create-lookup-dto';
import { GlobleRolesGuard } from 'src/common/guards/globle.role.guard';
import { GlobleRole } from 'src/common/constants/GlobleRole.constants';
import { GlobleRoles } from 'src/common/decorators/globle-role.decorator copy';

@ApiTags('lookupType')
@Controller('lookupType')
export class LookupTypeController {
  constructor(private readonly lookupService: LookupService) {}

  @ApiBearerAuth()
  @ApiOperation({ summary: 'find all lookups superAdmin' })
  @Roles(Role.SuperAdmin)
  @UseGuards(RolesGuard)
  @Post()
  async create(@Body() createLookupTypeDto: CreateLookupTypeDto) {
    return this.lookupService.create(createLookupTypeDto);
  }

  @ApiBearerAuth()
  @UseGuards(AtGuard)
  @Get()
  async findAll() {
    return await this.lookupService.findAll();
  }

  @ApiOperation({
    summary: 'all subLookups',
  })
  @ApiBearerAuth()
  @UseGuards(AtGuard)
  @Get('/lookupSubLookups')
  async findAllSubLookups() {
    return this.lookupService.findAllSubLookups();
  }

  @ApiOperation({ summary: 'create douments sublookup' })
  @ApiBearerAuth()
  @Roles(Role.SuperAdmin)
  @UseGuards(RolesGuard)
  @Post(':id/lookup/subLookup')
  async createLookup(
    @Param('id') id: string,
    @Body() createLookupDto: CreateLookupDto,
  ) {
    return await this.lookupService.createLookupWithItsSubType(
      +id,
      createLookupDto,
    );
  }

  @ApiOperation({ summary: 'create or update sublookup' })
  @ApiBearerAuth()
  @Roles(Role.SuperAdmin)
  @UseGuards(RolesGuard)
  @Post('/subLookup')
  async createSubLookup(@Body() createSubLookupDto: CreateSubLookupDto) {
    return this.lookupService.createSubLookup(createSubLookupDto);
  }

  @ApiOperation({ summary: 'update sublookup' })
  @ApiBearerAuth()
  @Roles(Role.SuperAdmin)
  @UseGuards(RolesGuard)
  @Patch('/subLookup/:subLookupId')
  async updateSubLookup(
    @Param('subLookupId') subLookupId: string,
    @Body() updateSubLookupDto: UpdateSubLookupDto,
  ) {
    return this.lookupService.updateSubLookup(+subLookupId, updateSubLookupDto);
  }

  // @Public()

  @ApiOperation({ summary: 'update lookups sublookup douments' })
  @ApiBearerAuth()
  @Roles(Role.SuperAdmin)
  @UseGuards(RolesGuard)
  @Patch(':id/lookup/subLookup')
  async updateLookupAndSubLookup(
    @Param('id') id: string,
    @Body() updateLookupDto: UpdateLookupDto,
  ) {
    return this.lookupService.updateLookupWithSubs(+id, updateLookupDto);
  }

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
  async findAllQC(
    @Param('searchstrings') searchstrings: string,
    @Query('viewOn') viewOn?: string | string[],
  ) {
    let searchKeys = searchstrings ? JSON.parse(searchstrings) : [];
    let lookupFilter: LookupFilter = {};

    if (viewOn) {
      lookupFilter.viewOn = Array.isArray(viewOn) ? viewOn : [viewOn];
    }
    let lookuptypes = await this.lookupService.searchByParams(
      searchKeys,
      lookupFilter,
    );
    // lookuptypes = lookuptypes?.map(result=> {
    //   return {[result.name]: result.Lookup}
    // });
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

  @ApiOperation({
    summary: 'searchstrings as  example ["RELATIONSHIP"]',
  })
  @ApiBearerAuth()
  @UseGuards(AtGuard)
  @Get('/lookup/:searchstrings/lookupSubLookups')
  async findLookupsAndItsSublookups(
    @Param('searchstrings') searchstrings: string,
  ) {
    let searchKeysLookupType = searchstrings ? JSON.parse(searchstrings) : [];
    let lookups =
      await this.lookupService.findLookupsSublookupsBysearchByParams(
        searchKeysLookupType,
      );
    return lookups;
  }

  @ApiOperation({ summary: 'Get all lookups by lookupTypeId' })
  @ApiBearerAuth()
  @UseGuards(AtGuard)
  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.lookupService.findOne(+id);
  }

  @ApiOperation({ summary: 'create or update only lookup capaign' })
  @ApiBearerAuth()
  @Roles(Role.SuperAdmin)
  @UseGuards(RolesGuard)
  @Patch(':id/lookup/:lookupId')
  async upsertLookups(
    @Param('id') id: string,
    @Param('lookupId') lookupId: string,
    @Body() createLookupDto: CreateLookupDto,
  ) {
    return await this.lookupService.upsertLookup(
      +id,
      +lookupId,
      createLookupDto,
    );
  }
}
