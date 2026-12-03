import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/authcontext';

export default function Catalogo() {
  const { usuario } = useAuth();

  // Estados para productos, filtros y paginación
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [categoriaFiltro, setCategoriaFiltro] = useState('');
  const [buscar, setBuscar] = useState('');
  const [soloDisponibles, setSoloDisponibles] = useState(false);
  const [pagina, setPagina] = useState(1);
  const [tieneAnterior, setTieneAnterior] = useState(false);
  const [tieneSiguiente, setTieneSiguiente] = useState(false);
  const [totalProductos, setTotalProductos] = useState(0);
  const [cargando, setCargando] = useState(true);

  // Estados para el carrito y envío del pedido
  const [carrito, setCarrito] = useState([]);
  const [horaRetiro, setHoraRetiro] = useState('10:30');
  const [observacion, setObservacion] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [mensajeExito, setMensajeExito] = useState('');
  const [errorPedido, setErrorPedido] = useState('');

  // Cargar las categorías una sola vez al abrir la página
  useEffect(() => {
    api.get('/categorias/')
      .then((res) => {
        setCategorias(res.data.results || res.data);
      })
      .catch(() => setCategorias([]));
  }, []);

  // Función para pedir los productos a Django con filtros y página
  const cargarProductos = async () => {
    setCargando(true);
    try {
      const params = { page: pagina };
      if (categoriaFiltro) params.categoria = categoriaFiltro;
      if (buscar.trim()) params.buscar = buscar.trim();
      if (soloDisponibles) params.disponible = 'true';

      const res = await api.get('/productos/', { params });
      setProductos(res.data.results);
      setTotalProductos(res.data.count);
      setTieneAnterior(Boolean(res.data.previous));
      setTieneSiguiente(Boolean(res.data.next));
    } catch {
      setProductos([]);
    } finally {
      setCargando(false);
    }
  };

  // Volver a cargar cada vez que cambie la página o algún filtro
  useEffect(() => {
    cargarProductos();
  }, [pagina, categoriaFiltro, buscar, soloDisponibles]);

  // Funciones del carrito
  const agregarAlCarrito = (producto) => {
    setMensajeExito('');
    setErrorPedido('');

    const existente = carrito.find((item) => item.id === producto.id);
    if (existente) {
      if (existente.cantidad >= producto.stock) return;
      setCarrito(
        carrito.map((item) =>
          item.id === producto.id
            ? { ...item, cantidad: item.cantidad + 1 }
            : item
        )
      );
    } else {
      setCarrito([...carrito, { ...producto, cantidad: 1 }]);
    }
  };

  const cambiarCantidad = (id, delta) => {
    setCarrito(
      carrito
        .map((item) => {
          if (item.id !== id) return item;
          const nueva = item.cantidad + delta;
          if (nueva > item.stock) return item;
          return { ...item, cantidad: nueva };
        })
        .filter((item) => item.cantidad > 0)
    );
  };

  const totalCarrito = carrito.reduce(
    (suma, item) => suma + item.precio * item.cantidad,
    0
  );

  // Enviar pedido a Django (POST /api/pedidos/)
  const confirmarPedido = async (e) => {
    e.preventDefault();
    if (carrito.length === 0) return;

    setEnviando(true);
    setErrorPedido('');
    setMensajeExito('');

    try {
      const payload = {
        hora_retiro: horaRetiro,
        observacion: observacion,
        items: carrito.map((item) => ({
          producto: item.id,
          cantidad: item.cantidad,
        })),
      };

      const res = await api.post('/pedidos/', payload);
      setCarrito([]);
      setObservacion('');
      setMensajeExito(`¡Pedido #${res.data.id} confirmado! Total: $${res.data.total.toLocaleString('es-CL')}`);
      cargarProductos(); // Recarga para mostrar el stock actualizado
    } catch (err) {
      const detalle = err.response?.data?.items || err.response?.data?.detail;
      setErrorPedido(
        Array.isArray(detalle) ? detalle[0] : detalle || 'No se pudo crear el pedido.'
      );
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="layout-carta">
      {/* COLUMNA IZQUIERDA: Filtros y Tarjetas de Productos */}
      <section className="seccion-productos">
        <div className="encabezado-carta">
          <h2>Nuestra Carta ({totalProductos} productos)</h2>
        </div>

        {/* Barra de filtros */}
        <div className="filtros-bar">
          <input
            type="text"
            placeholder="Buscar por nombre o código..."
            value={buscar}
            onChange={(e) => {
              setBuscar(e.target.value);
              setPagina(1);
            }}
          />

          <select
            value={categoriaFiltro}
            onChange={(e) => {
              setCategoriaFiltro(e.target.value);
              setPagina(1);
            }}
          >
            <option value="">Todas las categorías</option>
            {categorias.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.nombre}
              </option>
            ))}
          </select>

          <label className="check-disponible">
            <input
              type="checkbox"
              checked={soloDisponibles}
              onChange={(e) => {
                setSoloDisponibles(e.target.checked);
                setPagina(1);
              }}
            />
            Solo disponibles
          </label>
        </div>

        {/* Lista de productos */}
        {cargando ? (
          <p>Cargando productos...</p>
        ) : productos.length === 0 ? (
          <p>No se encontraron productos con esos filtros.</p>
        ) : (
          <div className="grid-productos">
            {productos.map((prod) => {
              const sinStock = !prod.disponible || prod.stock === 0;
              return (
                <article
                  key={prod.id}
                  className={`card-producto ${sinStock ? 'agotado' : ''}`}
                >
                  <div className="card-top">
                    <span className="tag-categoria">{prod.categoria_nombre}</span>
                    <span className="tag-codigo">{prod.codigo}</span>
                  </div>

                  <h3>{prod.nombre}</h3>
                  <p className="card-desc">{prod.descripcion}</p>

                  <div className="card-footer">
                    <div>
                      <strong className="precio">
                        ${prod.precio.toLocaleString('es-CL')}
                      </strong>
                      <span className="stock-texto">
                        {sinStock ? 'Agotado' : `Stock: ${prod.stock}`}
                      </span>
                    </div>

                    <button
                      className="btn-primario"
                      disabled={sinStock}
                      onClick={() => agregarAlCarrito(prod)}
                    >
                      {sinStock ? 'Sin stock' : '+ Agregar'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Controles de paginación */}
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
      </section>

      {/* COLUMNA DERECHA: Carrito de Pedido */}
      <aside className="panel-carrito">
        <h3>Tu Pedido</h3>

        {mensajeExito && (
          <div className="alerta-exito">
            <p>{mensajeExito}</p>
            <Link to="/pedidos">Ver en Mis Pedidos</Link>
          </div>
        )}

        {errorPedido && <p className="alerta-error">{errorPedido}</p>}

        {carrito.length === 0 ? (
          <p className="texto-vacio">
            Agrega productos de la carta para armar tu pedido.
          </p>
        ) : (
          <>
            <ul className="lista-carrito">
              {carrito.map((item) => (
                <li key={item.id} className="item-carrito">
                  <div>
                    <strong>{item.nombre}</strong>
                    <small>
                      ${item.precio.toLocaleString('es-CL')} c/u
                    </small>
                  </div>

                  <div className="controles-cantidad">
                    <button
                      type="button"
                      onClick={() => cambiarCantidad(item.id, -1)}
                    >
                      -
                    </button>
                    <span>{item.cantidad}</span>
                    <button
                      type="button"
                      disabled={item.cantidad >= item.stock}
                      onClick={() => cambiarCantidad(item.id, 1)}
                    >
                      +
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            <div className="total-carrito">
              <span>Total:</span>
              <strong>${totalCarrito.toLocaleString('es-CL')}</strong>
            </div>

            {usuario ? (
              <form onSubmit={confirmarPedido} className="form-pedido">
                <label>Hora de retiro</label>
                <input
                  type="time"
                  value={horaRetiro}
                  onChange={(e) => setHoraRetiro(e.target.value)}
                  required
                />

                <label>Observación (opcional)</label>
                <input
                  type="text"
                  placeholder="Ej: Sin azúcar, leche descremada..."
                  value={observacion}
                  onChange={(e) => setObservacion(e.target.value)}
                />

                <button
                  type="submit"
                  className="btn-primario"
                  disabled={enviando}
                >
                  {enviando ? 'Enviando...' : 'Confirmar Pedido'}
                </button>
              </form>
            ) : (
              <div className="aviso-login">
                <p>Para confirmar tu pedido necesitas una cuenta.</p>
                <Link to="/login" className="btn-primario">
                  Iniciar sesión para pedir
                </Link>
              </div>
            )}
          </>
        )}
      </aside>
    </div>
  );
}