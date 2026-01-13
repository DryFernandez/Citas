import React, { useState, useEffect } from 'react';
import { getTeams, getTeamEstadisticas, createTeam, updateTeam, deleteTeam, type Team, type TeamEstadisticas } from '../api';
import { Users, TrendingUp, Plus, Edit2, Trash2, X, Award, Target, CheckCircle, Clock, XCircle } from 'lucide-react';

const GestionTeams: React.FC = () => {
  const [teams, setTeams] = useState<Team[]>([]);
  const [selectedTeam, setSelectedTeam] = useState<number | null>(null);
  const [teamStats, setTeamStats] = useState<TeamEstadisticas | null>(null);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ nombre: '', descripcion: '' });
  const [editingTeam, setEditingTeam] = useState<Team | null>(null);

  useEffect(() => {
    cargarTeams();
  }, []);

  useEffect(() => {
    if (selectedTeam) {
      cargarEstadisticas(selectedTeam);
    }
  }, [selectedTeam]);

  const cargarTeams = async () => {
    try {
      const response = await getTeams();
      setTeams(response.data);
    } catch (error) {
      console.error('Error cargando teams:', error);
    }
  };

  const cargarEstadisticas = async (teamId: number) => {
    setLoading(true);
    try {
      const response = await getTeamEstadisticas(teamId);
      setTeamStats(response.data);
    } catch (error) {
      console.error('Error cargando estadísticas:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingTeam) {
        await updateTeam(editingTeam.id, formData);
      } else {
        await createTeam(formData);
      }
      setShowForm(false);
      setFormData({ nombre: '', descripcion: '' });
      setEditingTeam(null);
      cargarTeams();
    } catch (error: any) {
      alert(error.response?.data?.error || 'Error al guardar el equipo');
    }
  };

  const handleEdit = (team: Team) => {
    setEditingTeam(team);
    setFormData({ nombre: team.nombre, descripcion: team.descripcion || '' });
    setShowForm(true);
  };

  const handleDelete = async (teamId: number) => {
    if (!confirm('¿Está seguro de eliminar este equipo?')) return;
    
    try {
      await deleteTeam(teamId);
      cargarTeams();
      if (selectedTeam === teamId) {
        setSelectedTeam(null);
        setTeamStats(null);
      }
    } catch (error: any) {
      alert(error.response?.data?.error || 'Error al eliminar el equipo');
    }
  };

  return (
    <div className="gestion-teams">
      <div className="usuarios-header">
        <h2>
          <Users size={24} />
          Gestión de Equipos
        </h2>
        <button className="btn-primary" onClick={() => { setShowForm(true); setEditingTeam(null); setFormData({ nombre: '', descripcion: '' }); }}>
          <Plus size={20} />
          Nuevo Equipo
        </button>
      </div>

      {showForm && (
        <div className="form-container" style={{ marginBottom: '32px' }}>
          <div className="form-header">
            <h3>{editingTeam ? 'Editar Equipo' : 'Nuevo Equipo'}</h3>
            <button className="close-btn" onClick={() => { setShowForm(false); setEditingTeam(null); }}>
              <X size={20} />
            </button>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Nombre del Equipo *</label>
              <input
                type="text"
                value={formData.nombre}
                onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                required
                placeholder="Ej: Equipo Ventas Norte"
              />
            </div>
            <div className="form-group">
              <label>Descripción</label>
              <textarea
                value={formData.descripcion}
                onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                placeholder="Descripción del equipo..."
                rows={3}
              />
            </div>
            <div className="form-actions">
              <button type="submit" className="btn-primary">
                {editingTeam ? 'Actualizar' : 'Crear'} Equipo
              </button>
              <button type="button" className="btn-secondary" onClick={() => { setShowForm(false); setEditingTeam(null); }}>
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: selectedTeam ? '1fr 2fr' : '1fr', gap: '24px' }}>
        {/* Lista de equipos */}
        <div>
          <h3 style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Award size={20} />
            Equipos
          </h3>
          {teams.length === 0 ? (
            <div className="no-data">No hay equipos creados</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {teams.map((team) => (
                <div
                  key={team.id}
                  className={`stat-card ${selectedTeam === team.id ? 'active' : ''}`}
                  style={{
                    cursor: 'pointer',
                    border: selectedTeam === team.id ? '2px solid var(--color-primary)' : undefined,
                  }}
                  onClick={() => setSelectedTeam(team.id)}
                >
                  <div style={{ flex: 1 }}>
                    <h4 style={{ marginBottom: '4px' }}>{team.nombre}</h4>
                    <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>
                      {team.num_vendedores} vendedor{team.num_vendedores !== 1 ? 'es' : ''}
                    </p>
                    {team.descripcion && (
                      <p style={{ fontSize: '12px', color: 'var(--color-text-tertiary)', marginTop: '8px' }}>
                        {team.descripcion}
                      </p>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      className="btn-icon"
                      onClick={(e) => { e.stopPropagation(); handleEdit(team); }}
                      title="Editar"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button
                      className="btn-icon"
                      onClick={(e) => { e.stopPropagation(); handleDelete(team.id); }}
                      title="Eliminar"
                      style={{ color: 'var(--color-error)' }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Estadísticas del equipo seleccionado */}
        {selectedTeam && (
          <div>
            {loading ? (
              <div className="loading">Cargando estadísticas...</div>
            ) : teamStats ? (
              <div>
                <h3 style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <TrendingUp size={20} />
                  Estadísticas: {teamStats.team.nombre}
                </h3>

                {/* Estadísticas generales del equipo */}
                <div className="stats-grid" style={{ marginBottom: '24px' }}>
                  <div className="stat-card">
                    <div className="stat-icon green">
                      <CheckCircle size={24} />
                    </div>
                    <div>
                      <div className="stat-label">Confirmadas</div>
                      <div className="stat-value">{teamStats.total_confirmadas}</div>
                    </div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-icon yellow">
                      <Clock size={24} />
                    </div>
                    <div>
                      <div className="stat-label">Pendientes</div>
                      <div className="stat-value">{teamStats.total_pendientes}</div>
                    </div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-icon red">
                      <XCircle size={24} />
                    </div>
                    <div>
                      <div className="stat-label">Canceladas</div>
                      <div className="stat-value">{teamStats.total_canceladas}</div>
                    </div>
                  </div>
                </div>

                {/* Estadísticas por vendedor */}
                <h4 style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Target size={18} />
                  Desempeño por Vendedor
                </h4>
                {teamStats.vendedores.length === 0 ? (
                  <div className="no-data">No hay vendedores en este equipo</div>
                ) : (
                  <div className="usuarios-table">
                    <table>
                      <thead>
                        <tr>
                          <th>Vendedor</th>
                          <th style={{ textAlign: 'center' }}>Total</th>
                          <th style={{ textAlign: 'center' }}>Confirmadas</th>
                          <th style={{ textAlign: 'center' }}>Pendientes</th>
                          <th style={{ textAlign: 'center' }}>Canceladas</th>
                          <th style={{ textAlign: 'center' }}>Tasa Éxito</th>
                        </tr>
                      </thead>
                      <tbody>
                        {teamStats.vendedores
                          .sort((a, b) => b.confirmadas - a.confirmadas)
                          .map((vendedor) => {
                            const tasaExito = vendedor.total_citas > 0
                              ? Math.round((vendedor.confirmadas / vendedor.total_citas) * 100)
                              : 0;
                            return (
                              <tr key={vendedor.vendedor_id}>
                                <td>
                                  <strong>{vendedor.vendedor_nombre}</strong>
                                </td>
                                <td style={{ textAlign: 'center' }}>
                                  <span className="badge badge-blue">{vendedor.total_citas}</span>
                                </td>
                                <td style={{ textAlign: 'center' }}>
                                  <span className="badge badge-green">{vendedor.confirmadas}</span>
                                </td>
                                <td style={{ textAlign: 'center' }}>
                                  <span className="badge badge-yellow">{vendedor.pendientes}</span>
                                </td>
                                <td style={{ textAlign: 'center' }}>
                                  <span className="badge badge-red">{vendedor.canceladas}</span>
                                </td>
                                <td style={{ textAlign: 'center' }}>
                                  <strong style={{
                                    color: tasaExito >= 70 ? 'var(--color-success)' :
                                           tasaExito >= 50 ? 'var(--color-warning)' : 'var(--color-error)'
                                  }}>
                                    {tasaExito}%
                                  </strong>
                                </td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
};

export default GestionTeams;
