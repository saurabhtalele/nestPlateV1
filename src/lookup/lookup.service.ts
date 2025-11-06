import { Injectable } from '@nestjs/common';

import { Prisma } from '@prisma/client';
import { PrismaBaseService } from 'src/prisma/PrismaBaseService';
import { GloblePrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class LookupService {
  constructor(
    private prisma: PrismaBaseService,

    private globlePrismaService: GloblePrismaService,
  ) {}

  async searchByParams(searchKeys: string[]) {
    return await this.prisma.lookupType.findMany({
      where: {
        OR: searchKeys?.map((searchString) => ({
          name: {
            equals: searchString,
            mode: 'insensitive',
          },
        })),
      },
      include: {
        Lookup: {
          where: {
            isActive: true,
          },
          orderBy: {
            id: 'asc',
          },
        },
      },
    });
  }

  ///
  async globaleSearchByParams(searchKeys: string[]) {
    return await this.globlePrismaService.lookupType.findMany({
      where: {
        OR: searchKeys?.map((searchString) => ({
          name: {
            equals: searchString,
            mode: 'insensitive',
          },
        })),
      },
      include: {
        lookups: {
          orderBy: {
            id: 'asc',
          },
        },
      },
    });
  }
  async findOne(lookupTypeName: string, lookupValue: string) {
    try {
      const lookup = await this.prisma.lookup.findFirst({
        where: {
          value: lookupValue,
          LookupType: {
            name: lookupTypeName,
          },
        },
      });
      return lookup;
    } catch (error) {
      throw error;
    }
  }
}
