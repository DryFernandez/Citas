import React, { useState, useEffect } from 'react';
import { getUsuarios, createUser, updateUsuario, deleteUsuario, getTeams, type Usuario, type Team } from '../api';
import { Users, Plus, Edit2, Trash2, Save, X } from 'lucide-react';

const GestionUsuarios: React.FC = () => {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState<Usuario | null>(null);
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    password: '',
    rol: 'vendedor',
    team_id: '',
  });

  useEffect(() => {
    cargarUsuarios();
    cargarTeams();
  }, []);

  const cargarUsuarios = async () => {
    try {
      const response = await getUsuarios();
      setUsuarios(response.data);
    } catch (error) {
      console.error('Error cargando usuarios:', error);
    } finally {
      setLoading(false);
    }
  };

  const cargarTeams = async () => {
    try {
      const response = await getTeams();
      setTeams(response.data);
    } catch (error) {
      console.error('Error cargando teams:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (editingUser) {
        await updateUsuario(editingUser.id, formData);
        alert('Usuario actualizado exitosamente');
      } else {
        await createUser(formData);
        alert('Usuario creado exitosamente');
      }
      
      cargarUsuarios();
      resetForm();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Error al guardar el usuario');
    }
  };

  const handleEdit = (usuario: Usuario) => {
    setEditingUser(usuario);
    setFormData({
      nombre: usuario.nombre,
      email: usuario.email,
      password: '',
      rol: usuario.rol,
      team_id: usuario.team_id ? usuario.team_id.toString() : '',
    });
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('¿Está seguro de eliminar este usuario?')) return;

    try {
      await deleteUsuario(id);
      alert('Usuario eliminado exitosamente');
      cargarUsuarios();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Error al eliminar el usuario');
    }
  };

  const resetForm = () => {
    setFormData({
      nombre: '',
      email: '',
      password: '',
      rol: 'vendedor',
      team_id: '',
    });
    setEditingUser(null);
    setShowForm(false);
  };

  if (loading) {
    return <div className="loading">Cargando...</div>;
  }

  return (
    <div className="gestion-usuarios">
      <div className="usuarios-header">
        <h2>
          <Users size={24} />
          Gestión de Usuarios
        </h2>
        <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
          <Plus size={20} />
          Nuevo Usuario
        </button>
      </div>

      {showForm && (
        <div className="form-container">
          <div className="form-header">
            <h3>{editingUser ? 'Editar Usuario' : 'Nuevo Usuario'}</h3>
            <button className="close-btn" onClick={resetForm}>
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="usuario-form">
            <div className="form-group">
              <label htmlFor="nombre">Nombre Completo *</label>
              <input
                type="text"
                id="nombre"
                value={formData.nombre}
                onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Correo Electrónico *</label>
              <input
                type="email"
                id="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">
                Contraseña {editingUser && '(dejar en blanco para mantener la actual)'}
              </label>
              <input
                type="password"
                id="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required={!editingUser}
                minLength={6}
              />
            </div>

            <div className="form-group">
              <label htmlFor="rol">Rol *</label>
              <select
                id="rol"
                value={formData.rol}
                onChange={(e) => setFormData({ ...formData, rol: e.target.value })}
                required
              >
                <option value="vendedor">Vendedor</option>
                <option value="secretario">Secretario</option>
                <option value="admin">Administrador</option>
              </select>
            </div>

            {formData.rol === 'vendedor' && (
              <div className="form-group">
                <label htmlFor="team_id">Equipo</label>
                <select
                  id="team_id"
                  value={formData.team_id}
                  onChange={(e) => setFormData({ ...formData, team_id: e.target.value })}
                >
                  <option value="">Sin equipo</option>
                  {teams.map((team) => (
                    <option key={team.id} value={team.id}>
                      {team.nombre}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="form-actions">
              <button type="submit" className="btn-primary">
                <Save size={20} />
                {editingUser ? 'Actualizar' : 'Crear'} Usuario
              </button>
              <button type="button" className="btn-secondary" onClick={resetForm}>
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="usuarios-table">
        <table>
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Email</th>
              <th>Rol</th>
              <th>Equipo</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {usuarios.map((usuario) => (
              <tr key={usuario.id}>
                <td>{usuario.nombre}</td>
                <td>{usuario.email}</td>
                <td>
                  <span className={`badge badge-${usuario.rol === 'admin' ? 'blue' : usuario.rol === 'secretario' ? 'green' : 'yellow'}`}>
                    {usuario.rol}
                  </span>
                </td>
                <td>
                  {usuario.team_nombre ? (
                    <span className="badge badge-blue">{usuario.team_nombre}</span>
                  ) : (
                    <span style={{ color: 'var(--color-text-tertiary)', fontSize: '13px' }}>Sin equipo</span>
                  )}
                </td>
                <td>
                  <span className={`badge badge-${usuario.activo ? 'green' : 'red'}`}>
                    {usuario.activo ? 'Activo' : 'Inactivo'}
                  </span>
                </td>
                <td>
                  <div className="action-buttons">
                    <button
                      className="btn-icon btn-edit"
                      onClick={() => handleEdit(usuario)}
                      title="Editar"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button
                      className="btn-icon btn-delete"
                      onClick={() => handleDelete(usuario.id)}
                      title="Eliminar"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default GestionUsuarios;
