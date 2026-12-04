import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { usuario, cerrarSesion } = useAuth();
  const navigate = useNavigate();

  const handleSalir = () => {
    cerrarSesion();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-marca">
        <Link to="/">Cafetería Fiores</Link>
      </div>

      <div className="navbar-links">
        <Link to="/">Carta</Link>

        {usuario && (
          <Link to="/pedidos">
            {['encargado', 'barista'].includes(usuario.rol)
              ? 'Gestionar Pedidos'
              : 'Mis Pedidos'}
          </Link>
        )}

        {usuario?.rol === 'encargado' && (
          <Link to="/admin-carta">Administrar Carta</Link>
        )}
      </div>

      <div className="navbar-usuario">
        {usuario ? (
          <>
            <span className="badge-rol">
              {usuario.username} ({usuario.rol})
            </span>
            <button onClick={handleSalir} className="btn-secundario">
              Salir
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="btn-secundario">
              Iniciar sesión
            </Link>
            <Link to="/registro" className="btn-primario">
              Registrarse
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}