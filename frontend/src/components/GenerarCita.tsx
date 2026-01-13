import React, { useState } from 'react';
import { createCita, type NuevaCita } from '../api';
import { Calendar, Clock, User, Phone, Mail, Car, FileText, Send, CreditCard } from 'lucide-react';

const GenerarCita: React.FC = () => {
  const [formData, setFormData] = useState<NuevaCita>({
    cliente_nombre: '',
    cliente_cedula: '',
    cliente_email: '',
    cliente_telefono: '',
    fecha: '',
    hora: '',
    tipo_servicio: '',
    vehiculo_interes: '',
    notas: '',
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      const response = await createCita(formData);
      setSuccess(true);
      alert(`Cita creada exitosamente. ${response.data.email_enviado ? 'Se ha enviado un código al correo del cliente.' : 'No se pudo enviar el email.'}`);
      
      // Limpiar formulario
      setFormData({
        cliente_nombre: '',
        cliente_cedula: '',
        cliente_email: '',
        cliente_telefono: '',
        fecha: '',
        hora: '',
        tipo_servicio: '',
        vehiculo_interes: '',
        notas: '',
      });
    } catch (err: any) {
      setError(err.response?.data?.error || 'Error al crear la cita');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="generar-cita">
      <div className="form-container">
        <h2>Nueva Cita</h2>
        <p className="form-description">
          Complete el formulario para agendar una cita. Se enviará un código de verificación al correo del cliente.
        </p>

        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">Cita creada exitosamente</div>}

        <form onSubmit={handleSubmit} className="cita-form">
          <div className="form-section">
            <h3>Información del Cliente</h3>
            
            <div className="form-group">
              <label htmlFor="cliente_nombre">
                <User size={18} />
                Nombre Completo *
              </label>
              <input
                type="text"
                id="cliente_nombre"
                name="cliente_nombre"
                value={formData.cliente_nombre}
                onChange={handleChange}
                required
                placeholder="Juan Pérez"
              />
            </div>

            <div className="form-group">
              <label htmlFor="cliente_cedula">
                <CreditCard size={18} />
                Cédula *
              </label>
              <input
                type="text"
                id="cliente_cedula"
                name="cliente_cedula"
                value={formData.cliente_cedula}
                onChange={handleChange}
                required
                placeholder="V-12345678"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="cliente_email">
                  <Mail size={18} />
                  Correo Electrónico *
                </label>
                <input
                  type="email"
                  id="cliente_email"
                  name="cliente_email"
                  value={formData.cliente_email}
                  onChange={handleChange}
                  required
                  placeholder="cliente@email.com"
                />
              </div>

              <div className="form-group">
                <label htmlFor="cliente_telefono">
                  <Phone size={18} />
                  Teléfono *
                </label>
                <input
                  type="tel"
                  id="cliente_telefono"
                  name="cliente_telefono"
                  value={formData.cliente_telefono}
                  onChange={handleChange}
                  required
                  placeholder="+1 234 567 8900"
                />
              </div>
            </div>
          </div>

          <div className="form-section">
            <h3>Detalles de la Cita</h3>
            
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="fecha">
                  <Calendar size={18} />
                  Fecha *
                </label>
                <input
                  type="date"
                  id="fecha"
                  name="fecha"
                  value={formData.fecha}
                  onChange={handleChange}
                  required
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>

              <div className="form-group">
                <label htmlFor="hora">
                  <Clock size={18} />
                  Hora *
                </label>
                <input
                  type="time"
                  id="hora"
                  name="hora"
                  value={formData.hora}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="tipo_servicio">
                <FileText size={18} />
                Tipo de Servicio *
              </label>
              <select
                id="tipo_servicio"
                name="tipo_servicio"
                value={formData.tipo_servicio}
                onChange={handleChange}
                required
              >
                <option value="">Seleccione un servicio</option>
                <option value="Compra de vehículo nuevo">Compra de vehículo nuevo</option>
                <option value="Compra de vehículo usado">Compra de vehículo usado</option>
                <option value="Test drive">Test drive</option>
                <option value="Cotización">Cotización</option>
                <option value="Servicio postventa">Servicio postventa</option>
                <option value="Mantenimiento">Mantenimiento</option>
                <option value="Otro">Otro</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="vehiculo_interes">
                <Car size={18} />
                Vehículo de Interés
              </label>
              <input
                type="text"
                id="vehiculo_interes"
                name="vehiculo_interes"
                value={formData.vehiculo_interes}
                onChange={handleChange}
                placeholder="Ej: Toyota Corolla 2024"
              />
            </div>

            <div className="form-group">
              <label htmlFor="notas">
                <FileText size={18} />
                Notas Adicionales
              </label>
              <textarea
                id="notas"
                name="notas"
                value={formData.notas}
                onChange={handleChange}
                rows={4}
                placeholder="Información adicional sobre la cita..."
              />
            </div>
          </div>

          <button type="submit" className="btn-primary btn-large" disabled={loading}>
            <Send size={20} />
            {loading ? 'Creando cita...' : 'Crear Cita'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default GenerarCita;
