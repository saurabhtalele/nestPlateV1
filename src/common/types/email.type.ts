export type EmailConfigDto = {
  to: string[];
  from: string;
  html?: string;
  subject: string;
  text: string;
  cc?: string[];
  bcc?: string[];
  attachments?: Attachment[];
};
export type Attachment = {
  fileName?: string;
  //filename is for sendGrid type
  filename: string;
  content: string;
  contentType?: string;
  path?: string;
  forClient?: string;
  id?: number;
  fileInfo?: Record<string, any>;
  clientId?: number;
  documentTypeId?: number;
  subDocumentTypeId?: number;
  originalname?: string;
  buffer?: any;
};
