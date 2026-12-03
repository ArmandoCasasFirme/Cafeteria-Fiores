import { createContext, useContext, useState } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(() => {
    const guardado = localStorage.getItem('usuario');
    return guardado ? JSON.parse(guardado) : null;
  });

  const iniciarSesion = async (username, password) => {
    const resTokens = await api.post('/auth/login/', { username, password });
    localStorage.setItem('access_token', resTokens.data.access);
    localStorage.setItem('refresh_token', resTokens.data.refresh);

    const resPerfil = await api.get('/auth/me/');
    localStorage.setItem('usuario', JSON.stringify(resPerfil.data));
    setUsuario(resPerfil.data);

    return resPerfil.data;
  };

  const registrarUsuario = async (datos) => {
    await api.post('/auth/registro/', datos);
    return await iniciarSesion(datos.username, datos.password);
  };

  const cerrarSesion = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('usuario');
    setUsuario(null);
  };

  return (
    <AuthContext.Provider
      value={{ usuario, iniciarSesion, registrarUsuario, cerrarSesion }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}