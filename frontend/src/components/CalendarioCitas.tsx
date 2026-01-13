import React, { useState, useEffect, useMemo } from 'react';
import { Calendar, dateFnsLocalizer, Views } from 'react-big-calendar';
import type { View } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay } from 'date-fns';
import { es } from 'date-fns/locale';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { getCitas, getEstadisticas, type Cita, type Estadisticas } from '../api';
import { 
  Calendar as CalendarIcon, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  Clock,
  User,
  Phone,
  Mail,
  Car,
  CreditCard,
  MapPin,
  X
} from 'lucide-react';

const locales = {
  'es': es,
};

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: () => startOfWeek(new Date(), { locale: es }),
  getDay,
  locales,
});

const messages = {
  allDay: 'Todo el día',
  previous: 'Anterior',
  next: 'Siguiente',
  today: 'Hoy',
  month: 'Mes',
  week: 'Semana',
  day: 'Día',
  agenda: 'Agenda',
  date: 'Fecha',
  time: 'Hora',
  event: 'Cita',
  noEventsInRange: 'No hay citas en este rango',
  showMore: (total: number) => `+ Ver más (${total})`,
};

interface CalendarEvent {
  id: number;
  title: string;
  start: Date;
  end: Date;
  resource: Cita;
}

const CalendarioCitas: React.FC = () => {
  const [citas, setCitas] = useState<Cita[]>([]);
  const [estadisticas, setEstadisticas] = useState<Estadisticas | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedCita, setSelectedCita] = useState<Cita | null>(null);
  const [view, setView] = useState<View>(Views.MONTH);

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

  const events: CalendarEvent[] = useMemo(() => {
    return citas.map((cita) => {
      const [hours, minutes] = cita.hora.split(':');
      const citaDate = new Date(cita.fecha);
      const startDate = new Date(citaDate.setHours(parseInt(hours), parseInt(minutes)));
      const endDate = new Date(startDate.getTime() + 60 * 60 * 1000); // 1 hora de duración

      return {
        id: cita.id,
        title: `${cita.cliente_nombre} - ${cita.vehiculo}`,
        start: startDate,
        end: endDate,
        resource: cita,
      };
    });
  }, [citas]);

  const eventStyleGetter = (event: CalendarEvent) => {
    const estado = event.resource.estado;
    let backgroundColor = '#808080';
    
    switch (estado) {
      case 'pendiente':
        backgroundColor = '#ff9800';
        break;
      case 'confirmada':
        backgroundColor = '#4caf50';
        break;
      case 'cancelada':
        backgroundColor = '#f44336';
        break;
      case 'completada':
        backgroundColor = '#2196f3';
        break;
    }

    return {
      style: {
        backgroundColor,
        borderRadius: '4px',
        opacity: 0.9,
        color: 'white',
        border: 'none',
        display: 'block',
        fontSize: '13px',
        padding: '2px 4px',
      },
    };
  };

  const handleSelectEvent = (event: CalendarEvent) => {
    setSelectedCita(event.resource);
  };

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
    return <div className="loading">Cargando calendario...</div>;
  }

  return (
    <div className="calendario-citas">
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

      {/* Calendario */}
      <div className="calendar-container">
        <Calendar
          localizer={localizer}
          events={events}
          startAccessor="start"
          endAccessor="end"
          style={{ height: 600 }}
          messages={messages}
          culture="es"
          eventPropGetter={eventStyleGetter}
          onSelectEvent={handleSelectEvent}
          view={view}
          onView={setView}
          views={[Views.MONTH, Views.WEEK, Views.DAY, Views.AGENDA]}
        />
      </div>

      {/* Modal de Detalles de Cita */}
      {selectedCita && (
        <>
          <div className="modal-overlay" onClick={() => setSelectedCita(null)} />
          <div className="modal-cita">
            <div className="modal-header">
              <h3>Detalles de la Cita</h3>
              <button className="close-btn" onClick={() => setSelectedCita(null)}>
                <X size={24} />
              </button>
            </div>

            <div className="modal-body">
              <div className="cita-status">
                {getEstadoBadge(selectedCita.estado)}
                <span className="cita-id">Cita #{selectedCita.id}</span>
              </div>

              <div className="cita-info-grid">
                <div className="info-section">
                  <h4>Información del Cliente</h4>
                  <div className="info-row">
                    <User size={18} />
                    <div>
                      <strong>Nombre:</strong> {selectedCita.cliente_nombre}
                    </div>
                  </div>
                  <div className="info-row">
                    <Phone size={18} />
                    <div>
                      <strong>Teléfono:</strong> {selectedCita.cliente_telefono}
                    </div>
                  </div>
                  <div className="info-row">
                    <Mail size={18} />
                    <div>
                      <strong>Email:</strong> {selectedCita.cliente_email}
                    </div>
                  </div>
                  {selectedCita.cliente_cedula && (
                    <div className="info-row">
                      <CreditCard size={18} />
                      <div>
                        <strong>Cédula:</strong> {selectedCita.cliente_cedula}
                      </div>
                    </div>
                  )}
                </div>

                <div className="info-section">
                  <h4>Detalles de la Cita</h4>
                  <div className="info-row">
                    <CalendarIcon size={18} />
                    <div>
                      <strong>Fecha:</strong> {format(new Date(selectedCita.fecha), 'dd/MM/yyyy', { locale: es })}
                    </div>
                  </div>
                  <div className="info-row">
                    <Clock size={18} />
                    <div>
                      <strong>Hora:</strong> {selectedCita.hora}
                    </div>
                  </div>
                  <div className="info-row">
                    <Car size={18} />
                    <div>
                      <strong>Vehículo:</strong> {selectedCita.vehiculo}
                    </div>
                  </div>
                  {selectedCita.vendedor_nombre && (
                    <div className="info-row">
                      <User size={18} />
                      <div>
                        <strong>Vendedor:</strong> {selectedCita.vendedor_nombre}
                        {selectedCita.vendedor_team && (
                          <span className="badge badge-blue" style={{ marginLeft: '8px' }}>
                            {selectedCita.vendedor_team}
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {selectedCita.detalles && (
                <div className="info-section">
                  <h4>Detalles Adicionales</h4>
                  <p style={{ color: 'var(--color-text-secondary)', lineHeight: '1.6' }}>
                    {selectedCita.detalles}
                  </p>
                </div>
              )}

              {selectedCita.codigo_verificacion && (
                <div className="info-section">
                  <h4>Código de Verificación</h4>
                  <div style={{ 
                    background: 'var(--color-bg-secondary)', 
                    padding: '16px', 
                    borderRadius: 'var(--radius)',
                    textAlign: 'center',
                    fontSize: '24px',
                    fontWeight: 'bold',
                    letterSpacing: '4px',
                    fontFamily: 'monospace'
                  }}>
                    {selectedCita.codigo_verificacion}
                  </div>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default CalendarioCitas;
