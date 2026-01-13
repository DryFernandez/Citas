import React, { useState, useEffect } from 'react';
import { getCitas, getEstadisticas, type Cita, type Estadisticas } from '../api';
import { Calendar as CalendarIcon, Clock, User, Phone, Mail, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const DashboardHome: React.FC = () => {
  const [citas, setCitas] = useState<Cita[]>([]);
  const [estadisticas, setEstadisticas] = useState<Estadisticas | null>(null);
  const [loading, setLoading] = useState(true);
  const [filtroEstado, setFiltroEstado] = useState<string>('todas');

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      const [citasRes, estadisticasRes] = await Promise.all([
        getCitas(),
        getEstadisticas(),
      ]);
      setCitas(citasRes.data);
      setEstadisticas(estadisticasRes.data);
    } catch (error) {
      console.error('Error cargando datos:', error);
    } finally {
      setLoading(false);
    }
  };

  const citasFiltradas = citas.filter((cita) => {
    if (filtroEstado === 'todas') return true;
    return cita.estado === filtroEstado;
  });

  const getEstadoBadge = (estado: string) => {
    const badges = {
      pendiente: { color: 'yellow', icon: <AlertCircle size={16} />, text: 'Pendiente' },
      confirmada: { color: 'green', icon: <CheckCircle size={16} />, text: 'Confirmada' },
      cancelada: { color: 'red', icon: <XCircle size={16} />, text: 'Cancelada' },
      completada: { color: 'blue', icon: <CheckCircle size={16} />, text: 'Completada' },
    };
    const badge = badges[estado as keyof typeof badges];
    return (
      <span className={`badge badge-${badge.color}`}>
        {badge.icon}
        {badge.text}
      </span>
    );
  };

  if (loading) {
    return <div className="loading">Cargando...</div>;
  }

  return (
    <div className="dashboard-home">
      {/* Estadísticas */}
      {estadisticas && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon blue">
              <CalendarIcon size={24} />
            </div>
            <div className="stat-info">
              <p className="stat-label">Total Citas</p>
              <p className="stat-value">{estadisticas.total}</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon yellow">
              <AlertCircle size={24} />
            </div>
            <div className="stat-info">
              <p className="stat-label">Pendientes</p>
              <p className="stat-value">{estadisticas.pendientes}</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon green">
              <CheckCircle size={24} />
            </div>
            <div className="stat-info">
              <p className="stat-label">Confirmadas</p>
              <p className="stat-value">{estadisticas.confirmadas}</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon red">
              <XCircle size={24} />
            </div>
            <div className="stat-info">
              <p className="stat-label">Canceladas</p>
              <p className="stat-value">{estadisticas.canceladas}</p>
            </div>
          </div>
        </div>
      )}

      {/* Filtros */}
      <div className="filters">
        <button
          className={`filter-btn ${filtroEstado === 'todas' ? 'active' : ''}`}
          onClick={() => setFiltroEstado('todas')}
        >
          Todas
        </button>
        <button
          className={`filter-btn ${filtroEstado === 'pendiente' ? 'active' : ''}`}
          onClick={() => setFiltroEstado('pendiente')}
        >
          Pendientes
        </button>
        <button
          className={`filter-btn ${filtroEstado === 'confirmada' ? 'active' : ''}`}
          onClick={() => setFiltroEstado('confirmada')}
        >
          Confirmadas
        </button>
        <button
          className={`filter-btn ${filtroEstado === 'cancelada' ? 'active' : ''}`}
          onClick={() => setFiltroEstado('cancelada')}
        >
          Canceladas
        </button>
      </div>

      {/* Lista de Citas */}
      <div className="citas-list">
        <h2>Citas ({citasFiltradas.length})</h2>
        {citasFiltradas.length === 0 ? (
          <p className="no-data">No hay citas para mostrar</p>
        ) : (
          <div className="citas-grid">
            {citasFiltradas.map((cita) => (
              <div key={cita.id} className="cita-card">
                <div className="cita-header">
                  <h3>{cita.cliente_nombre}</h3>
                  {getEstadoBadge(cita.estado)}
                </div>

                <div className="cita-info">
                  <div className="info-row">
                    <CalendarIcon size={16} />
                    <span>{format(new Date(cita.fecha), 'dd MMMM yyyy', { locale: es })}</span>
                  </div>
                  <div className="info-row">
                    <Clock size={16} />
                    <span>{cita.hora}</span>
                  </div>
                  <div className="info-row">
                    <User size={16} />
                    <span>{cita.vendedor_nombre}</span>
                  </div>
                  <div className="info-row">
                    <Phone size={16} />
                    <span>{cita.cliente_telefono}</span>
                  </div>
                  <div className="info-row">
                    <Mail size={16} />
                    <span>{cita.cliente_email}</span>
                  </div>
                </div>

                <div className="cita-details">
                  <p><strong>Servicio:</strong> {cita.tipo_servicio}</p>
                  {cita.vehiculo_interes && (
                    <p><strong>Vehículo:</strong> {cita.vehiculo_interes}</p>
                  )}
                  {cita.notas && (
                    <p><strong>Notas:</strong> {cita.notas}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardHome;
