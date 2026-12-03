import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/authcontext';
import Navbar from './components/navbar';
import Login from './pages/login';
import Registro from './pages/registro';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <main className="contenedor">
          <Routes>
            <Route
              path="/"
              element={<h2>Carta de Cafetería Fiores (próximo paso)</h2>}
            />
            <Route path="/login" element={<Login />} />
            <Route path="/registro" element={<Registro />} />
            <Route
              path="/pedidos"
              element={<h2>Sección de Pedidos (en construcción)</h2>}
            />
            <Route
              path="/admin-carta"
              element={<h2>Administración de Carta (en construcción)</h2>}
            />
          </Routes>
        </main>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;