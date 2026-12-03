import { createContext, useContext, useState } from 'react';
import api from '../api/axios';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  // Al cargar la página, revisamos si ya había un usuario guardado en localStorage
  const [usuario, setUsuario] = useState(() => {
    const guardado = localStorage.getItem('usuario');
    return guardado ? JSON.parse(guardado) : null;
  });

  const iniciarSesion = async (username, password) => {
    // Paso 1: Pedir tokens JWT a Django
    const resTokens = await api.post('/auth/login/', { username, password });
    localStorage.setItem('access_token', resTokens.data.access);
    localStorage.setItem('refresh_token', resTokens.data.refresh);

    // Paso 2: Pedir el perfil y rol usando el token recién guardado
    const resPerfil = await api.get('/auth/me/');
    localStorage.setItem('usuario', JSON.stringify(resPerfil.data));
    setUsuario(resPerfil.data);

    return resPerfil.data;
  };

  const registrarUsuario = async (datos) => {
    // Crea la cuenta en Django (siempre con rol cliente) y luego inicia sesión solo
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

// Hook corto para usar la sesión en cualquier componente con useAuth()
export function useAuth() {
  return useContext(AuthContext);
}