export type TorchLevel = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
export type TorchLevelIcon = 'flame.fill' | 'star.fill' | 'book.fill' | 'person.fill.viewfinder';

export function isTorchLevel(level: unknown): level is TorchLevel {
  return typeof level === 'number' && Number.isInteger(level) && level >= 0 && level <= 10;
}

export interface TorchState {
  id: number;
  nivel: TorchLevel;
  idUsuario: string;
  descripcionNivel: string;
  iconoNivel: TorchLevelIcon;
  totalPuntos?: number;
  porcentajeProgreso?: number;
  puntosSiguienteNivel?: number;
  mitadNivelAlcanzada?: boolean;
}
