import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/authcontext';

export default function Registro() {
  const [form, setForm] = useState({
    username: '',
    email: '',
    first_name: '',
    last_name: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const { registrarUsuario } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setCargando(true);

    try {
      await registrarUsuario(form);
      navigate('/');
    } catch (err) {
      const data = err.response?.data;
      if (data?.username) {
        setError(`Usuario: ${data.username[0]}`);
      } else if (data?.password) {
        setError(`Contraseña: ${data.password[0]}`);
      } else {
        setError('No se pudo crear la cuenta. Revisa los datos.');
      }
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="caja-formulario">
      <h2>Crear cuenta de cliente</h2>

      {error && <p className="alerta-error">{error}</p>}

      <form onSubmit={handleSubmit}>
        <label>Usuario *</label>
        <input
          type="text"
          name="username"
          value={form.username}
          onChange={handleChange}
          required
        />

        <label>Correo electrónico</label>
        <input
          type="email"
          name="email"
          value={form.email}
          onChange={handleChange}
        />

        <label>Nombre</label>
        <input
          type="text"
          name="first_name"
          value={form.first_name}
          onChange={handleChange}
        />

        <label>Apellido</label>
        <input
          type="text"
          name="last_name"
          value={form.last_name}
          onChange={handleChange}
        />

        <label>Contraseña (mínimo 6 caracteres) *</label>
        <input
          type="password"
          name="password"
          value={form.password}
          onChange={handleChange}
          minLength={6}
          required
        />

        <button type="submit" className="btn-primario" disabled={cargando}>
          {cargando ? 'Creando cuenta...' : 'Registrarme'}
        </button>
      </form>

      <p className="texto-ayuda">
        ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
      </p>
    </div>
  );
}