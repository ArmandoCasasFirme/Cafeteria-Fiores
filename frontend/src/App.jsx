import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/authcontext';
import Navbar from './components/Navbar';
import Catalogo from './pages/catalogo';
import Login from './pages/login';
import Registro from './pages/registro';
import Pedidos from './pages/pedidos';
import AdminCarta from './pages/adminCarta';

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
            <Route path="/pedidos" element={<Pedidos />} />
            <Route path="/admin-carta" element={<AdminCarta />} />
          </Routes>
        </main>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;