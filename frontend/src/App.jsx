import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/authcontext';
import Navbar from './components/Navbar';
import Catalogo from './pages/Catalogo';
import Login from './pages/login';
import Registro from './pages/registro';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <main className="contenedor">
          <Routes>
            <Route path="/" element={<Catalogo />} />
            <Route path="/login" element={<Login />} />
            <Route path="/registro" element={<Registro />} />
            <Route
              path="/pedidos"
              element={<h2>Sección de Pedidos (próximo paso)</h2>}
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