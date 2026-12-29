import type { IconSymbolName } from '@/components/atoms/icon-symbol';

export interface ActivityType {
  id: number;
  codigo: string;
  nombre: string;
  puntos: number;
  activo: boolean;
  imgIcon?: string | null;
}

export interface ActivityHistoryItem {
  id: number;
  idUsuario: string;
  idTipoActividad: number;
  codigoTipoActividad: string;
  nombreTipoActividad: string;
  descripcionOtro: string | null;
  estado: string;
  fechaRealizacion: string;
  informarObra: boolean;
  observaciones: string | null;
}

export const ACTIVITY_STATUS_LABELS: Record<string, string> = {
  HECHO: 'Realizado',
  POR_HACER: 'Pendiente',
  EN_PROCESO: 'En Proceso',
};

export const ACTIVITY_TYPE_ICONS: Record<string, IconSymbolName> = {
  PREDICACION_CALLE: 'book.fill',
  PREDICACION_GRUPO_PEQUENO: 'person.2.fill',
  PREDICACION_IGLESIA: 'book.fill',
  VISITAR_AMIGO_ESPERANZA: 'person.fill.viewfinder',
  VISITA_AMIGO_ESPERANZA: 'person.fill.viewfinder',
  REPARTIR_LITERATURAS: 'briefcase.fill',
  HABLAR_DE_CRISTO: 'text.bubble.fill',
  AYUDAR_NECESITADO: 'person.2.fill',
  VISITAR_ORFANATO: 'house.fill',
  VISITAR_HOSPITAL: 'person.fill.viewfinder',
  VISITAR_CARCEL: 'shield.fill',
  VISITAR_ASILO: 'person.2.fill',
  CENA_BONDAD: 'star.fill',
  LLEVAR_AMIGO_IGLESIA: 'house.fill',
  INVITAR_AMIGO_GRUPO: 'person.2.fill',
  INVITAR_AMIGO_IGLESIA: 'person.fill.viewfinder',
  LLEVAR_AMIGO_GRUPO: 'person.2.fill',
  EMPEZAR_ESTUDIO_BIBLICO: 'book.fill',
  OTRO: 'plus',
};
