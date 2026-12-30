export type TorchLevel = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

export function isTorchLevel(level: unknown): level is TorchLevel {
  return typeof level === 'number' && Number.isInteger(level) && level >= 0 && level <= 10;
}

export interface TorchState {
  id: number;
  nivel: TorchLevel;
  idUsuario: string;
  descripcion: string;
  icono: string | null;
  totalPuntos?: number;
  porcentajeProgreso?: number;
  puntosSiguienteNivel?: number;
  mitadNivelAlcanzada?: boolean;
}
