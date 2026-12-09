export type MotivoMerma = 'VENCIMIENTO' | 'DETERIORO' | 'ERROR_PREPARACION' | 'OTRO';

export const MOTIVOS_MERMA: MotivoMerma[] = ['VENCIMIENTO', 'DETERIORO', 'ERROR_PREPARACION', 'OTRO'];

export const ETIQUETAS_MOTIVO: Record<MotivoMerma, string> = {
  VENCIMIENTO: 'Vencimiento',
  DETERIORO: 'Deterioro',
  ERROR_PREPARACION: 'Error de preparación',
  OTRO: 'Otro'
};
