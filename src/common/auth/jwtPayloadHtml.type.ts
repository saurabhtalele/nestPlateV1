import { JwtPayload } from '.';

export type JwtPayloadHtml = JwtPayload & {
  uuId: string;
  instructionRealmId: string;
};
