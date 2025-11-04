import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';
const prisma = new PrismaClient();

async function main() {
  // const hash = await bcrypt.hash('narayan', 12);
  // await prisma.sUser.create({
  //   data: {
  //     email: 'narayan@narayan.com',
  //     firstName: 'narayan',
  //     role: Role.SuperAdmin,
  //     type: 'External',
  //     password: hash,
  //   },
  // });
  // await prisma.lookuptype.create({
  //   data: {
  //     name: 'Gender',
  //     Lookup: {
  //       create: [{ name: 'male' }, { name: 'female' }, { name: 'transgender' }],
  //     },
  //   },
  // });
  // await prisma.lookuptype.create({
  //   data: {
  //     name: 'Salutation',
  //     Lookup: {
  //       create: [
  //         { name: 'mr' },
  //         { name: 'mrs' },
  //         { name: 'master' },
  //         { name: 'ms' },
  //         { name: 'prof' },
  //         { name: 'dr' },
  //       ],
  //     },
  //   },
  // });
  // await prisma.lookuptype.create({
  //   data: {
  //     name: 'Role',
  //     Lookup: {
  //       create: [
  //         { name: 'Super Admin' },
  //         { name: 'Office Admin' },
  //         { name: 'Consultant' },
  //         { name: 'Introducer' },
  //         { name: 'Legal Partner' },
  //       ],
  //     },
  //   },
  // });
  // await prisma.lookuptype.create({
  //   data: {
  //     name: 'Certification Type',
  //     Lookup: {
  //       create: [
  //         { name: 'Squiggle Consultant' },
  //         { name: 'Professional Person' },
  //       ],
  //     },
  //   },
  // });
  // await prisma.lookuptype.create({
  //   data: {
  //     name: 'Nationality',
  //     Lookup: {
  //       create: [
  //         { name: 'Afghan' },
  //         { name: 'Albanian' },
  //         { name: 'Algerian' },
  //         { name: 'American' },
  //         { name: 'Andorran' },
  //         { name: 'Angolan' },
  //         { name: 'Antiguans' },
  //         { name: 'Argentinean' },
  //         { name: 'Armenian' },
  //         { name: 'Australian' },
  //         { name: 'Austrian' },
  //         { name: 'Azerbaijani' },
  //         { name: 'Bahamian' },
  //         { name: 'Bahraini' },
  //         { name: 'Bangladeshi' },
  //         { name: 'Barbadian' },
  //         { name: 'Barbudans' },
  //         { name: 'Batswana' },
  //         { name: 'Belarusian' },
  //         { name: 'Belgian' },
  //         { name: 'Belizean' },
  //         { name: 'Beninese' },
  //         { name: 'Bhutanese' },
  //         { name: 'Bolivian' },
  //         { name: 'Bosnian' },
  //         { name: 'Brazilian' },
  //         { name: 'British' },
  //         { name: 'Bruneian' },
  //         { name: 'Bulgarian' },
  //         { name: 'Burkinabe' },
  //         { name: 'Burmese' },
  //         { name: 'Burundian' },
  //         { name: 'Cambodian' },
  //         { name: 'Cameroonian' },
  //         { name: 'Canadian' },
  //         { name: 'Cape Verdean' },
  //         { name: 'Central African' },
  //         { name: 'Chadian' },
  //         { name: 'Chilean' },
  //         { name: 'Chinese' },
  //         { name: 'Colombian' },
  //         { name: 'Comoran' },
  //         { name: 'Congolese' },
  //         { name: 'Costa Rican' },
  //         { name: 'Croatian' },
  //         { name: 'Cuban' },
  //         { name: 'Cypriot' },
  //         { name: 'Czech' },
  //         { name: 'Danish' },
  //         { name: 'Djibouti' },
  //         { name: 'Dominican' },
  //         { name: 'Dutch' },
  //         { name: 'East Timorese' },
  //         { name: 'Ecuadorean' },
  //         { name: 'Egyptian' },
  //         { name: 'Emirian' },
  //         { name: 'Equatorial Guinean' },
  //         { name: 'Eritrean' },
  //         { name: 'Estonian' },
  //         { name: 'Ethiopian' },
  //         { name: 'Fijian' },
  //         { name: 'Filipino' },
  //         { name: 'Finnish' },
  //         { name: 'French' },
  //         { name: 'Gabonese' },
  //         { name: 'Gambian' },
  //         { name: 'Georgian' },
  //         { name: 'German' },
  //         { name: 'Ghanaian' },
  //         { name: 'Greek' },
  //         { name: 'Grenadian' },
  //         { name: 'Guatemalan' },
  //         { name: 'Guinea-Bissauan' },
  //         { name: 'Guinean' },
  //         { name: 'Guyanese' },
  //         { name: 'Haitian' },
  //         { name: 'Herzegovinian' },
  //         { name: 'Honduran' },
  //         { name: 'Hungarian' },
  //         { name: 'I-Kiribati' },
  //         { name: 'Icelander' },
  //         { name: 'Indian' },
  //         { name: 'Indonesian' },
  //         { name: 'Iranian' },
  //         { name: 'Iraqi' },
  //         { name: 'Irish' },
  //         { name: 'Israeli' },
  //         { name: 'Italian' },
  //         { name: 'Ivorian' },
  //         { name: 'Jamaican' },
  //         { name: 'Japanese' },
  //         { name: 'Jordanian' },
  //         { name: 'Kazakhstani' },
  //         { name: 'Kenyan' },
  //         { name: 'Kittian and Nevisian' },
  //         { name: 'Kuwaiti' },
  //         { name: 'Kyrgyz' },
  //         { name: 'Laotian' },
  //         { name: 'Latvian' },
  //         { name: 'Lebanese' },
  //         { name: 'Liberian' },
  //         { name: 'Libyan' },
  //         { name: 'Liechtensteiner' },
  //         { name: 'Lithuanian' },
  //         { name: 'Luxembourger' },
  //         { name: 'Macedonian' },
  //         { name: 'Malagasy' },
  //         { name: 'Malawian' },
  //         { name: 'Malaysian' },
  //         { name: 'Maldivan' },
  //         { name: 'Malian' },
  //         { name: 'Maltese' },
  //         { name: 'Marshallese' },
  //         { name: 'Mauritanian' },
  //         { name: 'Mauritian' },
  //         { name: 'Mexican' },
  //         { name: 'Micronesian' },
  //         { name: 'Moldovan' },
  //         { name: 'Monacan' },
  //         { name: 'Mongolian' },
  //         { name: 'Moroccan' },
  //         { name: 'Mosotho' },
  //         { name: 'Motswana' },
  //         { name: 'Mozambican' },
  //         { name: 'Namibian' },
  //         { name: 'Nauruan' },
  //         { name: 'Nepalese' },
  //         { name: 'New Zealander' },
  //         { name: 'Nicaraguan' },
  //         { name: 'Nigerian' },
  //         { name: 'Nigerien' },
  //         { name: 'North Korean' },
  //         { name: 'Northern Irish' },
  //         { name: 'Norwegian' },
  //         { name: 'Omani' },
  //         { name: 'Pakistani' },
  //         { name: 'Palauan' },
  //         { name: 'Panamanian' },
  //         { name: 'Papua New Guinean' },
  //         { name: 'Paraguayan' },
  //         { name: 'Peruvian' },
  //         { name: 'Polish' },
  //         { name: 'Portuguese' },
  //         { name: 'Qatari' },
  //         { name: 'Romanian' },
  //         { name: 'Russian' },
  //         { name: 'Rwandan' },
  //         { name: 'Saint Lucian' },
  //         { name: 'Salvadoran' },
  //         { name: 'Samoan' },
  //         { name: 'San Marinese' },
  //         { name: 'Sao Tomean' },
  //         { name: 'Saudi' },
  //         { name: 'Scottish' },
  //         { name: 'Senegalese' },
  //         { name: 'Serbian' },
  //         { name: 'Seychellois' },
  //         { name: 'Sierra Leonean' },
  //         { name: 'Singaporean' },
  //         { name: 'Slovakian' },
  //         { name: 'Slovenian' },
  //         { name: 'Solomon Islander' },
  //         { name: 'Somali' },
  //         { name: 'South African' },
  //         { name: 'South Korean' },
  //         { name: 'Spanish' },
  //         { name: 'Sri Lankan' },
  //         { name: 'Sudanese' },
  //         { name: 'Surinamer' },
  //         { name: 'Swazi' },
  //         { name: 'Swedish' },
  //         { name: 'Swiss' },
  //         { name: 'Syrian' },
  //         { name: 'Taiwanese' },
  //         { name: 'Tajik' },
  //         { name: 'Tanzanian' },
  //         { name: 'Thai' },
  //         { name: 'Togolese' },
  //         { name: 'Tongan' },
  //         { name: 'Trinidadian or Tobagonian' },
  //         { name: 'Tunisian' },
  //         { name: 'Turkish' },
  //         { name: 'Tuvaluan' },
  //         { name: 'Ugandan' },
  //         { name: 'Ukrainian' },
  //         { name: 'Uruguayan' },
  //         { name: 'Uzbekistani' },
  //         { name: 'Venezuelan' },
  //         { name: 'Vietnamese' },
  //         { name: 'Welsh' },
  //         { name: 'Yemenite' },
  //         { name: 'Zambian' },
  //         { name: 'Zimbabwean' },
  //       ],
  //     },
  //   },
  // });
  // await prisma.lookuptype.create({
  //   data: {
  //     name: 'Employment Status',
  //     Lookup: {
  //       create: [
  //         { name: 'Director' },
  //         { name: 'Employed' },
  //         { name: 'Retired' },
  //         { name: 'Self Employed' },
  //         { name: 'Unemployed' },
  //       ],
  //     },
  //   },
  // });
  // await prisma.lookuptype.create({
  //   data: {
  //     name: 'Beneficiary Type',
  //     Lookup: {
  //       create: [
  //         { name: 'Named Beneficiary' },
  //         { name: 'Class of Beneficiary' },
  //       ],
  //     },
  //   },
  // });
  // await prisma.lookuptype.create({
  //   data: {
  //     name: 'Shares & Investment',
  //     Lookup: {
  //       create: [
  //         { name: 'Unit Trusts / Funds Under Management or Similar' },
  //         { name: 'Private Company Shares' },
  //         { name: 'Public Company Shares' },
  //         { name: 'Other' },
  //       ],
  //     },
  //   },
  // });
  // await prisma.lookuptype.create({
  //   data: {
  //     name: 'Insurance Type',
  //     Lookup: {
  //       create: [
  //         { name: 'Whole of Life' },
  //         { name: 'Term' },
  //         { name: 'Other' },
  //       ],
  //     },
  //   },
  // });
  // await prisma.lookuptype.create({
  //   data: {
  //     name: 'Pension Type',
  //     Lookup: {
  //       create: [{ name: 'Company' }, { name: 'Other' }, { name: 'SIP' }],
  //     },
  //   },
  // });
  // await prisma.lookuptype.create({
  //   data: {
  //     name: 'Pension Type Status',
  //     Lookup: {
  //       create: [{ name: 'Active' }, { name: 'Frozen' }, { name: 'Matured' }],
  //     },
  //   },
  // });
  // await prisma.lookuptype.create({
  //   data: {
  //     name: 'Assets',
  //     Lookup: {
  //       create: [
  //         { name: 'Vehicles' },
  //         { name: 'Assets You Are Likely To Inherit' },
  //         { name: 'Items of Significant Value' },
  //       ],
  //     },
  //   },
  // });
  // await prisma.lookuptype.create({
  //   data: {
  //     name: 'Business Type Asset',
  //     Lookup: {
  //       create: [
  //         { name: 'Limited' },
  //         { name: 'LLP' },
  //         { name: 'Other' },
  //         { name: 'Sole Trader' },
  //       ],
  //     },
  //   },
  // });
  // await prisma.lookuptype.create({
  //   data: {
  //     name: 'Liabilities',
  //     Lookup: {
  //       create: [
  //         { name: 'Secured Loan' },
  //         { name: 'Credit Card' },
  //         { name: 'Unsecured Loan' },
  //       ],
  //     },
  //   },
  // });
  // await prisma.lookuptype.create({
  //   data: {
  //     name: 'Executers & Trustee --> Role',
  //     Lookup: {
  //       create: [
  //         { name: 'Executor' },
  //         { name: 'Trustee' },
  //         { name: 'Both' },
  //         { name: 'Reserve Executor' },
  //         { name: 'Reserve Trustee' },
  //       ],
  //     },
  //   },
  // });
  // await prisma.lookuptype.create({
  //   data: {
  //     name: 'Residency',
  //     Lookup: {
  //       create: [{ name: 'Best' }],
  //     },
  //   },
  // });
  // await prisma.lookuptype.create({
  //   data: {
  //     name: 'Health Status',
  //     Lookup: {
  //       create: [{ name: 'Best' }],
  //     },
  //   },
  // });
  // await prisma.lookuptype.create({
  //   data: {
  //     name: 'Country',
  //     Lookup: {
  //       create: [{ name: 'Uk' }, { name: 'India' }],
  //     },
  //   },
  // });
  // await prisma.lookuptype.create({
  //   data: {
  //     name: 'Meeting Type',
  //     Lookup: {
  //       create: [{ name: 'Face to Face' }, { name: 'Telephone & Zoom' }],
  //     },
  //   },
  // });
  // await prisma.lookuptype.create({
  //   data: {
  //     name: 'Source Type',
  //     Lookup: {
  //       create: [
  //         { name: 'Adroit' },
  //         { name: 'Partner' },
  //         { name: 'Charity Partner' },
  //       ],
  //     },
  //   },
  // });
  // await prisma.lookuptype.create({
  //   data: {
  //     name: 'IHT',
  //     Lookup: {
  //       create: [
  //         { name: 'Networth' },
  //         { name: 'Potential Exempt from IHT' },
  //         { name: 'Liability from IHT' },
  //         { name: 'Potential IHT Liability' },
  //       ],
  //     },
  //   },
  // });
  // await prisma.lookuptype.create({
  //   data: {
  //     name: 'Certification Type',
  //     Lookup: {
  //       create: [
  //         { name: 'Squiggle Consultant' },
  //         { name: 'Professional Person' },
  //       ],
  //     },
  //   },
  // });
  // await prisma.instructionType.createMany({
  //   data: [
  //     {
  //       name: 'Estate Planning',
  //     },
  //     {
  //       name: 'Probate',
  //     },
  //   ],
  // });
  // await prisma.whatIfmaster.create({
  //   data: {
  //     question: 'What do you want to',
  //     instructionTypeId: 1,
  //   },
  // });
  // //////////////////////  SEED  Methods relationWithClient
  // ////////////////////////
  // async function createLookups(
  //   lookupTypeName,
  //   lookupTypeLabel,
  //   lookupTypeValue,
  //   lookupData,
  // ) {
  //   const lookups = lookupData.map((item) => ({
  //     name: item.label,
  //     value: item.value,
  //     label: item.label,
  //   }));
  //   const createdLookuptype = await prisma.lookuptype.create({
  //     data: {
  //       name: lookupTypeName,
  //       label: lookupTypeLabel,
  //       value: lookupTypeValue,
  //     },
  //   });
  //   await prisma.lookup.createMany({
  //     data: lookups.map((l) => ({
  //       ...l,
  //       lookuptypeid: createdLookuptype?.id,
  //     })),
  //   });
  // }
  // ///////////////////////
  // ////  living_will_q_consiousness_Lookutype
  // const living_will_q_consiousnessLookupType = [
  //   {
  //     value: 'receiveIfNecessary',
  //     label: 'Receive if necessary',
  //   },
  //   {
  //     value: 'refuseIfPersistentlyUnresponsive',
  //     label: 'Refuse if Persistently unresponsive',
  //   },
  //   {
  //     value: 'refuseIfPermanentlyUnresponsive',
  //     label: 'Refuse if Permanently unresponsive',
  //   },
  // ];
  // await createLookups(
  //   'living_will_q_consiousness',
  //   'living_will_q_consiousness',
  //   'living_will_q_consiousness',
  //   living_will_q_consiousnessLookupType,
  // );
  // /////////////////////  propertyFinancialAffairs _LookupTypes  LPA Questionnair Lookup
  // const propertyFinancialAffairsLookupType = [
  //   {
  //     value: 'Jointly and Severally',
  //     label: 'Jointly and Severally',
  //   },
  //   {
  //     value: 'Jointly for Some Decisions',
  //     label: 'Jointly for Some Decisions',
  //   },
  //   {
  //     value: 'Jointly',
  //     label: 'Jointly',
  //   },
  // ];
  // await createLookups(
  //   'Property Financial Affairs',
  //   'Property Financial Affairs',
  //   'propertyFinancialAffairs',
  //   propertyFinancialAffairsLookupType,
  // );
  // /////////////////////////////  yes_no_lookupType
  // const yes_no_lookupType = [
  //   {
  //     value: 'isYes',
  //     label: 'Yes',
  //   },
  //   {
  //     value: 'isYesUnless',
  //     label: 'Yes, unless',
  //   },
  //   {
  //     value: 'isYesButOnlyIf',
  //     label: 'Yes, but only if',
  //   },
  //   {
  //     value: 'isNo',
  //     label: 'No',
  //   },
  // ];
  // await createLookups(
  //   'yes_no_lookupType',
  //   'yes_no_lookupType',
  //   'yes_no_lookupType',
  //   yes_no_lookupType,
  // );
  // ///////////////  pregancy_lookupType
  // const pregancy_lookupType = [
  //   {
  //     value: 'toStillBeEnforced',
  //     label: 'To still be enforced even if they were pregnant',
  //   },
  //   {
  //     value: 'refuseIfPersistentlyUnresponsive',
  //     label: 'Refuse if Persistently unresponsive',
  //   },
  //   {
  //     value: 'receiveTreatment',
  //     label:
  //       'Receive treatment leading to the safe delivery of the child and then reinstate their wishes',
  //   },
  // ];
  // await createLookups(
  //   'pregancy_lookupType',
  //   'pregancy_lookupType',
  //   'pregancy_lookupType',
  //   pregancy_lookupType,
  // );
  // ////////////////  RELATIONSHIP
  // const reltionshipLookupType = [
  //   { label: 'Married', value: 'married' },
  //   { label: 'Civil Partnership', value: 'civil' },
  // ];
  // await createLookups(
  //   'RELATIONSHIP',
  //   'RELATIONSHIP',
  //   'RELATIONSHIP',
  //   reltionshipLookupType,
  // );
  // ///////////////////////  willQuestionnaire_executor_type willQuestionnaire_executor_type
  // const willQuestionnaire_executor_type = [
  //   { value: 'Squiggle', label: 'Squiggle' },
  //   { value: 'Other', label: 'Other' },
  // ];
  // await createLookups(
  //   'willQuestionnaire_executor_type',
  //   'willQuestionnaire_executor_type',
  //   'willQuestionnaire_executor_type',
  //   willQuestionnaire_executor_type,
  // );
  // ///////  relationshipAddr
  // const relationshipAddrLookuptype = [
  //   {
  //     value: 'No Relationship',
  //     label: 'No Relationship',
  //   },
  //   {
  //     value: 'aunt',
  //     label: 'Aunt',
  //   },
  //   {
  //     value: 'brother-in-law',
  //     label: 'Brother-in-law',
  //   },
  //   {
  //     value: 'brother',
  //     label: 'Brother',
  //   },
  //   {
  //     value: 'cousin',
  //     label: 'Cousin',
  //   },
  //   {
  //     value: 'daughter-in-law',
  //     label: 'Daughter-in-law',
  //   },
  //   {
  //     value: 'daughter',
  //     label: 'Daughter',
  //   },
  //   {
  //     value: 'father-in-law',
  //     label: 'Father-in-law',
  //   },
  //   {
  //     value: 'father',
  //     label: 'Father',
  //   },
  //   {
  //     value: 'friend',
  //     label: 'Friend',
  //   },
  //   {
  //     value: 'granddaughter',
  //     label: 'Granddaughter',
  //   },
  //   {
  //     value: 'grandfather',
  //     label: 'Grandfather',
  //   },
  //   {
  //     value: 'grandmother',
  //     label: 'Grandmother',
  //   },
  //   {
  //     value: 'grandson',
  //     label: 'Grandson',
  //   },
  //   {
  //     value: 'husband',
  //     label: 'Husband',
  //   },
  //   {
  //     value: 'mother-in-law',
  //     label: 'Mother-in-law',
  //   },
  //   {
  //     value: 'mother',
  //     label: 'Mother',
  //   },
  //   {
  //     value: 'nephew',
  //     label: 'Nephew',
  //   },
  //   {
  //     value: 'niece',
  //     label: 'Niece',
  //   },
  //   {
  //     value: 'partner',
  //     label: 'Partner',
  //   },
  //   {
  //     value: 'sister-in-law',
  //     label: 'Sister-in-law',
  //   },
  //   {
  //     value: 'sister',
  //     label: 'Sister',
  //   },
  //   {
  //     value: 'son-in-law',
  //     label: 'Son-in-law',
  //   },
  //   {
  //     value: 'son',
  //     label: 'Son',
  //   },
  //   {
  //     value: 'uncle',
  //     label: 'Uncle',
  //   },
  //   {
  //     value: 'wife',
  //     label: 'Wife',
  //   },
  //   {
  //     value: 'civil partner',
  //     label: 'Civil partner',
  //   },
  //   {
  //     value: 'stepmother',
  //     label: 'Stepmother',
  //   },
  //   {
  //     value: 'stepfather',
  //     label: 'Stepfather',
  //   },
  //   {
  //     value: 'stepsister',
  //     label: 'Stepsister',
  //   },
  //   {
  //     value: 'stepbrother',
  //     label: 'Stepbrother',
  //   },
  //   {
  //     value: 'stepson',
  //     label: 'Stepson',
  //   },
  //   {
  //     value: 'stepdaughter',
  //     label: 'Stepdaughter',
  //   },
  //   {
  //     value: "civil partner's aunt",
  //     label: "Civil partner's aunt",
  //   },
  //   {
  //     value: "civil partner's brother-in-law",
  //     label: "Civil partner's brother-in-law",
  //   },
  //   {
  //     value: "civil partner's brother",
  //     label: "Civil partner's brother",
  //   },
  //   {
  //     value: "civil partner's cousin",
  //     label: "Civil partner's cousin",
  //   },
  //   {
  //     value: "civil partner's daughter-in-law",
  //     label: "Civil partner's daughter-in-law",
  //   },
  //   {
  //     value: "civil partner's father-in-law",
  //     label: "Civil partner's father-in-law",
  //   },
  //   {
  //     value: "civil partner's friend",
  //     label: "Civil partner's friend",
  //   },
  //   {
  //     value: "civil partner's granddaughter",
  //     label: "Civil partner's granddaughter",
  //   },
  //   {
  //     value: "civil partner's grandfather",
  //     label: "Civil partner's grandfather",
  //   },
  //   {
  //     value: "civil partner's grandmother",
  //     label: "Civil partner's grandmother",
  //   },
  //   {
  //     value: "civil partner's grandson",
  //     label: "Civil partner's grandson",
  //   },
  //   {
  //     value: "civil partner's mother-in-law",
  //     label: "Civil partner's mother-in-law",
  //   },
  //   {
  //     value: "civil partner's nephew",
  //     label: "Civil partner's nephew",
  //   },
  //   {
  //     value: "civil partner's niece",
  //     label: "Civil partner's niece",
  //   },
  //   {
  //     value: "civil partner's sister-in-law",
  //     label: "Civil partner's sister-in-law",
  //   },
  //   {
  //     value: "civil partner's sister",
  //     label: "Civil partner's sister",
  //   },
  //   {
  //     value: "civil partner's son-in-law",
  //     label: "Civil partner's son-in-law",
  //   },
  //   {
  //     value: "civil partner's stepbrother",
  //     label: "Civil partner's stepbrother",
  //   },
  //   {
  //     value: "civil partner's stepdaughter",
  //     label: "Civil partner's stepdaughter",
  //   },
  //   {
  //     value: "civil partner's stepfather",
  //     label: "Civil partner's stepfather",
  //   },
  //   {
  //     value: "civil partner's stepmother",
  //     label: "Civil partner's stepmother",
  //   },
  //   {
  //     value: "civil partner's stepsister",
  //     label: "Civil partner's stepsister",
  //   },
  //   {
  //     value: "civil partner's stepson",
  //     label: "Civil partner's stepson",
  //   },
  //   {
  //     value: "civil partner's uncle",
  //     label: "Civil partner's uncle",
  //   },
  //   {
  //     value: 'god child',
  //     label: 'God child',
  //   },
  //   {
  //     value: 'goddaughter',
  //     label: 'Goddaughter',
  //   },
  //   {
  //     value: 'godson',
  //     label: 'Godson',
  //   },
  //   {
  //     value: "husband's aunt",
  //     label: "Husband's aunt",
  //   },
  //   {
  //     value: "husband's brother-in-law",
  //     label: "Husband's brother-in-law",
  //   },
  //   {
  //     value: "husband's brother",
  //     label: "Husband's brother",
  //   },
  //   {
  //     value: "husband's cousin",
  //     label: "Husband's cousin",
  //   },
  //   {
  //     value: "husband's daughter-in-law",
  //     label: "Husband's daughter-in-law",
  //   },
  //   {
  //     value: "husband's friend",
  //     label: "Husband's friend",
  //   },
  //   {
  //     value: "husband's granddaughter",
  //     label: "Husband's granddaughter",
  //   },
  //   {
  //     value: "husband's grandfather",
  //     label: "Husband's grandfather",
  //   },
  //   {
  //     value: "husband's grandmother",
  //     label: "Husband's grandmother",
  //   },
  //   {
  //     value: "husband's grandson",
  //     label: "Husband's grandson",
  //   },
  //   {
  //     value: "husband's nephew",
  //     label: "Husband's nephew",
  //   },
  //   {
  //     value: "husband's niece",
  //     label: "Husband's niece",
  //   },
  //   {
  //     value: "husband's sister-in-law",
  //     label: "Husband's sister-in-law",
  //   },
  //   {
  //     value: "husband's sister",
  //     label: "Husband's sister",
  //   },
  //   {
  //     value: "husband's son-in-law",
  //     label: "Husband's son-in-law",
  //   },
  //   {
  //     value: "husband's stepbrother",
  //     label: "Husband's stepbrother",
  //   },
  //   {
  //     value: "husband's stepdaughter",
  //     label: "Husband's stepdaughter",
  //   },
  //   {
  //     value: "husband's stepfather",
  //     label: "Husband's stepfather",
  //   },
  //   {
  //     value: "husband's stepmother",
  //     label: "Husband's stepmother",
  //   },
  //   {
  //     value: "husband's stepsister",
  //     label: "Husband's stepsister",
  //   },
  //   {
  //     value: "husband's stepson",
  //     label: "Husband's stepson",
  //   },
  //   {
  //     value: "husband's uncle",
  //     label: "Husband's uncle",
  //   },
  //   {
  //     value: "partner's aunt",
  //     label: "Partner's aunt",
  //   },
  //   {
  //     value: "partner's brother-in-law",
  //     label: "Partner's brother-in-law",
  //   },
  //   {
  //     value: "partner's brother",
  //     label: "Partner's brother",
  //   },
  //   {
  //     value: "partner's cousin",
  //     label: "Partner's cousin",
  //   },
  //   {
  //     value: "partner's daughter-in-law",
  //     label: "Partner's daughter-in-law",
  //   },
  //   {
  //     value: "partner's father-in-law",
  //     label: "Partner's father-in-law",
  //   },
  //   {
  //     value: "partner's friend",
  //     label: "Partner's friend",
  //   },
  //   {
  //     value: "partner's granddaughter",
  //     label: "Partner's granddaughter",
  //   },
  //   {
  //     value: "partner's grandfather",
  //     label: "Partner's grandfather",
  //   },
  //   {
  //     value: "partner's grandmother",
  //     label: "Partner's grandmother",
  //   },
  //   {
  //     value: "partner's grandson",
  //     label: "Partner's grandson",
  //   },
  //   {
  //     value: "partner's mother-in-law",
  //     label: "Partner's mother-in-law",
  //   },
  //   {
  //     value: "partner's nephew",
  //     label: "Partner's nephew",
  //   },
  //   {
  //     value: "partner's niece",
  //     label: "Partner's niece",
  //   },
  //   {
  //     value: "partner's sister-in-law",
  //     label: "Partner's sister-in-law",
  //   },
  //   {
  //     value: "partner's sister",
  //     label: "Partner's sister",
  //   },
  //   {
  //     value: "partner's son-in-law",
  //     label: "Partner's son-in-law",
  //   },
  //   {
  //     value: "partner's stepbrother",
  //     label: "Partner's stepbrother",
  //   },
  //   {
  //     value: "partner's stepdaughter",
  //     label: "Partner's stepdaughter",
  //   },
  //   {
  //     value: "partner's stepfather",
  //     label: "Partner's stepfather",
  //   },
  //   {
  //     value: "partner's stepmother",
  //     label: "Partner's stepmother",
  //   },
  //   {
  //     value: "partner's stepsister",
  //     label: "Partner's stepsister",
  //   },
  //   {
  //     value: "partner's stepson",
  //     label: "Partner's stepson",
  //   },
  //   {
  //     value: "partner's uncle",
  //     label: "Partner's uncle",
  //   },
  //   {
  //     value: "wife's aunt",
  //     label: "Wife's aunt",
  //   },
  //   {
  //     value: "wife's brother-in-law",
  //     label: "Wife's brother-in-law",
  //   },
  //   {
  //     value: "wife's brother",
  //     label: "Wife's brother",
  //   },
  //   {
  //     value: "wife's cousin",
  //     label: "Wife's cousin",
  //   },
  //   {
  //     value: "wife's daughter-in-law",
  //     label: "Wife's daughter-in-law",
  //   },
  //   {
  //     value: "wife's friend",
  //     label: "Wife's friend",
  //   },
  //   {
  //     value: "wife's granddaughter",
  //     label: "Wife's granddaughter",
  //   },
  //   {
  //     value: "wife's grandfather",
  //     label: "Wife's grandfather",
  //   },
  //   {
  //     value: "wife's grandmother",
  //     label: "Wife's grandmother",
  //   },
  //   {
  //     value: "wife's grandson",
  //     label: "Wife's grandson",
  //   },
  //   {
  //     value: "wife's nephew",
  //     label: "Wife's nephew",
  //   },
  //   {
  //     value: "wife's niece",
  //     label: "Wife's niece",
  //   },
  //   {
  //     value: "wife's sister-in-law",
  //     label: "Wife's sister-in-law",
  //   },
  //   {
  //     value: "wife's sister",
  //     label: "Wife's sister",
  //   },
  //   {
  //     value: "wife's son-in-law",
  //     label: "Wife's son-in-law",
  //   },
  //   {
  //     value: "wife's stepbrother",
  //     label: "Wife's stepbrother",
  //   },
  //   {
  //     value: "wife's stepdaughter",
  //     label: "Wife's stepdaughter",
  //   },
  //   {
  //     value: "wife's stepfather",
  //     label: "Wife's stepfather",
  //   },
  //   {
  //     value: "wife's stepmother",
  //     label: "Wife's stepmother",
  //   },
  //   {
  //     value: "wife's stepsister",
  //     label: "Wife's stepsister",
  //   },
  //   {
  //     value: "wife's stepson",
  //     label: "Wife's stepson",
  //   },
  //   {
  //     value: "wife's uncle",
  //     label: "Wife's uncle",
  //   },
  // ];
  // await createLookups(
  //   'relationshipAddr',
  //   'relationshipAddr',
  //   'relationshipAddr',
  //   relationshipAddrLookuptype,
  // );
  // //////////////////
  // const relationWithClientLooupType = [
  //   { value: 'son', label: 'Son' },
  //   { value: 'daughter', label: 'Daughter' },
  //   { value: 'step-daughter', label: 'Step-daughter' },
  //   { value: 'step-son', label: 'Step-son' },
  //   { value: 'grandson', label: 'Grandson' },
  //   { value: 'granddaughter', label: 'Granddaughter' },
  //   { value: 'daughter-in-law', label: 'Daughter-in-law' },
  //   { value: 'son-in-law', label: 'Son-in-law' },
  //   { value: 'neice', label: 'Neice' },
  //   { value: 'nephew', label: 'Nephew' },
  //   { value: 'cousin', label: 'Cousin' },
  //   { value: 'friend', label: 'Friend' },
  //   { value: 'mother', label: 'Mother' },
  //   { value: 'father', label: 'Father' },
  //   { value: 'mother-in-law', label: 'Mother-in-law' },
  //   { value: 'father-in-law', label: 'Father-in-law' },
  //   { value: 'step-mother', label: ' Step-mother' },
  //   { value: 'step-father', label: ' Step-father' },
  //   { value: 'partner', label: 'Partner' },
  //   { value: 'spouse', label: 'Spouse' },
  //   { value: 'grandfather', label: 'Grandfather' },
  //   { value: 'grandmother', label: 'Grandmother' },
  //   { value: 'auntie', label: 'Auntie' },
  //   { value: 'uncle', label: 'Uncle' },
  //   { value: 'siblings', label: 'Siblings' },
  // ];
  // await createLookups(
  //   'Relation With Client',
  //   'Relation With Client',
  //   'relationWithClient',
  //   relationWithClientLooupType,
  // );
}

// async function main() {
//   const ee = await prisma.task.findMany();
//   console.log('ee', ee);
// }
main()
  .catch((e) => console.error(e))
  .finally(async () => {
    await prisma.$disconnect();
  });
