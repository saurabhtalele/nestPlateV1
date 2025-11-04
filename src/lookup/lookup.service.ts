import {
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
  Scope,
} from '@nestjs/common';

import { CreateLookupDto } from './dto/create-lookup-dto';
import { CreateLookupTypeDto } from './dto/create-lookuptype.dto';
import { LoggingService } from 'src/common/logger/logger.service';
import { UpdateLookupDto, UpdateSubLookupDto } from './dto/update-lookup-dto';
import { CreateSubLookupDto } from './dto/create-sublookup.dto';
import { _ } from 'lodash';
import { SourceType } from 'src/common/constants/sourceType.constants';
import { Role } from 'src/common/constants/Role.constants';
import { Prisma } from '@prisma/client';
import { PrismaBaseService } from 'src/prisma/PrismaBaseService';
import { GloblePrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class LookupService {
  constructor(
    private prisma: PrismaBaseService,
    private readonly logger: LoggingService,
    private globlePrismaService: GloblePrismaService,
  ) {}
  async create(createLookupTypeDto: CreateLookupTypeDto) {
    try {
      const lookuptypeId = await this.prisma.lookuptype.create({
        data: {
          name: createLookupTypeDto.name,
          Lookup: {
            create: createLookupTypeDto.Lookup,
          },
        },
      });

      return lookuptypeId;
    } catch (error) {
      throw error;
    }
  }

  async findAll() {
    return await this.prisma.lookuptype.findMany({
      include: {
        Lookup: true,
      },
    });
  }

  /*
  depricated
  */
  // async searchByParams(searchKeys) {
  //   return await this.prisma.lookuptype.findMany({
  //     where: {
  //       OR: searchKeys?.map((searchString) => ({
  //         name: {
  //           equals: searchString,
  //           mode: 'insensitive',
  //         },
  //       })),
  //     },
  //     include: {
  //       Lookup: {
  //         where: {
  //           isActive: true,
  //         },
  //         orderBy: {
  //           id: 'asc',
  //         },
  //         include: {
  //           LookupSubLookup: {
  //             where: {
  //               isActive: true,
  //               SubLookup: {
  //                 isActive: true,
  //               },
  //             },
  //             include: {
  //               SubLookup: true,
  //             },
  //           },
  //           CommissionPermissionsOnSource: {
  //             where: {
  //               isActive: true,
  //             },
  //           },
  //         },
  //       },
  //     },
  //   });
  // }
  /////////////////////////////////////////////////////////////////////////
  async searchByParams(searchKeys: string[], lookupFilter?: LookupFilter) {
    const lookupViewConditions: Prisma.LookupViewWhereInput = {};

    if (lookupFilter?.viewOn) {
      if (Array.isArray(lookupFilter.viewOn)) {
        lookupViewConditions.viewOn = { in: lookupFilter.viewOn };
      } else {
        lookupViewConditions.viewOn = lookupFilter.viewOn;
      }
    }

    return await this.prisma.lookuptype.findMany({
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
            ...(Object.keys(lookupViewConditions).length > 0 && {
              LookupView: {
                some: lookupViewConditions,
              },
            }),
          },
          orderBy: {
            id: 'asc',
          },
          include: {
            LookupView: true,
            LookupSubLookup: {
              where: {
                isActive: true,
                SubLookup: {
                  isActive: true,
                },
              },
              include: {
                SubLookup: true,
              },
            },
            CommissionPermissionsOnSource: {
              where: {
                isActive: true,
              },
            },
          },
        },
      },
    });
  }

  async findLookupsSublookupsBysearchByParams(searchKeysLookupType: string[]) {
    try {
      const lookupsWithSubLookups = await this.prisma.lookup.findMany({
        where: {
          Lookuptype: {
            OR: searchKeysLookupType?.map((searchString) => ({
              name: {
                equals: searchString,
                mode: 'insensitive',
              },
            })),
          },
        },
        include: {
          LookupSubLookup: {
            where: {
              isActive: true,
              SubLookup: {
                isActive: true,
              },
            },
            include: {
              SubLookup: true,
            },
          },
        },
      });
      return lookupsWithSubLookups;
    } catch (error) {
      throw error;
    }
  }

  async findAllLookuptypeAndLookupsForIpad() {
    try {
      const ipadLookupResponse = await this.prisma.lookuptype.findMany({
        include: {
          Lookup: {
            where: {
              isActive: true,
            },
          },
        },
      });
      const convertedJsonRsponseForIpad = ipadLookupResponse.map((item) => {
        const lookup = item['Lookup'];
        // delete item["Lookup"];
        item[item.value] = lookup;
        return item;
      });

      // added instructiontype

      const findInstructionType = await this.prisma.instructionType.findMany();
      const addInstructionTypeToIpadResponse = convertedJsonRsponseForIpad.map(
        (item) => ({
          ...item,
          probateBoolean: findInstructionType,
        }),
      );

      return addInstructionTypeToIpadResponse;
    } catch (error) {
      throw error;
    }
  }

  async findOne(id: number) {
    return await this.prisma.lookuptype.findUnique({
      where: { id: id },
      include: { Lookup: true },
    });
  }

  async findOneLookupById(id: number) {
    try {
      return await this.prisma.lookup.findUnique({
        where: { id: id },
        include: {
          LookupView: true,
        },
      });
    } catch (error) {
      throw error;
    }
  }

  ///IpadValues sourcetype
  findByLookupValueInLookup = async (value: string) => {
    try {
      const findFirst = await this.prisma.lookup.findFirst({
        where: {
          value: {
            equals: value,
            mode: 'insensitive',
          },
        },
      });
      return findFirst;
    } catch (error) {
      throw error;
    }
  };

  findOneByLookupTypeAndLookupNameAndGetLookupObj = async (
    lookupTypeName: string,
    lookupName: string,
  ) => {
    try {
      const lookupInfo = await this.prisma.lookup.findFirst({
        where: {
          name: {
            equals: lookupName,
            mode: 'insensitive',
          },
          Lookuptype: {
            name: {
              equals: lookupTypeName,
              mode: 'insensitive',
            },
          },
        },
      });
      return lookupInfo;
    } catch (error) {
      throw error;
    }
  };

  async upsertLookup(
    lookupTypeId: number,
    lookupId: number,
    createLookupDto: CreateLookupDto,
  ) {
    try {
      if (!lookupTypeId || lookupTypeId === 0) {
        throw new HttpException(
          'Please provide lookupTypeProvide',
          HttpStatus.NOT_FOUND,
        );
      }

      const lookupType = await this.findOne(lookupTypeId);
      if (!lookupType) {
        throw new HttpException('lookupType not found', HttpStatus.NOT_FOUND);
      }

      const roleLookupInfo =
        await this.findOneByLookupTypeAndLookupNameAndGetLookupObj(
          'Role',
          Role.Introducer,
        );
      if (!roleLookupInfo) {
        throw new HttpException(
          'lookupNot found not found',
          HttpStatus.NOT_FOUND,
        );
      }

      if (lookupType?.name === SourceType?.lookupTypeName) {
        if (createLookupDto?.isActive === false) {
          if (!lookupId || lookupId === 0) {
            throw new HttpException(
              'lookupNot found not found',
              HttpStatus.NOT_FOUND,
            );
          }

          return this.deactivateLookup(lookupId);
        }
        if (!createLookupDto?.name) {
          throw new HttpException(
            'please provide name of lookup',
            HttpStatus.NOT_FOUND,
          );
        }

        const lowerCaseLookupName = createLookupDto?.name
          ?.replace(/\s+/g, '')
          ?.toLowerCase();

        const allCapaign = await this.prisma.lookup.findFirst({
          where: {
            lookuptypeid: lookupTypeId,
            name: {
              equals: createLookupDto?.name,
              mode: 'insensitive',
            },
          },
        });

        const upsertLookupId = lookupId && lookupId !== 0 ? lookupId : 0;

        ///Check only first time creation
        if (upsertLookupId === 0) {
          if (
            allCapaign?.name?.replace(/\s+/g, '')?.toLowerCase() ===
            lowerCaseLookupName
          ) {
            throw new HttpException(
              'same campaign found',
              HttpStatus.NOT_FOUND,
            );
          }
        }
        ///
        const [lookupUpsert] = await this.prisma.$transaction(
          async (prisma) => {
            const lookupUpsert = await prisma.lookup.upsert({
              where: {
                id: upsertLookupId,
              },
              create: {
                name: createLookupDto?.name,
                lookuptypeid: lookupTypeId,
                label: createLookupDto?.name,
                lookupObj: createLookupDto?.lookupObj ?? undefined,
                value: createLookupDto?.name?.toLowerCase() + '_standardFees',
              },
              update: {
                lookupObj: createLookupDto?.lookupObj ?? undefined,
              },
            });

            ///Commission Only at firstTime
            if (
              createLookupDto?.isCommissionApplicable
                ?.isPermitToAutoApplyCommissions === true &&
              upsertLookupId === 0
            ) {
              await prisma.commissionPermissions.create({
                data: {
                  role: Role.Introducer,
                  roleLookupId: roleLookupInfo?.id,
                  sourceType: lookupUpsert?.name,
                  sourceTypeLookupId: lookupUpsert?.id,
                },
              });
            }

            if (upsertLookupId === 0) {
              const [allPlans, allProducts] = await Promise.all([
                prisma.plan.findMany({ where: { isActive: true } }),
                prisma.product.findMany({ where: { isActive: true } }),
              ]);

              if (allPlans && allPlans?.length > 1) {
                await Promise.all(
                  allPlans.map((plan) =>
                    this.createPlanEntries(
                      prisma,
                      plan,
                      lookupUpsert,
                      createLookupDto,
                    ),
                  ),
                );
              }

              if (allProducts && allProducts?.length > 1) {
                await Promise.all(
                  allProducts.map((product) =>
                    this.createProductEntries(
                      prisma,
                      product,
                      lookupUpsert,
                      createLookupDto,
                    ),
                  ),
                );
              }
            }

            return [lookupUpsert];
          },
        );
        return lookupUpsert;
      }

      if (!createLookupDto?.name) {
        throw new HttpException(
          'please provide name of lookup',
          HttpStatus.NOT_FOUND,
        );
      }

      const [lookupUpsert] = await this.prisma.$transaction(async (prisma) => {
        const upsertLookupId = lookupId && lookupId !== 0 ? lookupId : 0;
        const lookupUpsert = await prisma.lookup.upsert({
          where: {
            id: upsertLookupId,
          },
          create: {
            name: createLookupDto?.name,
            lookuptypeid: lookupTypeId,
          },
          update: {
            name: createLookupDto.name,
          },
        });

        return [lookupUpsert];
      });
      return lookupUpsert;
    } catch (error) {
      throw error;
    }
  }

  async findAllSubLookups() {
    try {
      const allSubLookups = await this.prisma.subLookup.findMany({
        where: { isActive: true },
      });
      return allSubLookups;
    } catch (error) {
      throw error;
    }
  }

  async createLookupWithItsSubType(
    lookupTypeId: number,
    createLookupDto: CreateLookupDto,
  ) {
    try {
      if (!lookupTypeId || lookupTypeId === 0) {
        throw new HttpException(
          'Please provide lookupTypeId',
          HttpStatus.NOT_FOUND,
        );
      }
      const idsOfSubLookups = createLookupDto?.subLookups.map((data) => ({
        subLookupId: data?.id,
        isActive: true,
      }));

      const createLookups = await this.prisma.lookup.create({
        data: {
          name: createLookupDto?.name,
          lookuptypeid: lookupTypeId,
          LookupSubLookup: {
            create: idsOfSubLookups,
          },
          LookupView: {
            create: createLookupDto?.lookupViews,
          },
        },
      });
      return createLookups;
    } catch (error) {
      throw error;
    }
  }

  async updateLookupWithSubs(
    lookupTypeId: number,
    updateLookupDto: UpdateLookupDto,
  ) {
    try {
      if (updateLookupDto?.isActive === false && updateLookupDto?.id) {
        const disAbledLookups = await this.prisma.lookup.update({
          where: {
            id: updateLookupDto?.id,
          },
          data: {
            isActive: false,
          },
        });
        return disAbledLookups;
      } else {
        if (!lookupTypeId || lookupTypeId === 0) {
          throw new HttpException(
            'Please provide lookupTypeId',
            HttpStatus.NOT_FOUND,
          );
        }
        const lookupId = updateLookupDto?.id;
        const subLookupIdsFromReq = updateLookupDto?.subLookups.map(
          (data) => data?.id,
        );

        const inDatabaseSubLookups = await this.prisma.lookupSubLookup.findMany(
          {
            where: {
              lookupId: lookupId,
              isActive: true,
            },
          },
        );

        const existSubLookupsRecordIdInDataBase = inDatabaseSubLookups
          .map((elem, index) => elem?.subLookupId)
          .filter((subLookupId) => subLookupId !== null);

        let newArrayWhichNeedToCreateInDbSubLookup = _.difference(
          subLookupIdsFromReq,
          existSubLookupsRecordIdInDataBase,
        );
        //

        const transactionResult = await this.prisma.$transaction(
          async (prisma) => {
            // await prisma.lookupView.deleteMany({
            //   where: { lookupId: updateLookupDto?.id },
            // });
            await prisma.lookup.update({
              where: { id: updateLookupDto?.id },
              data: {
                name: updateLookupDto?.name,
                // LookupView:{
                //   create:updateLookupDto?.lookupViews
                // }
              },
            });

            const createdSubLookups = await Promise.all(
              newArrayWhichNeedToCreateInDbSubLookup.map((subLookupId) => {
                return prisma.lookupSubLookup.create({
                  data: {
                    lookupId: lookupId,
                    subLookupId: subLookupId,
                    isActive: true,
                  },
                });
              }),
            );

            const updateArrayWhichNeedToUpdateInDb =
              await prisma.lookupSubLookup.updateMany({
                where: {
                  subLookupId: { in: existSubLookupsRecordIdInDataBase },
                  NOT: {
                    subLookupId: { in: subLookupIdsFromReq },
                  },
                  lookupId: lookupId,
                },
                data: {
                  isActive: false,
                },
              });

            return { createdSubLookups, updateArrayWhichNeedToUpdateInDb };
          },
        );

        return updateLookupDto;
      }
    } catch (error) {
      throw error;
    }
  }

  async createSubLookup(createSubLookupDto: CreateSubLookupDto) {
    try {
      const createdSubLookups = await this.prisma.subLookup.create({
        data: {
          name: createSubLookupDto?.name,
        },
      });
      return createdSubLookups;
    } catch (error) {
      throw error;
    }
  }
  async getByLookupIdAndItsSublookup(lookupId: number) {
    try {
      const lookupSublookups = await this.prisma.lookup.findFirst({
        where: {
          isActive: true,
          id: lookupId,
          LookupSubLookup: {
            some: {
              isActive: true,
              SubLookup: {
                isActive: true,
              },
            },
          },
        },
        include: {
          LookupSubLookup: {
            where: {
              isActive: true,
              SubLookup: {
                isActive: true,
              },
            },
            include: {
              SubLookup: true,
            },
          },
          LookupView: true,
        },
      });
      const response = {
        ...lookupSublookups,
        SubLookup: lookupSublookups?.LookupSubLookup?.map(
          (data) => data?.SubLookup,
        ),
      };
      return response;
    } catch (error) {
      throw error;
    }
  }
  async updateSubLookup(
    subLookupId: number,
    updateSubLookupDto: UpdateSubLookupDto,
  ) {
    try {
      if (updateSubLookupDto?.isActive === false) {
        const updatedSubLookup = await this.prisma.subLookup.update({
          where: { id: subLookupId },
          data: {
            isActive: false,
            LookupSubLookup: {
              updateMany: {
                where: {
                  subLookupId: subLookupId,
                },
                data: {
                  isActive: false,
                },
              },
            },
          },
        });
        return updatedSubLookup;
      }
      const updatedSubLookup = await this.prisma.subLookup.update({
        where: { id: subLookupId },
        data: {
          name: updateSubLookupDto?.name,
        },
      });
      return updatedSubLookup;
    } catch (error) {
      throw error;
    }
  }

  async findSubLookupById(id: number) {
    try {
      return await this.prisma.subLookup.findUnique({
        where: { id: id },
      });
    } catch (error) {
      throw error;
    }
  }

  private async deactivateLookup(lookupId: number) {
    if (!lookupId || lookupId === 0) {
      throw new HttpException('Lookup not found', HttpStatus.NOT_FOUND);
    }

    return this.prisma.$transaction(
      async (prisma) => {
        const lookupUpsert = await prisma.lookup.update({
          where: { id: lookupId },
          data: { isActive: false },
        });

        await this.deactivateRelatedEntities(prisma, lookupUpsert?.id);
        await this.handlePlanPricing(prisma, lookupUpsert?.id);
        await this.handleProductPricing(prisma, lookupUpsert?.id);

        return lookupUpsert;
      },
      { maxWait: 30000 },
    );
  }

  private async deactivateRelatedEntities(
    prisma: Prisma.TransactionClient,
    lookupId: number,
  ) {
    await prisma.sUser.updateMany({
      where: {
        AND: [
          { campaignLookupId: lookupId },
          { isActive: true },
          { role: Role.Introducer },
        ],
      },
      data: { isActive: false, isLogin: false },
    });

    await prisma.commissionPermissions.updateMany({
      where: { sourceTypeLookupId: lookupId, isActive: true },
      data: { isActive: false },
    });
  }

  private async handlePlanPricing(
    prisma: Prisma.TransactionClient,
    lookupId: number,
  ) {
    const planPricing = await prisma.planPricing.findMany({
      where: { isActive: true, sourceTypeLookupId: lookupId },
    });

    if (planPricing && planPricing?.length > 0) {
      await Promise.all(
        planPricing.map(async (planPricing) => {
          await prisma.planHistory.create({
            data: {
              planId: planPricing?.planId,
              singleSourceTypeStandardFees:
                planPricing?.singleSourceTypeStandardFees,
              jointSourceTypeStandardFees:
                planPricing?.jointSourceTypeStandardFees,
              singleSourceTypeVatAmount: planPricing?.singleSourceTypeVatAmount,
              jointSourceTypeVatAmount: planPricing?.jointSourceTypeVatAmount,
              singleSourceTypeTotalFees: planPricing?.singleSourceTypeTotalFees,
              jointSourceTypeTotalFees: planPricing?.jointSourceTypeTotalFees,
              singleSquiggleDiscountAmount:
                planPricing?.singleSquiggleDiscountAmount,
              jointSquiggleDiscountAmount:
                planPricing?.jointSquiggleDiscountAmount,
              sourceType: planPricing?.sourceType,
              sourceTypeLookupId: planPricing?.sourceTypeLookupId,
            },
          });
          await prisma.planPricing.delete({
            where: { id: planPricing?.id },
          });
        }),
      );
    }
  }

  private async handleProductPricing(
    prisma: Prisma.TransactionClient,
    lookupId: number,
  ) {
    const productPricing = await prisma.productPricing.findMany({
      where: { isActive: true, sourceTypeLookupId: lookupId },
    });

    if (productPricing && productPricing?.length > 0) {
      await Promise.all(
        productPricing.map(async (productPricing) => {
          await prisma.productHistory.create({
            data: {
              sourceTypeStandardFees: productPricing?.sourceTypeStandardFees,
              sourceTypeVatAmount: productPricing?.sourceTypeVatAmount,
              productId: productPricing?.productId,
              sourceTypeTotalFees: productPricing?.sourceTypeTotalFees,
              sourceTypeLookupId: productPricing?.sourceTypeLookupId,
              sourceType: productPricing?.sourceType,
              squiggleDiscountAmount: productPricing?.squiggleDiscountAmount,
            },
          });

          await prisma.productPricing.delete({
            where: { id: productPricing?.id },
          });
        }),
      );
    }
  }

  async createPlanEntries(
    prisma: Prisma.TransactionClient,
    plan,
    lookupUpsert,
    createLookupDto,
  ) {
    const data = {
      planId: plan?.id,
      singleSourceTypeStandardFees: plan?.singleStandardFees,
      jointSourceTypeStandardFees: plan?.jointStandardFees,
      sourceTypeLookupId: lookupUpsert?.id,
      sourceType: createLookupDto?.name,
    };

    await Promise.all([
      prisma.planPricing.create({ data }),
      prisma.planHistory.create({ data }),
    ]);
  }

  async createProductEntries(
    prisma: Prisma.TransactionClient,
    product,
    lookupUpsert,
    createLookupDto: CreateLookupDto,
  ) {
    const data = {
      productId: product?.id,
      sourceTypeLookupId: lookupUpsert?.id,
      sourceType: createLookupDto?.name,
      sourceTypeStandardFees: product?.standardFees,
    };

    await Promise.all([
      prisma.productPricing.create({ data }),
      prisma.productHistory.create({ data }),
    ]);
  }

  async getByLookupIdAndLookupTypeName(id: number, lookupTypeName: string) {
    try {
      const lookupInfo = await this.prisma.lookup.findFirst({
        where: {
          id: id,
          Lookuptype: {
            name: lookupTypeName,
          },
        },
      });
      return lookupInfo;
    } catch (error) {
      throw error;
    }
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

  getGlobleLookupByTypeAndName = async (
    lookupTypeName: string,
    lookupName: string,
  ) => {
    try {
      debugger;
      const lookupInfo = await this.globlePrismaService.lookup.findFirst({
        where: {
          name: {
            equals: lookupName,
            mode: 'insensitive',
          },
          LookupType: {
            name: {
              equals: lookupTypeName,
              mode: 'insensitive',
            },
          },
        },
      });
      return lookupInfo;
    } catch (error) {
      throw error;
    }
  };

  getGlobleLookupByTypeAndValue = async (
    lookupTypeName: string,
    lookupValueName: string,
  ) => {
    try {
      debugger;
      const lookupInfo = await this.globlePrismaService.lookup.findFirst({
        where: {
          value: {
            equals: lookupValueName,
            mode: 'insensitive',
          },
          LookupType: {
            name: {
              equals: lookupTypeName,
              mode: 'insensitive',
            },
          },
        },
      });
      return lookupInfo;
    } catch (error) {
      throw error;
    }
  };
}
