import { HttpContextToken } from '@angular/common/http';

export const OMITIR_AVISO_422 = new HttpContextToken<boolean>(() => false);
