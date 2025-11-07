import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  HttpCode,
  HttpStatus,
  UseInterceptors,
} from '@nestjs/common';
import { TenantService } from './tenant.service';
import { CreateTenantDto } from './dto/create-tenant.dto';
import { UpdateTenantDto } from './dto/update-tenant.dto';

import { GlobleRole } from 'src/common/constants/GlobleRole.constants';
import { GlobleRolesGuard } from 'src/common/guards/globle.role.guard';
import {
  ApiBearerAuth,
  ApiExcludeController,
  ApiExcludeEndpoint,
  ApiTags,
} from '@nestjs/swagger';
import { GetCurrentUser, Public } from 'src/common/decorators';
import * as auth from 'src/common/auth';
import { ActivateTenantDto } from './dto/activate-tenant.dto';
import { TenantInterceptor } from './interceptors/tenant.interceptor';
import { MigrationTenantDto } from './dto/migartion-tenant.dto';
import { AuthGuard } from '@nestjs/passport';
import { GlobleRoles } from 'src/common/decorators/globle-role.decorator';

@ApiTags('tenant')
@Controller('tenant')
export class TenantController {
  constructor(private readonly tenantService: TenantService) {}

  @Post()
  create(@Body() createTenantDto: CreateTenantDto) {
    return this.tenantService.create(createTenantDto);
  }

  @ApiBearerAuth()
  @GlobleRoles(GlobleRole.GlobleAdmin)
  @UseGuards(GlobleRolesGuard)
  @Get('alltenants')
  findAll() {
    return this.tenantService.findAll();
  }

  @ApiBearerAuth()
  @GlobleRoles(GlobleRole.ClientAdmin)
  @UseGuards(GlobleRolesGuard)
  @Get('brandingMetaData')
  getBrandingData() {
    return this.tenantService.getBrandingData();
  }

  @ApiBearerAuth()
  @GlobleRoles(GlobleRole.ClientAdmin)
  @UseGuards(GlobleRolesGuard)
  @Get('tenantSpecificData')
  getTenantData(@GetCurrentUser() user: auth.JwtPayload) {
    return this.tenantService.getTenantData(user);
  }

  @ApiBearerAuth()
  @GlobleRoles(GlobleRole.ClientAdmin)
  @UseGuards(GlobleRolesGuard)
  @Patch('fillTenantsInfo')
  update(
    @GetCurrentUser() user: auth.JwtPayload,
    @Body() updateTenantDto: UpdateTenantDto,
  ) {
    return this.tenantService.update(user, updateTenantDto);
  }

  @ApiBearerAuth()
  @GlobleRoles(GlobleRole.GlobleAdmin)
  @UseGuards(GlobleRolesGuard)
  @Patch('Activate')
  @HttpCode(HttpStatus.OK)
  approveMe(@Body() activateTenantDto: ActivateTenantDto) {
    return this.tenantService.appoveMe(activateTenantDto);
  }

  @ApiExcludeEndpoint()
  //@Public()
  @UseInterceptors(TenantInterceptor)
  @Post('tenantMigrationProgress')
  @HttpCode(HttpStatus.OK)
  activateTenant(@Body() migrationTenantDto: MigrationTenantDto) {
    return this.tenantService.activateTenant(migrationTenantDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.tenantService.remove(+id);
  }
}
