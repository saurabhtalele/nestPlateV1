import { UserPermissions } from '../types';
export type TanantInfo = {
  //subscription: any;
  tanantCode: string;
  tanantUserId?: number;
  email?: string;
  firstName?: string;
  lastName?: string;
};
export type JwtPayload = {
  firstName: string;
  lastName: string;
  email: string;
  sub: number;
  role: string[];

  globleRole?: string[];
  tanantInfo?: TanantInfo;
};
