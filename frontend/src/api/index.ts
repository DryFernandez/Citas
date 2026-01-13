import api from './axios';

export interface Team {
  id: number;
  nombre: string;
  descripcion?: string;
  activo: boolean;
  created_at: string;
  num_vendedores: number;
}

export interface TeamEstadisticas {
  team: Team;
  total_confirmadas: number;
  total_pendientes: number;
  total_canceladas: number;
  vendedores: VendedorStats[];
}

export interface VendedorStats {
  vendedor_id: number;
  vendedor_nombre: string;
  total_citas: number;
  confirmadas: number;
  pendientes: number;
  canceladas: number;
}

export interface Usuario {
  id: number;
  nombre: string;
  email: string;
  rol: 'vendedor' | 'secretario' | 'admin';
  team_id?: number;
  team_nombre?: string;
  activo: boolean;
  created_at: string;
}

export interface LoginResponse {
  access_token: string;
  usuario: Usuario;
}

export interface Cita {
  id: number;
  vendedor_id: number;
  vendedor_nombre: string;
  vendedor_team?: string;
  cliente_nombre: string;
  cliente_cedula: string;
  cliente_email: string;
  cliente_telefono: string;
  fecha: string;
  hora: string;
  tipo_servicio: string;
  vehiculo_interes?: string;
  notas?: string;
  estado: 'pendiente' | 'confirmada' | 'cancelada' | 'completada';
  created_at: string;
  updated_at: string;
}

export interface NuevaCita {
  cliente_nombre: string;
  cliente_cedula: string;
  cliente_email: string;
  cliente_telefono: string;
  fecha: string;
  hora: string;
  tipo_servicio: string;
  vehiculo_interes?: string;
  notas?: string;
}

export interface Estadisticas {
  total: number;
  pendientes: number;
  confirmadas: number;
  canceladas: number;
}

// Auth
export const login = (email: string, password: string) =>
  api.post<LoginResponse>('/auth/login', { email, password });

export const getCurrentUser = () =>
  api.get<Usuario>('/auth/me');

export const createUser = (userData: { nombre: string; email: string; password: string; rol: string; team_id?: string }) =>
  api.post<{ message: string; usuario: Usuario }>('/auth/register', userData);

export const getUsuarios = () =>
  api.get<Usuario[]>('/auth/usuarios');

export const updateUsuario = (id: number, data: { nombre?: string; email?: string; password?: string; rol?: string; team_id?: string; activo?: boolean }) =>
  api.put<{ message: string; usuario: Usuario }>(`/auth/usuarios/${id}`, data);

export const deleteUsuario = (id: number) =>
  api.delete(`/auth/usuarios/${id}`);

// Citas
export interface FiltrosCitas {
  nombre?: string;
  cedula?: string;
  fecha_desde?: string;
  fecha_hasta?: string;
  vehiculo?: string;
  estado?: string;
}

export const getCitas = (filtros?: FiltrosCitas) => {
  const params = new URLSearchParams();
  if (filtros?.nombre) params.append('nombre', filtros.nombre);
  if (filtros?.cedula) params.append('cedula', filtros.cedula);
  if (filtros?.fecha_desde) params.append('fecha_desde', filtros.fecha_desde);
  if (filtros?.fecha_hasta) params.append('fecha_hasta', filtros.fecha_hasta);
  if (filtros?.vehiculo) params.append('vehiculo', filtros.vehiculo);
  if (filtros?.estado) params.append('estado', filtros.estado);
  
  return api.get<Cita[]>(`/citas?${params.toString()}`);
};

export const createCita = (citaData: NuevaCita) =>
  api.post<{ message: string; cita: Cita; email_enviado: boolean }>('/citas', citaData);

export const verificarCodigo = (codigo: string) =>
  api.get<Cita>(`/citas/verificar/${codigo}`);

export const confirmarCita = (id: number) =>
  api.put<{ message: string; cita: Cita }>(`/citas/${id}/confirmar`);

export const cancelarCita = (id: number) =>
  api.put<{ message: string; cita: Cita }>(`/citas/${id}/cancelar`);

export const updateCita = (id: number, data: Partial<NuevaCita>) =>
  api.put<{ message: string; cita: Cita }>(`/citas/${id}`, data);

export const deleteCita = (id: number) =>
  api.delete(`/citas/${id}`);

export const getEstadisticas = () =>
  api.get<Estadisticas>('/citas/estadisticas');

// Teams
export const getTeams = () =>
  api.get<Team[]>('/teams');

export const getTeam = (id: number) =>
  api.get<Team & { vendedores: Usuario[]; citas_confirmadas: number }>(`/teams/${id}`);

export const getTeamEstadisticas = (id: number) =>
  api.get<TeamEstadisticas>(`/teams/${id}/estadisticas`);

export const getTeamsRanking = () =>
  api.get<Array<{ team_id: number; team_nombre: string; citas_confirmadas: number; num_vendedores: number }>>('/teams/ranking');

export const createTeam = (teamData: { nombre: string; descripcion?: string }) =>
  api.post<{ message: string; team: Team }>('/teams', teamData);

export const updateTeam = (id: number, data: Partial<Team>) =>
  api.put<{ message: string; team: Team }>(`/teams/${id}`, data);

export const deleteTeam = (id: number) =>
  api.delete(`/teams/${id}`);
