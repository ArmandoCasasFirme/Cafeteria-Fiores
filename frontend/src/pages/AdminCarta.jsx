import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function AdminCarta() {
  const { usuario } = useAuth();

  const [pestana, setPestana] = useState('productos'); // 'productos' | 'categorias'
  const [categorias, setCategorias] = useState([]);
  const [productos, setProductos] = useState([]);
  const [pagina, setPagina] = useState(1);
  const [tieneAnterior, setTieneAnterior] = useState(false);
  const [tieneSiguiente, setTieneSiguiente] = useState(false);

  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');

  // Formulario de Producto
  const [editandoProdId, setEditandoProdId] = useState(null);
  const [prodForm, setProdForm] = useState({
    codigo: '',
    nombre: '',
    descripcion: '',
    precio: '',
    stock: '',
    disponible: true,
    categoria: '',
  });

  // Formulario de Categoría
  const [editandoCatId, setEditandoCatId] = useState(null);
  const [catForm, setCatForm] = useState({ nombre: '', descripcion: '' });

  const extraerError = (err, fallback) => {
    const data = err.response?.data;
    if (!data) return fallback;
    if (data.detail) return data.detail;
    const campo = Object.keys(data)[0];
    if (campo && Array.isArray(data[campo])) {
      return `${campo}: ${data[campo][0]}`;
    }
    return fallback;
  };

  const cargarCategorias = async () => {
    try {
      const res = await api.get('/categorias/');
      const lista = res.data.results || res.data;
      setCategorias(lista);
      if (lista.length > 0 && !prodForm.categoria) {
        setProdForm((prev) => ({ ...prev, categoria: lista[0].id }));
      }
    } catch {
      setCategorias([]);
    }
  };

  const cargarProductos = async () => {
    try {
      const res = await api.get('/productos/', { params: { page: pagina } });
      setProductos(res.data.results);
      setTieneAnterior(Boolean(res.data.previous));
      setTieneSiguiente(Boolean(res.data.next));
    } catch {
      setProductos([]);
    }
  };

  useEffect(() => {
    if (usuario?.rol === 'encargado') {
      cargarCategorias();
    }
  }, [usuario]);

  useEffect(() => {
    if (usuario?.rol === 'encargado') {
      cargarProductos();
    }
  }, [usuario, pagina]);

if (!usuario) {
  return <Navigate to="/login" replace />;
}
if (usuario.rol !== 'encargado') {
  return (
    <div className="caja-formulario">
      <h2>Acceso denegado</h2>
      <p className="alerta-error">
        No tienes permisos para ver esta sección. Solo el encargado puede administrar la carta.
      </p>
    </div>
  );
}

  // --- CRUD PRODUCTOS ---
  const limpiarFormProducto = () => {
    setEditandoProdId(null);
    setProdForm({
      codigo: '',
      nombre: '',
      descripcion: '',
      precio: '',
      stock: '',
      disponible: true,
      categoria: categorias[0]?.id || '',
    });
  };

  const guardarProducto = async (e) => {
    e.preventDefault();
    setError('');
    setMensaje('');

    const payload = {
      ...prodForm,
      precio: Number(prodForm.precio),
      stock: Number(prodForm.stock),
      categoria: Number(prodForm.categoria),
    };

    try {
      if (editandoProdId) {
        await api.put(`/productos/${editandoProdId}/`, payload);
        setMensaje('Producto actualizado correctamente.');
      } else {
        await api.post('/productos/', payload);
        setMensaje('Producto creado correctamente.');
      }
      limpiarFormProducto();
      cargarProductos();
    } catch (err) {
      setError(extraerError(err, 'No se pudo guardar el producto.'));
    }
  };

  const iniciarEdicionProducto = (prod) => {
    setError('');
    setMensaje('');
    setEditandoProdId(prod.id);
    setProdForm({
      codigo: prod.codigo,
      nombre: prod.nombre,
      descripcion: prod.descripcion || '',
      precio: prod.precio,
      stock: prod.stock,
      disponible: prod.disponible,
      categoria: prod.categoria,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const eliminarProducto = async (prod) => {
    if (!window.confirm(`¿Eliminar el producto "${prod.nombre}"?`)) return;
    setError('');
    setMensaje('');

    try {
      await api.delete(`/productos/${prod.id}/`);
      setMensaje(`Producto "${prod.nombre}" eliminado.`);
      cargarProductos();
    } catch (err) {
      // Aquí captura el 409 Conflict si el producto está en un pedido
      setError(extraerError(err, 'No se pudo eliminar el producto.'));
    }
  };

  // --- CRUD CATEGORÍAS ---
  const limpiarFormCategoria = () => {
    setEditandoCatId(null);
    setCatForm({ nombre: '', descripcion: '' });
  };

  const guardarCategoria = async (e) => {
    e.preventDefault();
    setError('');
    setMensaje('');

    try {
      if (editandoCatId) {
        await api.put(`/categorias/${editandoCatId}/`, catForm);
        setMensaje('Categoría actualizada.');
      } else {
        await api.post('/categorias/', catForm);
        setMensaje('Categoría creada.');
      }
      limpiarFormCategoria();
      cargarCategorias();
    } catch (err) {
      setError(extraerError(err, 'No se pudo guardar la categoría.'));
    }
  };

  const eliminarCategoria = async (cat) => {
    if (!window.confirm(`¿Eliminar la categoría "${cat.nombre}"?`)) return;
    setError('');
    setMensaje('');

    try {
      await api.delete(`/categorias/${cat.id}/`);
      setMensaje(`Categoría "${cat.nombre}" eliminada.`);
      cargarCategorias();
    } catch (err) {
      // Aquí captura el 409 Conflict si la categoría tiene productos
      setError(extraerError(err, 'No se pudo eliminar la categoría.'));
    }
  };

  return (
    <div>
      <div className="encabezado-pedidos">
        <h2>Administración de Carta</h2>
        <div className="tabs-admin">
          <button
            className={pestana === 'productos' ? 'btn-primario' : 'btn-outline'}
            onClick={() => {
              setPestana('productos');
              setError('');
              setMensaje('');
            }}
          >
            Productos
          </button>
          <button
            className={pestana === 'categorias' ? 'btn-primario' : 'btn-outline'}
            onClick={() => {
              setPestana('categorias');
              setError('');
              setMensaje('');
            }}
          >
            Categorías
          </button>
        </div>
      </div>

      {mensaje && <p className="alerta-exito">{mensaje}</p>}
      {error && <p className="alerta-error">{error}</p>}

      {pestana === 'productos' ? (
        <>
          {/* Formulario Crear / Editar Producto */}
          <form onSubmit={guardarProducto} className="panel-admin-form">
            <h3>{editandoProdId ? 'Editar Producto' : 'Nuevo Producto'}</h3>

            <div className="grid-form-admin">
              <input
                type="text"
                placeholder="Código (ej: CAF-099)"
                value={prodForm.codigo}
                onChange={(e) =>
                  setProdForm({ ...prodForm, codigo: e.target.value })
                }
                required
              />
              <input
                type="text"
                placeholder="Nombre del producto"
                value={prodForm.nombre}
                onChange={(e) =>
                  setProdForm({ ...prodForm, nombre: e.target.value })
                }
                required
              />
              <select
                value={prodForm.categoria}
                onChange={(e) =>
                  setProdForm({ ...prodForm, categoria: e.target.value })
                }
                required
              >
                {categorias.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.nombre}
                  </option>
                ))}
              </select>
              <input
                type="number"
                placeholder="Precio (CLP)"
                min="1"
                value={prodForm.precio}
                onChange={(e) =>
                  setProdForm({ ...prodForm, precio: e.target.value })
                }
                required
              />
              <input
                type="number"
                placeholder="Stock"
                min="0"
                value={prodForm.stock}
                onChange={(e) =>
                  setProdForm({ ...prodForm, stock: e.target.value })
                }
                required
              />
              <label className="check-disponible">
                <input
                  type="checkbox"
                  checked={prodForm.disponible}
                  onChange={(e) =>
                    setProdForm({ ...prodForm, disponible: e.target.checked })
                  }
                />
                Disponible en carta
              </label>
            </div>

            <input
              type="text"
              placeholder="Descripción breve"
              value={prodForm.descripcion}
              onChange={(e) =>
                setProdForm({ ...prodForm, descripcion: e.target.value })
              }
            />

            <div className="pedido-acciones">
              <button type="submit" className="btn-primario">
                {editandoProdId ? 'Guardar cambios' : 'Crear producto'}
              </button>
              {editandoProdId && (
                <button
                  type="button"
                  className="btn-outline"
                  onClick={limpiarFormProducto}
                >
                  Cancelar edición
                </button>
              )}
            </div>
          </form>

          {/* Tabla de Productos */}
          <div className="tabla-responsive">
            <table className="tabla-admin">
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Producto</th>
                  <th>Categoría</th>
                  <th>Precio</th>
                  <th>Stock</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {productos.map((prod) => (
                  <tr key={prod.id}>
                    <td>{prod.codigo}</td>
                    <td>{prod.nombre}</td>
                    <td>{prod.categoria_nombre}</td>
                    <td>${prod.precio.toLocaleString('es-CL')}</td>
                    <td>{prod.stock}</td>
                    <td>{prod.disponible ? 'Disponible' : 'No disp.'}</td>
                    <td className="pedido-acciones">
                      <button
                        className="btn-outline"
                        onClick={() => iniciarEdicionProducto(prod)}
                      >
                        Editar
                      </button>
                      <button
                        className="btn-peligro"
                        onClick={() => eliminarProducto(prod)}
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="paginacion">
            <button
              className="btn-outline"
              disabled={!tieneAnterior}
              onClick={() => setPagina(pagina - 1)}
            >
              Anterior
            </button>
            <span>Página {pagina}</span>
            <button
              className="btn-outline"
              disabled={!tieneSiguiente}
              onClick={() => setPagina(pagina + 1)}
            >
              Siguiente
            </button>
          </div>
        </>
      ) : (
        <>
          {/* Formulario Crear / Editar Categoría */}
          <form onSubmit={guardarCategoria} className="panel-admin-form">
            <h3>{editandoCatId ? 'Editar Categoría' : 'Nueva Categoría'}</h3>
            <div className="grid-form-admin">
              <input
                type="text"
                placeholder="Nombre de la categoría"
                value={catForm.nombre}
                onChange={(e) =>
                  setCatForm({ ...catForm, nombre: e.target.value })
                }
                required
              />
              <input
                type="text"
                placeholder="Descripción (opcional)"
                value={catForm.descripcion}
                onChange={(e) =>
                  setCatForm({ ...catForm, descripcion: e.target.value })
                }
              />
            </div>

            <div className="pedido-acciones">
              <button type="submit" className="btn-primario">
                {editandoCatId ? 'Guardar cambios' : 'Crear categoría'}
              </button>
              {editandoCatId && (
                <button
                  type="button"
                  className="btn-outline"
                  onClick={limpiarFormCategoria}
                >
                  Cancelar edición
                </button>
              )}
            </div>
          </form>

          {/* Tabla de Categorías */}
          <div className="tabla-responsive">
            <table className="tabla-admin">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nombre</th>
                  <th>Descripción</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {categorias.map((cat) => (
                  <tr key={cat.id}>
                    <td>{cat.id}</td>
                    <td>{cat.nombre}</td>
                    <td>{cat.descripcion}</td>
                    <td className="pedido-acciones">
                      <button
                        className="btn-outline"
                        onClick={() => {
                          setEditandoCatId(cat.id);
                          setCatForm({
                            nombre: cat.nombre,
                            descripcion: cat.descripcion || '',
                          });
                        }}
                      >
                        Editar
                      </button>
                      <button
                        className="btn-peligro"
                        onClick={() => eliminarCategoria(cat)}
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}