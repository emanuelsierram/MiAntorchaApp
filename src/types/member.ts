export const profileLabels = {
  MIEMBRO: 'Miembro',
  DIRECTOR_GP: 'Director de Grupo',
  LIDER: 'Lider',
  VISITA: 'Visita',
} as const;

export type MemberProfile = keyof typeof profileLabels;

export const memberProfiles = Object.keys(profileLabels) as MemberProfile[];

export function getProfileLabel(profile: string): string {
  return Object.prototype.hasOwnProperty.call(profileLabels, profile)
    ? profileLabels[profile as MemberProfile]
    : profile;
}

export interface Member {
  id: number;
  usuarioId: string;
  nombres: string;
  apellidos: string;
  email: string;
  telefono: string;
  perfil: string;
  idGrupoPequeno: number | null;
  idAnciano: number | null;
  fechaCreacion: string;
  fechaActualizacion: string;
}

export interface UpdateMemberRequest {
  nombres: string;
  apellidos: string;
  email: string;
  telefono: string;
  perfil: MemberProfile;
}

export interface CreateMemberRequest extends UpdateMemberRequest {
  contrasena: string;
}
