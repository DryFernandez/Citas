import React, { useState } from 'react';
import { verificarCodigo, confirmarCita, cancelarCita, type Cita } from '../api';
import { Search, CheckCircle, XCircle, Calendar, Clock, User, Phone, Mail, Car } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const VerificarCita: React.FC = () => {
  const [codigo, setCodigo] = useState('');
  const [cita, setCita] = useState<Cita | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const handleVerificar = async () => {
    if (codigo.length !== 6) {
      setError('El código debe tener 6 dígitos');
      return;
    }

    setLoading(true);
    setError('');
    setCita(null);

    try {
      const response = await verificarCodigo(codigo);
      setCita(response.data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Código inválido');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmar = async () => {
    if (!cita) return;

    setActionLoading(true);
    try {
      await confirmarCita(cita.id);
      alert('Cita confirmada exitosamente');
      setCita({ ...cita, estado: 'confirmada' });
    } catch (err: any) {
      alert(err.response?.data?.error || 'Error al confirmar la cita');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancelar = async () => {
    if (!cita) return;

    if (!confirm('¿Está seguro de cancelar esta cita?')) return;

    setActionLoading(true);
    try {
      await cancelarCita(cita.id);
      alert('Cita cancelada exitosamente');
      setCita({ ...cita, estado: 'cancelada' });
    } catch (err: any) {
      alert(err.response?.data?.error || 'Error al cancelar la cita');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="verificar-cita">
      <div className="verificar-container">
        <h2>Verificar Cita</h2>
        <p className="form-description">
          Ingrese el código de 6 dígitos que el cliente recibió por correo electrónico.
        </p>

        <div className="codigo-input-group">
          <input
            type="text"
            value={codigo}
            onChange={(e) => {
              const value = e.target.value.replace(/\D/g, '').slice(0, 6);
              setCodigo(value);
            }}
            placeholder="000000"
            maxLength={6}
            className="codigo-input"
          />
          <button
            onClick={handleVerificar}
            className="btn-primary"
            disabled={loading || codigo.length !== 6}
          >
            <Search size={20} />
            {loading ? 'Verificando...' : 'Verificar'}
          </button>
        </div>

        {error && <div className="error-message">{error}</div>}

        {cita && (
          <div className="cita-detalle">
            <div className="cita-header">
              <h3>Información de la Cita</h3>
              <span className={`badge badge-${cita.estado === 'pendiente' ? 'yellow' : cita.estado === 'confirmada' ? 'green' : 'red'}`}>
                {cita.estado.toUpperCase()}
              </span>
            </div>

            <div className="cita-info-grid">
              <div className="info-section">
                <h4>Cliente</h4>
                <div className="info-row">
                  <User size={18} />
                  <span>{cita.cliente_nombre}</span>
                </div>
                <div className="info-row">
                  <Mail size={18} />
                  <span>{cita.cliente_email}</span>
                </div>
                <div className="info-row">
                  <Phone size={18} />
                  <span>{cita.cliente_telefono}</span>
                </div>
              </div>

              <div className="info-section">
                <h4>Fecha y Hora</h4>
                <div className="info-row">
                  <Calendar size={18} />
                  <span>{format(new Date(cita.fecha), 'dd MMMM yyyy', { locale: es })}</span>
                </div>
                <div className="info-row">
                  <Clock size={18} />
                  <span>{cita.hora}</span>
                </div>
              </div>

              <div className="info-section">
                <h4>Detalles del Servicio</h4>
                <div className="info-row">
                  <span><strong>Servicio:</strong> {cita.tipo_servicio}</span>
                </div>
                {cita.vehiculo_interes && (
                  <div className="info-row">
                    <Car size={18} />
                    <span>{cita.vehiculo_interes}</span>
                  </div>
                )}
                {cita.notas && (
                  <div className="info-row">
                    <span><strong>Notas:</strong> {cita.notas}</span>
                  </div>
                )}
              </div>

              <div className="info-section">
                <h4>Vendedor</h4>
                <div className="info-row">
                  <User size={18} />
                  <span>{cita.vendedor_nombre}</span>
                </div>
              </div>
            </div>

            {cita.estado === 'pendiente' && (
              <div className="action-buttons">
                <button
                  onClick={handleConfirmar}
                  className="btn-success"
                  disabled={actionLoading}
                >
                  <CheckCircle size={20} />
                  Confirmar Cita
                </button>
                <button
                  onClick={handleCancelar}
                  className="btn-danger"
                  disabled={actionLoading}
                >
                  <XCircle size={20} />
                  Cancelar Cita
                </button>
              </div>
            )}

            {cita.estado !== 'pendiente' && (
              <div className="estado-info">
                <p>
                  Esta cita ya ha sido {cita.estado === 'confirmada' ? 'confirmada' : 'cancelada'}.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default VerificarCita;
