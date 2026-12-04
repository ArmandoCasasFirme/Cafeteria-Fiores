import { useCallback, useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function Pedidos() {
  const { usuario } = useAuth();

  const [pedidos, setPedidos] = useState([]);
  const [estadoFiltro, setEstadoFiltro] = useState('');
  const [pagina, setPagina] = useState(1);
  const [tieneAnterior, setTieneAnterior] = useState(false);
  const [tieneSiguiente, setTieneSiguiente] = useState(false);
  const [totalPedidos, setTotalPedidos] = useState(0);
  const [cargando, setCargando] = useState(true);
  const [actualizandoId, setActualizandoId] = useState(null);
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');

  const puedeGestionarPedidos =
    usuario?.rol === 'encargado' || usuario?.rol === 'barista';

  const cargarPedidos = useCallback(async () => {
    setCargando(true);
    setError('');
    try {
      const params = { page: pagina };
      if (estadoFiltro) params.estado = estadoFiltro;

      const res = await api.get('/pedidos/', { params });
      setPedidos(res.data.results);
      setTotalPedidos(res.data.count);
      setTieneAnterior(Boolean(res.data.previous));
      setTieneSiguiente(Boolean(res.data.next));
    } catch {
      setError('No se pudieron cargar los pedidos.');
    } finally {
      setCargando(false);
    }
  }, [pagina, estadoFiltro]);

  useEffect(() => {
    if (usuario) {
      cargarPedidos();
    }
  }, [usuario, cargarPedidos]);

  // Si alguien intenta entrar a /pedidos sin iniciar sesión, lo mandamos a /login
  if (!usuario) {
    return <Navigate to="/login" replace />;
  }

  const cambiarEstado = async (pedidoId, nuevoEstado) => {
    if (
      nuevoEstado === 'Cancelado' &&
      !window.confirm(`¿Seguro que deseas cancelar el Pedido #${pedidoId}?`)
    ) {
      return;
    }

    setActualizandoId(pedidoId);
    setError('');
    setMensaje('');

    try {
      const res = await api.patch(`/pedidos/${pedidoId}/estado/`, {
        estado: nuevoEstado,
      });

      // Actualiza el pedido en pantalla sin recargar toda la página
      setPedidos((prev) =>
        prev.map((p) => (p.id === pedidoId ? res.data : p))
      );
      setMensaje(`Pedido #${pedidoId} actualizado a "${nuevoEstado}".`);
    } catch (err) {
      const detalle = err.response?.data?.detail;
      setError(detalle || 'No se pudo actualizar el estado del pedido.');
    } finally {
      setActualizandoId(null);
    }
  };

  // Devuelve una clase CSS distinta para darle color a cada estado
  const claseEstado = (estado) => {
    switch (estado) {
      case 'Pendiente':
        return 'badge-estado estado-pendiente';
      case 'En preparación':
        return 'badge-estado estado-preparacion';
      case 'Listo':
        return 'badge-estado estado-listo';
      case 'Entregado':
        return 'badge-estado estado-entregado';
      case 'Cancelado':
        return 'badge-estado estado-cancelado';
      default:
        return 'badge-estado';
    }
  };

  return (
    <div>
      <div className="encabezado-pedidos">
        <h2>
          {puedeGestionarPedidos
            ? `Gestión de Pedidos (${totalPedidos})`
            : `Mis Pedidos (${totalPedidos})`}
        </h2>

        <button className="btn-outline" onClick={cargarPedidos}>
          Actualizar lista
        </button>
      </div>

      {/* Filtro por estado */}
      <div className="filtros-bar">
        <select
          value={estadoFiltro}
          onChange={(e) => {
            setEstadoFiltro(e.target.value);
            setPagina(1);
          }}
        >
          <option value="">Todos los estados</option>
          <option value="Pendiente">Pendiente</option>
          <option value="En preparación">En preparación</option>
          <option value="Listo">Listo</option>
          <option value="Entregado">Entregado</option>
          <option value="Cancelado">Cancelado</option>
        </select>
      </div>

      {mensaje && <p className="alerta-exito">{mensaje}</p>}
      {error && <p className="alerta-error">{error}</p>}

      {cargando ? (
        <p>Cargando pedidos...</p>
      ) : pedidos.length === 0 ? (
        <p>No hay pedidos para mostrar con este filtro.</p>
      ) : (
        <div className="lista-pedidos">
          {pedidos.map((pedido) => (
            <article key={pedido.id} className="card-pedido">
              <div className="pedido-header">
                <div>
                  <h3>Pedido #{pedido.id}</h3>
                  <small className="pedido-meta">
                    Creado: {new Date(pedido.fecha_creacion).toLocaleString('es-CL')}
                    {' · '}
                    Retiro: <strong>{pedido.hora_retiro}</strong>
                    {puedeGestionarPedidos && (
                      <>
                        {' · '}
                        Cliente: <strong>{pedido.cliente_username}</strong>
                      </>
                    )}
                  </small>
                </div>

                <span className={claseEstado(pedido.estado)}>
                  {pedido.estado}
                </span>
              </div>

              {/* Detalle de productos del pedido */}
              <ul className="pedido-detalles">
                {pedido.detalles.map((det) => (
                  <li key={det.id}>
                    <span>
                      {det.cantidad}x {det.producto_nombre} ({det.producto_codigo})
                    </span>
                    <span>${det.subtotal.toLocaleString('es-CL')}</span>
                  </li>
                ))}
              </ul>

              {pedido.observacion && (
                <p className="pedido-obs">
                  <strong>Observación:</strong> {pedido.observacion}
                </p>
              )}

              <div className="pedido-footer">
                <strong className="precio">
                  Total: ${pedido.total.toLocaleString('es-CL')}
                </strong>

                <div className="pedido-acciones">
                  {/* Botones para el CLIENTE */}
                  {!puedeGestionarPedidos && pedido.estado === 'Pendiente' && (
                    <button
                      className="btn-peligro"
                      disabled={actualizandoId === pedido.id}
                      onClick={() => cambiarEstado(pedido.id, 'Cancelado')}
                    >
                      Cancelar pedido
                    </button>
                  )}

                  {/* Botones para el ENCARGADO */}
                  {puedeGestionarPedidos &&
                    pedido.estado !== 'Entregado' &&
                    pedido.estado !== 'Cancelado' && (
                      <>
                        {pedido.estado === 'Pendiente' && (
                          <button
                            className="btn-primario"
                            disabled={actualizandoId === pedido.id}
                            onClick={() =>
                              cambiarEstado(pedido.id, 'En preparación')
                            }
                          >
                            Pasar a En preparación
                          </button>
                        )}

                        {pedido.estado === 'En preparación' && (
                          <button
                            className="btn-primario"
                            disabled={actualizandoId === pedido.id}
                            onClick={() => cambiarEstado(pedido.id, 'Listo')}
                          >
                            Marcar Listo
                          </button>
                        )}

                        {pedido.estado === 'Listo' && (
                          <button
                            className="btn-primario"
                            disabled={actualizandoId === pedido.id}
                            onClick={() =>
                              cambiarEstado(pedido.id, 'Entregado')
                            }
                          >
                            Marcar Entregado
                          </button>
                        )}

                        <button
                          className="btn-peligro"
                          disabled={actualizandoId === pedido.id}
                          onClick={() => cambiarEstado(pedido.id, 'Cancelado')}
                        >
                          Cancelar
                        </button>
                      </>
                    )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Paginación */}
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
    </div>
  );
}