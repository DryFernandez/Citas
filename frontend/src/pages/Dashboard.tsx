import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Menu, X, Calendar, Plus, Users, Search, LogOut, Award } from 'lucide-react';
import CalendarioCitas from '../components/CalendarioCitas';
import GenerarCita from '../components/GenerarCita';
import VerificarCita from '../components/VerificarCita';
import GestionUsuarios from '../components/GestionUsuarios';
import GestionTeams from '../components/GestionTeams';

type MenuOption = 'dashboard' | 'generar-cita' | 'verificar-cita' | 'usuarios' | 'teams';

const Dashboard: React.FC = () => {
  const { usuario, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeView, setActiveView] = useState<MenuOption>('dashboard');

  const handleLogout = () => {
    logout();
    window.location.href = '/login';
  };

  const changeView = (view: MenuOption) => {
    setActiveView(view);
    setMenuOpen(false);
  };

  const renderContent = () => {
    switch (activeView) {
      case 'dashboard':
        return <CalendarioCitas />;
      case 'generar-cita':
        return <GenerarCita />;
      case 'verificar-cita':
        return <VerificarCita />;
      case 'usuarios':
        return <GestionUsuarios />;
      case 'teams':
        return <GestionTeams />;
      default:
        return <CalendarioCitas />;
    }
  };

  return (
    <div className="dashboard-container">
      {/* Sidebar */}
      <aside className={`sidebar ${menuOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <h2>Dealer Citas</h2>
          <button className="close-menu" onClick={() => setMenuOpen(false)}>
            <X size={24} />
          </button>
        </div>

        <div className="user-info">
          <div className="user-avatar">{usuario?.nombre.charAt(0).toUpperCase()}</div>
          <div className="user-details">
            <p className="user-name">{usuario?.nombre}</p>
            <span className="user-role">{usuario?.rol}</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          <button
            className={`nav-item ${activeView === 'dashboard' ? 'active' : ''}`}
            onClick={() => changeView('dashboard')}
          >
            <Calendar size={20} />
            <span>Dashboard</span>
          </button>

          {(usuario?.rol === 'vendedor' || usuario?.rol === 'admin') && (
            <button
              className={`nav-item ${activeView === 'generar-cita' ? 'active' : ''}`}
              onClick={() => changeView('generar-cita')}
            >
              <Plus size={20} />
              <span>Generar Cita</span>
            </button>
          )}

          {(usuario?.rol === 'secretario' || usuario?.rol === 'admin') && (
            <button
              className={`nav-item ${activeView === 'verificar-cita' ? 'active' : ''}`}
              onClick={() => changeView('verificar-cita')}
            >
              <Search size={20} />
              <span>Verificar Cita</span>
            </button>
          )}

          {usuario?.rol === 'admin' && (
            <button
              className={`nav-item ${activeView === 'usuarios' ? 'active' : ''}`}
              onClick={() => changeView('usuarios')}
            >
              <Users size={20} />
              <span>Usuarios</span>
            </button>
          )}

          {usuario?.rol === 'admin' && (
            <button
              className={`nav-item ${activeView === 'teams' ? 'active' : ''}`}
              onClick={() => changeView('teams')}
            >
              <Award size={20} />
              <span>Equipos</span>
            </button>
          )}
        </nav>

        <button className="logout-btn" onClick={handleLogout}>
          <LogOut size={20} />
          <span>Cerrar Sesión</span>
        </button>
      </aside>

      {/* Main Content */}
      <div className="main-content">
        <header className="dashboard-header">
          <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)}>
            <Menu size={24} />
          </button>
          <h1>
            {activeView === 'dashboard' && 'Dashboard'}
            {activeView === 'generar-cita' && 'Generar Cita'}
            {activeView === 'verificar-cita' && 'Verificar Cita'}
            {activeView === 'usuarios' && 'Gestión de Usuarios'}
            {activeView === 'teams' && 'Gestión de Equipos'}
          </h1>
        </header>

        <main className="content-area">{renderContent()}</main>
      </div>

      {menuOpen && <div className="overlay" onClick={() => setMenuOpen(false)} />}
    </div>
  );
};

export default Dashboard;
