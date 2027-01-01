import type { CreateMemberRequest, Member, UpdateMemberRequest } from '@/src/types/member';
import { SessionService } from './session.service';

const API_URL = 'https://portex-2scu.onrender.com/miembros';
let cachedMember: Member | null = null;
let cachedMemberUserId: string | null = null;
let memberRequest: { userId: string; promise: Promise<Member> } | null = null;
let memberCacheRevision = 0;

function clearMemberCache() {
  memberCacheRevision += 1;
  cachedMember = null;
  cachedMemberUserId = null;
  memberRequest = null;
}

function updateCachedMember(memberId: number, updates: UpdateMemberRequest) {
  memberCacheRevision += 1;
  memberRequest = null;

  if (cachedMember?.id === memberId) {
    cachedMember = { ...cachedMember, ...updates };
  }
}

SessionService.onTokenClearing(clearMemberCache);
SessionService.onTokenSaved(clearMemberCache);

async function getErrorMessage(response: Response, fallback: string): Promise<string> {
  const message = (await response.text()).trim();
  return message || fallback;
}

async function getRequiredAuthHeaders(): Promise<HeadersInit> {
  const token = await SessionService.getToken();
  if (!token) {
    throw new Error('No hay una sesión autenticada para gestionar el perfil del miembro.');
  }

  return SessionService.getAuthHeaders();
}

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
  register: async (member: CreateMemberRequest): Promise<void> => {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(member),
    });

    if (!response.ok) {
      throw new Error(await getErrorMessage(response, 'No se pudo registrar el miembro.'));
    }
  },

  getByUserId: async (usuarioId: string): Promise<Member> => {
    if (cachedMember && cachedMemberUserId === usuarioId) {
      return { ...cachedMember };
    }

    if (memberRequest?.userId === usuarioId) {
      return memberRequest.promise;
    }

    const cacheRevision = memberCacheRevision;
    console.info('[MemberService] Consultando información del miembro.');
    const request = (async () => {
      const headers = await getRequiredAuthHeaders();
      const response = await fetch(`${API_URL}/${encodeURIComponent(usuarioId)}`, { headers });

      if (!response.ok) {
        throw new Error(await getErrorMessage(response, 'No se pudo consultar la información del miembro.'));
      }

      const payload: unknown = await response.json();
      if (!isMember(payload)) {
        throw new Error('La respuesta del miembro no tiene un formato válido.');
      }

      return payload;
    })();

    memberRequest = { userId: usuarioId, promise: request };

    try {
      const member = await request;
      if (cacheRevision === memberCacheRevision) {
        cachedMember = member;
        cachedMemberUserId = usuarioId;
      }
      return { ...member };
    } finally {
      if (memberRequest?.promise === request) {
        memberRequest = null;
      }
    }
  },

  updateById: async (memberId: number, member: UpdateMemberRequest): Promise<void> => {
    if (!Number.isSafeInteger(memberId) || memberId < 1) {
      throw new Error('El identificador del miembro no es válido.');
    }

    const headers = await getRequiredAuthHeaders();
    const response = await fetch(`${API_URL}/${memberId}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(member),
    });

    if (!response.ok) {
      throw new Error(await getErrorMessage(response, 'No se pudo actualizar la información del miembro.'));
    }

    updateCachedMember(memberId, member);
  },

  deleteById: async (memberId: number): Promise<void> => {
    if (!Number.isSafeInteger(memberId) || memberId < 1) {
      throw new Error('El identificador del miembro no es válido.');
    }

    const headers = await getRequiredAuthHeaders();
    const response = await fetch(`${API_URL}/${memberId}`, {
      method: 'DELETE',
      headers,
    });

    if (!response.ok) {
      throw new Error(await getErrorMessage(response, 'No se pudo eliminar el miembro.'));
    }

    clearMemberCache();
  },
};
