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
