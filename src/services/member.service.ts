import type { Member } from '@/src/types/member';
import { SessionService } from './session.service';

const API_URL = 'https://portex-2scu.onrender.com/miembros';

function isMember(value: unknown): value is Member {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const member = value as Record<string, unknown>;
  return (
    typeof member.id === 'number' &&
    typeof member.usuarioId === 'string' &&
    typeof member.nombres === 'string' &&
    typeof member.apellidos === 'string' &&
    typeof member.email === 'string' &&
    typeof member.telefono === 'string' &&
    typeof member.perfil === 'string' &&
    (typeof member.idGrupoPequeno === 'number' || member.idGrupoPequeno === null) &&
    (typeof member.idAnciano === 'number' || member.idAnciano === null) &&
    typeof member.fechaCreacion === 'string' &&
    typeof member.fechaActualizacion === 'string'
  );
}

export const MemberService = {
  getByUserId: async (usuarioId: string): Promise<Member> => {
    const token = await SessionService.getToken();
    if (!token) {
      throw new Error('No hay una sesión autenticada para consultar el perfil del miembro.');
    }

    const headers = await SessionService.getAuthHeaders();
    const response = await fetch(`${API_URL}/${encodeURIComponent(usuarioId)}`, { headers });
      console.log('Error al consultar el perfil del miembro. Código de estado:', response.status);

    if (!response.ok) {
      const message = (await response.text()).trim();
      throw new Error(message || 'No se pudo consultar la información del miembro.');
    }

    const payload: unknown = await response.json();
    if (!isMember(payload)) {
      throw new Error('La respuesta del miembro no tiene un formato válido.');
    }

    return payload;
  },
};
