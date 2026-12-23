export interface ActivityType {
  id: number;
  codigo: string;
  nombre: string;
  puntos: number;
  activo: boolean;
  imgIcon?: string | null;
}

export type ActivitySelection =
  | { kind: 'activity'; activityType: ActivityType }
  | { kind: 'other' };

export const ACTIVITY_TYPES: ActivityType[] = [
  {
    id: 1,
    codigo: 'PREDICACION_CALLE',
    nombre: 'Predicación pública en la calle',
    puntos: 7,
    activo: true,
  },
  {
    id: 2,
    codigo: 'PREDICACION_GRUPO_PEQUENO',
    nombre: 'Predicación en un grupo pequeño',
    puntos: 7,
    activo: true,
  },
  {
    id: 3,
    codigo: 'VISITA_AMIGO_ESPERANZA',
    nombre: 'Visitar un amigo de esperanza',
    puntos: 7,
    activo: true,
  },
  {
    id: 4,
    codigo: 'REPARTIR_LITERATURAS',
    nombre: 'Repartir literaturas',
    puntos: 7,
    activo: true,
  },
  {
    id: 5,
    codigo: 'HABLAR_DE_CRISTO',
    nombre: 'Hablar de Cristo',
    puntos: 7,
    activo: true,
  },
   {
    id: 6,
    codigo: 'HABLAR_DE_CRISTO',
    nombre: 'Hablar de Cristo',
    puntos: 7,
    activo: true,
  },
   {
    id: 7,
    codigo: 'HABLAR_DE_CRISTO',
    nombre: 'Hablar de Cristo',
    puntos: 7,
    activo: true,
  },
   {
    id: 8,
    codigo: 'HABLAR_DE_CRISTO',
    nombre: 'Hablar de Cristo',
    puntos: 7,
    activo: true,
  },
   {
    id: 9,
    codigo: 'HABLAR_DE_CRISTO',
    nombre: 'Hablar de Cristo',
    puntos: 7,
    activo: true,
  },

];
