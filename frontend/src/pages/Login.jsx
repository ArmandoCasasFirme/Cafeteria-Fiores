import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const { iniciarSesion } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault(); // Evita que el navegador recargue toda la página
    setError('');
    setCargando(true);

    try {
      await iniciarSesion(username, password);
      navigate('/');
    } catch {
      setError('Usuario o contraseña incorrectos.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="caja-formulario">
      <h2>Iniciar sesión</h2>

      {error && <p className="alerta-error">{error}</p>}

      <form onSubmit={handleSubmit}>
        <label>Usuario</label>
        <input
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Ej: cliente1"
          required
        />

        <label>Contraseña</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Tu contraseña"
          required
        />

        <button type="submit" className="btn-primario" disabled={cargando}>
          {cargando ? 'Entrando...' : 'Entrar'}
        </button>
      </form>

      <p className="texto-ayuda">
        ¿No tienes cuenta? <Link to="/registro">Regístrate aquí</Link>
      </p>

      <div className="caja-demo">
        <strong>Cuentas de prueba:</strong>
        <p>Encargado: <code>encargado</code> / <code>fiores123</code></p>
        <p>Cliente: <code>cliente1</code> / <code>cliente123</code></p>
      </div>
    </div>
  );
}