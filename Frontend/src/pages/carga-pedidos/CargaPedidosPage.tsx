import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import pedidoService from '../../services/pedidoService';
import type {
  ProductoDisponible,
  CarritoItem,
  CreatePedidoDto,
  CreatePedidoResponseDto,
  ClienteDireccion
} from '../../types/pedido';
import './CargaPedidosPage.css';

// TODO: Obtener del sistema de autenticación
const CLIENTE_DEMO = {
  codCliente: 'CLI001',
  nombre: 'Cliente Demo'
};

// Imagen por defecto para productos (SVG local)
const DEFAULT_PRODUCT_IMAGE = `${import.meta.env.BASE_URL}default-product.svg`;

function CargaPedidosPage() {
  const [searchParams] = useSearchParams();

  // Cliente puede venir de URL o ser el demo
  const [clienteActual] = useState({
    codCliente: searchParams.get('cliente') || CLIENTE_DEMO.codCliente,
    nombre: searchParams.get('nombreCliente') || CLIENTE_DEMO.nombre
  });

  // States
  const [direcciones, setDirecciones] = useState<ClienteDireccion[]>([]);
  const [direccionSeleccionada, setDireccionSeleccionada] = useState<string>('');
  const [productos, setProductos] = useState<ProductoDisponible[]>([]);
  const [carrito, setCarrito] = useState<CarritoItem[]>([]);
  const [cantidadesProductos, setCantidadesProductos] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(false);
  const [loadingProductos, setLoadingProductos] = useState(true);
  const [loadingDirecciones, setLoadingDirecciones] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Form states
  const [busquedaProducto, setBusquedaProducto] = useState('');
  const [observaciones, setObservaciones] = useState('');
  const [numeroOC, setNumeroOC] = useState('');
  const [vistaProductos, setVistaProductos] = useState<'lista' | 'mosaico'>(() => {
    const saved = localStorage.getItem('cargaPedidos-vistaProductos');
    return (saved as 'lista' | 'mosaico') || 'lista';
  });

  // Filter states
  const [mostrarFiltros, setMostrarFiltros] = useState(false);
  const [precioMin, setPrecioMin] = useState<string>('');
  const [precioMax, setPrecioMax] = useState<string>('');
  const [ordenamiento, setOrdenamiento] = useState<'relevancia' | 'precio-asc' | 'precio-desc' | 'nombre-asc' | 'nombre-desc'>('relevancia');
  const [soloConPrecio, setSoloConPrecio] = useState(false);

  // Modal state
  const [productoModal, setProductoModal] = useState<ProductoDisponible | null>(null);
  const [cantidadModal, setCantidadModal] = useState(1);

  // Validation warnings state
  const [validaciones, setValidaciones] = useState<Record<string, string[]>>({});

  // Splitter resize state
  const [carritoWidth, setCarritoWidth] = useState(() => {
    const saved = localStorage.getItem('cargaPedidos-carritoWidth');
    return saved ? parseInt(saved, 10) : 744;
  });
  const [isResizing, setIsResizing] = useState(false);

  useEffect(() => {
    loadProductos();
    loadDirecciones();

    // Verificar si hay un pedido a duplicar
    const duplicar = searchParams.get('duplicar');
    if (duplicar === 'true') {
      cargarPedidoDuplicado();
    }
  }, []);

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      loadProductos(busquedaProducto || undefined);
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [busquedaProducto]);

  // Guardar preferencia de vista en localStorage
  useEffect(() => {
    localStorage.setItem('cargaPedidos-vistaProductos', vistaProductos);
  }, [vistaProductos]);

  // Guardar ancho del carrito en localStorage
  useEffect(() => {
    localStorage.setItem('cargaPedidos-carritoWidth', carritoWidth.toString());
  }, [carritoWidth]);

  const loadDirecciones = async () => {
    try {
      setLoadingDirecciones(true);
      const data = await pedidoService.getClienteDirecciones(clienteActual.codCliente);
      setDirecciones(data);
      // Seleccionar la primera dirección por defecto
      if (data.length > 0) {
        setDireccionSeleccionada(data[0].codDireccion);
      }
    } catch (err: any) {
      console.error('Error al cargar direcciones:', err);
      // No mostramos error aquí, las direcciones son opcionales
    } finally {
      setLoadingDirecciones(false);
    }
  };

  const loadProductos = async (busqueda?: string) => {
    try {
      setLoadingProductos(true);
      const data = await pedidoService.getProductosDisponibles(busqueda);

      // Cargar precios para cada producto desde el backend
      const productosConPrecios = await Promise.all(
        data.map(async (producto) => {
          try {
            const productoInfo = await pedidoService.getProductoInfo({
              codCliente: clienteActual.codCliente,
              codProducto: producto.codProducto,
              cantidad: 1
            });
            return { ...producto, ...productoInfo };
          } catch (error) {
            console.error(`Error al cargar precio para ${producto.codProducto}:`, error);
            return producto; // Devolver sin precios si falla
          }
        })
      );

      setProductos(productosConPrecios);
    } catch (err: any) {
      console.error('Error al cargar productos:', err);
      setError('Error al cargar productos');
    } finally {
      setLoadingProductos(false);
    }
  };

  const cargarPedidoDuplicado = async () => {
    try {
      const pedidoDataStr = sessionStorage.getItem('pedidoDuplicar');
      if (!pedidoDataStr) return;

      const pedidoData = JSON.parse(pedidoDataStr);

      // Limpiar el sessionStorage
      sessionStorage.removeItem('pedidoDuplicar');

      // Mostrar mensaje informativo
      setSuccess(`Duplicando pedido con ${pedidoData.detalles.length} productos. Verificando precios actuales...`);

      // Cargar cada producto al carrito
      for (const detalle of pedidoData.detalles) {
        try {
          // Obtener información actualizada del producto
          const productoInfo = await pedidoService.getProductoInfo({
            codCliente: clienteActual.codCliente,
            codProducto: detalle.codProducto,
            cantidad: detalle.cantidad
          });

          // Crear el producto para agregar al carrito
          const producto: ProductoDisponible = {
            codProducto: detalle.codProducto,
            descripcion: detalle.descripcion || detalle.codProducto,
            precioLista: productoInfo.precioLista,
            precioVenta: productoInfo.precioVenta,
            descuentoPorcentaje: productoInfo.descuentoPorcentaje,
            cantidadBonificacion: productoInfo.cantidadBonificacion,
            descripcionBonificacion: productoInfo.descripcionBonificacion
          };

          // Agregar al carrito
          const nuevoItem: CarritoItem = {
            producto,
            cantidad: detalle.cantidad,
            cantBonif: productoInfo.cantidadBonificacion || 0,
            precioLista: productoInfo.precioLista,
            precioVenta: productoInfo.precioVenta,
            descuento: productoInfo.descuentoPorcentaje
          };

          setCarrito(prev => [...prev, nuevoItem]);
        } catch (error) {
          console.error(`Error al cargar producto ${detalle.codProducto}:`, error);
          setError(`No se pudo cargar el producto ${detalle.codProducto}`);
        }
      }

      setSuccess('Pedido duplicado correctamente. Revise los precios actualizados antes de enviar.');

      // Scroll al carrito
      setTimeout(() => {
        const carritoSection = document.querySelector('.carrito-section');
        if (carritoSection) {
          carritoSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 500);

    } catch (error) {
      console.error('Error al duplicar pedido:', error);
      setError('Error al duplicar el pedido');
    }
  };

  // Función para filtrar y ordenar productos
  const getProductosFiltrados = (): ProductoDisponible[] => {
    let productosFiltrados = [...productos];

    // Filtro por rango de precios
    if (precioMin && !isNaN(parseFloat(precioMin))) {
      productosFiltrados = productosFiltrados.filter(p => p.precioVenta >= parseFloat(precioMin));
    }
    if (precioMax && !isNaN(parseFloat(precioMax))) {
      productosFiltrados = productosFiltrados.filter(p => p.precioVenta <= parseFloat(precioMax));
    }

    // Filtro solo con precio
    if (soloConPrecio) {
      productosFiltrados = productosFiltrados.filter(p => p.precioVenta > 0);
    }

    // Ordenamiento
    switch (ordenamiento) {
      case 'precio-asc':
        productosFiltrados.sort((a, b) => a.precioVenta - b.precioVenta);
        break;
      case 'precio-desc':
        productosFiltrados.sort((a, b) => b.precioVenta - a.precioVenta);
        break;
      case 'nombre-asc':
        productosFiltrados.sort((a, b) => a.descripcion.localeCompare(b.descripcion));
        break;
      case 'nombre-desc':
        productosFiltrados.sort((a, b) => b.descripcion.localeCompare(a.descripcion));
        break;
      case 'relevancia':
      default:
        // Mantener orden original (relevancia)
        break;
    }

    return productosFiltrados;
  };

  const getCantidadProducto = (codProducto: string): number => {
    return cantidadesProductos[codProducto] || 0;
  };

  // Función para validar un item del carrito
  const validarItemCarrito = (item: CarritoItem): string[] => {
    const warnings: string[] = [];

    // Validación 1: Stock disponible (simulado - en producción vendría del backend)
    const stockSimulado = 100; // En producción esto vendría del producto
    if (item.cantidad > stockSimulado) {
      warnings.push(`Stock disponible: ${stockSimulado} unidades`);
    }

    // Validación 2: Cantidad mínima
    const cantidadMinima = 1;
    if (item.cantidad < cantidadMinima) {
      warnings.push(`Cantidad mínima: ${cantidadMinima} unidades`);
    }

    // Validación 3: Precio cero
    if (item.precioVenta === 0) {
      warnings.push('Producto sin precio definido');
    }

    // Validación 4: Cantidad muy alta (posible error de tipeo)
    if (item.cantidad > 500) {
      warnings.push('Cantidad inusualmente alta - verifique');
    }

    // Validación 5: Descuento inusual
    if (item.descuento > 50) {
      warnings.push(`Descuento alto: ${item.descuento.toFixed(0)}% - verifique`);
    }

    return warnings;
  };

  // Recalcular validaciones cuando cambia el carrito
  useEffect(() => {
    const nuevasValidaciones: Record<string, string[]> = {};
    carrito.forEach(item => {
      const warnings = validarItemCarrito(item);
      if (warnings.length > 0) {
        nuevasValidaciones[item.producto.codProducto] = warnings;
      }
    });
    setValidaciones(nuevasValidaciones);
  }, [carrito]);

  const incrementarCantidad = (codProducto: string) => {
    setCantidadesProductos(prev => ({
      ...prev,
      [codProducto]: (prev[codProducto] || 0) + 1
    }));
  };

  const decrementarCantidad = (codProducto: string) => {
    setCantidadesProductos(prev => {
      const nuevaCantidad = Math.max(0, (prev[codProducto] || 0) - 1);
      return {
        ...prev,
        [codProducto]: nuevaCantidad
      };
    });
  };

  const agregarAlCarrito = async (producto: ProductoDisponible) => {
    const cantidadSeleccionada = getCantidadProducto(producto.codProducto);

    if (cantidadSeleccionada <= 0) {
      setError('Debe seleccionar al menos 1 unidad');
      return;
    }

    try {
      // Obtener información de precio y bonificación
      const productoInfo = await pedidoService.getProductoInfo({
        codCliente: clienteActual.codCliente,
        codProducto: producto.codProducto,
        cantidad: cantidadSeleccionada
      });

      const existe = carrito.find(item => item.producto.codProducto === producto.codProducto);

      if (existe) {
        // Si ya existe, actualizar cantidad y recalcular precios
        const nuevaCantidad = existe.cantidad + cantidadSeleccionada;
        const productoInfoActualizado = await pedidoService.getProductoInfo({
          codCliente: clienteActual.codCliente,
          codProducto: producto.codProducto,
          cantidad: nuevaCantidad
        });

        setCarrito(carrito.map(item =>
          item.producto.codProducto === producto.codProducto
            ? {
                ...item,
                cantidad: nuevaCantidad,
                producto: { ...item.producto, ...productoInfoActualizado },
                precioLista: productoInfoActualizado.precioLista,
                precioVenta: productoInfoActualizado.precioVenta,
                descuento: productoInfoActualizado.descuentoPorcentaje,
                cantBonif: productoInfoActualizado.cantidadBonificacion || 0
              }
            : item
        ));
      } else {
        setCarrito([
          ...carrito,
          {
            producto: { ...producto, ...productoInfo },
            cantidad: cantidadSeleccionada,
            cantBonif: productoInfo.cantidadBonificacion || 0,
            precioLista: productoInfo.precioLista,
            precioVenta: productoInfo.precioVenta,
            descuento: productoInfo.descuentoPorcentaje
          }
        ]);
      }

      // Resetear la cantidad después de agregar al carrito
      setCantidadesProductos(prev => ({
        ...prev,
        [producto.codProducto]: 0
      }));
    } catch (err: any) {
      console.error('Error al agregar producto:', err);
      setError('Error al obtener información del producto');
    }
  };

  const actualizarCantidad = async (codProducto: string, cantidad: number) => {
    if (cantidad <= 0) {
      eliminarDelCarrito(codProducto);
    } else {
      try {
        // Recalcular precios con la nueva cantidad
        const productoInfo = await pedidoService.getProductoInfo({
          codCliente: clienteActual.codCliente,
          codProducto,
          cantidad
        });

        setCarrito(carrito.map(item =>
          item.producto.codProducto === codProducto
            ? {
                ...item,
                cantidad,
                producto: { ...item.producto, ...productoInfo },
                precioLista: productoInfo.precioLista,
                precioVenta: productoInfo.precioVenta,
                descuento: productoInfo.descuentoPorcentaje,
                cantBonif: productoInfo.cantidadBonificacion || 0
              }
            : item
        ));
      } catch (err: any) {
        console.error('Error al actualizar cantidad:', err);
        // Si falla, al menos actualizar la cantidad
        setCarrito(carrito.map(item =>
          item.producto.codProducto === codProducto
            ? { ...item, cantidad }
            : item
        ));
      }
    }
  };

  const eliminarDelCarrito = (codProducto: string) => {
    setCarrito(carrito.filter(item => item.producto.codProducto !== codProducto));
  };

  const calcularTotal = () => {
    return carrito.reduce((total, item) => {
      const subtotal = item.cantidad * item.precioVenta;
      return total + subtotal;
    }, 0);
  };

  const limpiarCarrito = () => {
    setCarrito([]);
    setObservaciones('');
    setNumeroOC('');
  };

  // Modal handlers
  const abrirModal = (producto: ProductoDisponible) => {
    setProductoModal(producto);
    setCantidadModal(getCantidadProducto(producto.codProducto) || 1);
  };

  const cerrarModal = () => {
    setProductoModal(null);
    setCantidadModal(1);
  };

  const agregarDesdeModal = async () => {
    if (!productoModal) return;

    // Actualizar la cantidad en el estado principal
    setCantidadesProductos(prev => ({
      ...prev,
      [productoModal.codProducto]: cantidadModal
    }));

    // Agregar al carrito
    await agregarAlCarrito(productoModal);

    // Cerrar modal
    cerrarModal();
  };

  // Splitter resize handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(true);
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing) return;

      const container = document.querySelector('.carga-pedidos-container');
      if (!container) return;

      const containerRect = container.getBoundingClientRect();
      const newWidth = containerRect.right - e.clientX;

      // Limitar el ancho entre 400px y 900px
      if (newWidth >= 400 && newWidth <= 900) {
        setCarritoWidth(newWidth);
      }
    };

    const handleMouseUp = () => {
      setIsResizing(false);
      document.body.classList.remove('resizing');
    };

    if (isResizing) {
      document.body.classList.add('resizing');
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.body.classList.remove('resizing');
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (carrito.length === 0) {
      setError('Debe agregar al menos un producto al pedido');
      return;
    }

    // Validar que todos los productos tengan precios
    const productosSinPrecio = carrito.filter(item => item.precioVenta === 0);
    if (productosSinPrecio.length > 0) {
      setError(`Los siguientes productos no tienen precio: ${productosSinPrecio.map(p => p.producto.codProducto).join(', ')}`);
      return;
    }

    // Validar cantidades excesivas
    const productosExcesivos = carrito.filter(item => item.cantidad > 100);
    if (productosExcesivos.length > 0 && Object.keys(validaciones).length > 0) {
      const confirmar = window.confirm(
        `Hay ${Object.keys(validaciones).length} producto(s) con advertencias. ¿Desea continuar de todas formas?`
      );
      if (!confirmar) {
        return;
      }
    }

    try {
      setLoading(true);
      setError(null);
      setSuccess(null);

      const pedido: CreatePedidoDto = {
        codCliente: clienteActual.codCliente,
        numeroOC,
        codDireccion: direccionSeleccionada || undefined,
        observaciones,
        descuento: 0,
        detalles: carrito.map(item => ({
          codProducto: item.producto.codProducto,
          cantidad: item.cantidad,
          cantBonif: item.cantBonif,
          precioLista: item.precioLista,
          precioVenta: item.precioVenta,
          descuento: item.descuento
        }))
      };

      const response: CreatePedidoResponseDto = await pedidoService.crear(pedido);

      if (response.success) {
        setSuccess(`¡Pedido creado exitosamente! Número: ${response.codPedido}`);
        limpiarCarrito();
        // Scroll to top para ver el mensaje
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        setError(response.message || 'Error al crear el pedido');
      }
    } catch (err: any) {
      console.error('Error al crear pedido:', err);
      setError(err.response?.data?.message || 'Error al crear el pedido');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="carga-pedidos-page">
      <div className="page-header">
        <div>
          <h1>Crear Nuevo Pedido</h1>
          <p className="welcome-message">Cliente: <strong>{clienteActual.nombre}</strong> ({clienteActual.codCliente})</p>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          {error}
          <button onClick={() => setError(null)} className="close-btn">&times;</button>
        </div>
      )}

      {success && (
        <div className="alert alert-success">
          {success}
          <button onClick={() => setSuccess(null)} className="close-btn">&times;</button>
        </div>
      )}

      <div className="carga-pedidos-container">
        {/* Columna izquierda: Catálogo de productos */}
        <div className="productos-section">
          <div className="section-header">
            <h2>Catálogo de Productos</h2>
            <div className="section-header-actions">
              <input
                type="text"
                placeholder="Buscar producto..."
                value={busquedaProducto}
                onChange={(e) => setBusquedaProducto(e.target.value)}
                className="search-input"
              />
              <div className="vista-toggle">
                <button
                  onClick={() => setVistaProductos('lista')}
                  className={`btn-vista ${vistaProductos === 'lista' ? 'active' : ''}`}
                  title="Vista lista"
                >
                  <span className="material-icons-outlined">view_list</span>
                </button>
                <button
                  onClick={() => setVistaProductos('mosaico')}
                  className={`btn-vista ${vistaProductos === 'mosaico' ? 'active' : ''}`}
                  title="Vista mosaico"
                >
                  <span className="material-icons-outlined">grid_view</span>
                </button>
              </div>
            </div>
          </div>

          {/* Panel de filtros */}
          <div className="filtros-panel">
            <button
              className="btn-toggle-filtros"
              onClick={() => setMostrarFiltros(!mostrarFiltros)}
            >
              <span className="material-icons-outlined">filter_list</span>
              Filtros {mostrarFiltros ? '▲' : '▼'}
            </button>

            {mostrarFiltros && (
              <div className="filtros-contenido">
                <div className="filtro-grupo">
                  <label>Ordenar por:</label>
                  <select
                    value={ordenamiento}
                    onChange={(e) => setOrdenamiento(e.target.value as any)}
                    className="filtro-select"
                  >
                    <option value="relevancia">Relevancia</option>
                    <option value="precio-asc">Precio: Menor a Mayor</option>
                    <option value="precio-desc">Precio: Mayor a Menor</option>
                    <option value="nombre-asc">Nombre: A-Z</option>
                    <option value="nombre-desc">Nombre: Z-A</option>
                  </select>
                </div>

                <div className="filtro-grupo">
                  <label>Rango de Precios:</label>
                  <div className="precio-range">
                    <input
                      type="number"
                      placeholder="Mín"
                      value={precioMin}
                      onChange={(e) => setPrecioMin(e.target.value)}
                      className="precio-input"
                      min="0"
                      step="0.01"
                    />
                    <span>-</span>
                    <input
                      type="number"
                      placeholder="Máx"
                      value={precioMax}
                      onChange={(e) => setPrecioMax(e.target.value)}
                      className="precio-input"
                      min="0"
                      step="0.01"
                    />
                  </div>
                </div>

                <div className="filtro-grupo">
                  <label className="filtro-checkbox">
                    <input
                      type="checkbox"
                      checked={soloConPrecio}
                      onChange={(e) => setSoloConPrecio(e.target.checked)}
                    />
                    <span>Solo productos con precio</span>
                  </label>
                </div>

                {(precioMin || precioMax || soloConPrecio || ordenamiento !== 'relevancia') && (
                  <button
                    className="btn-limpiar-filtros"
                    onClick={() => {
                      setPrecioMin('');
                      setPrecioMax('');
                      setSoloConPrecio(false);
                      setOrdenamiento('relevancia');
                    }}
                  >
                    <span className="material-icons-outlined">clear</span>
                    Limpiar filtros
                  </button>
                )}
              </div>
            )}
          </div>

          <div className={`productos-list ${vistaProductos === 'mosaico' ? 'productos-mosaico' : ''}`}>
            {loadingProductos ? (
              <div className="loading-state">Cargando productos...</div>
            ) : getProductosFiltrados().length === 0 ? (
              <div className="empty-state-productos">
                <span className="material-icons-outlined">inventory_2</span>
                <p>No se encontraron productos</p>
              </div>
            ) : (
              getProductosFiltrados().map((producto) => (
                <div key={producto.codProducto} className="producto-card">
                  <div className="producto-image" onClick={() => abrirModal(producto)} style={{ cursor: 'pointer' }}>
                    <img
                      src={producto.imagenUrl || DEFAULT_PRODUCT_IMAGE}
                      alt={producto.descripcion}
                    />
                    <div className="image-overlay">
                      <span className="material-icons-outlined">zoom_in</span>
                    </div>
                  </div>
                  <div className="producto-info">
                    <div className="producto-header">
                      <strong className="producto-codigo">{producto.codProducto}</strong>
                    </div>
                    <p className="producto-descripcion">{producto.descripcion}</p>

                    <div className="producto-precios">
                      {(producto.precioLista !== undefined && producto.precioLista !== null) && (
                        <>
                          <div className="precios-row">
                            <div className="precio-compacto">
                              <span className="precio-label-compacto">Precio Lista:</span>
                              <span className="precio-valor-compacto">${Number(producto.precioLista).toFixed(2)}</span>
                            </div>
                            <div className="precio-compacto precio-venta-compacto">
                              <span className="precio-label-compacto">Precio Venta:</span>
                              <span className="precio-valor-compacto">${Number(producto.precioVenta).toFixed(2)}</span>
                            </div>
                          </div>
                          {producto.descuentoPorcentaje > 0 && (
                            <div className="descuento-badge">
                              -{Number(producto.descuentoPorcentaje).toFixed(0)}%
                            </div>
                          )}
                        </>
                      )}
                      {producto.descripcionBonificacion && (
                        <div className="bonificacion-info">
                          <span className="material-icons-outlined">card_giftcard</span>
                          <span>{producto.descripcionBonificacion}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="producto-actions">
                    <div className="cantidad-selector">
                      <button
                        onClick={() => decrementarCantidad(producto.codProducto)}
                        className="btn-cantidad"
                        disabled={getCantidadProducto(producto.codProducto) === 0}
                      >
                        <span className="material-icons-outlined">remove</span>
                      </button>
                      <input
                        type="number"
                        className="cantidad-input"
                        value={getCantidadProducto(producto.codProducto)}
                        onChange={(e) => {
                          const valor = parseInt(e.target.value) || 0;
                          setCantidadesProductos(prev => ({
                            ...prev,
                            [producto.codProducto]: Math.max(0, valor)
                          }));
                        }}
                        min="0"
                      />
                      <button
                        onClick={() => incrementarCantidad(producto.codProducto)}
                        className="btn-cantidad"
                      >
                        <span className="material-icons-outlined">add</span>
                      </button>
                    </div>
                    <button
                      onClick={() => agregarAlCarrito(producto)}
                      className="btn-agregar-carrito"
                      disabled={getCantidadProducto(producto.codProducto) === 0}
                    >
                      <span className="material-icons-outlined">add_shopping_cart</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Splitter resizable */}
        <div
          className={`resize-splitter ${isResizing ? 'resizing' : ''}`}
          onMouseDown={handleMouseDown}
        >
          <div className="splitter-handle"></div>
        </div>

        {/* Columna derecha: Carrito y formulario */}
        <div className="carrito-section" style={{ width: `${carritoWidth}px` }}>
          <div className="section-header">
            <h2>Mi Pedido</h2>
            <div className="carrito-header-info">
              <span className="carrito-count">{carrito.length} productos</span>
              {Object.keys(validaciones).length > 0 && (
                <span className="validacion-badge" title="Hay advertencias en el carrito">
                  <span className="material-icons-outlined">warning</span>
                  {Object.keys(validaciones).length}
                </span>
              )}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="pedido-form">
            {/* Selector de dirección */}
            {direcciones.length > 0 && (
              <div className="form-group">
                <label htmlFor="direccion">
                  <span className="material-icons-outlined">place</span>
                  Dirección de Entrega
                </label>
                <select
                  id="direccion"
                  value={direccionSeleccionada}
                  onChange={(e) => setDireccionSeleccionada(e.target.value)}
                  className="form-control"
                >
                  {direcciones.map((dir) => (
                    <option key={dir.codDireccion} value={dir.codDireccion}>
                      {dir.direccion || dir.codDireccion}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Número de OC */}
            <div className="form-group">
              <label htmlFor="numeroOC">Número de Orden de Compra</label>
              <input
                type="text"
                id="numeroOC"
                value={numeroOC}
                onChange={(e) => setNumeroOC(e.target.value)}
                className="form-control"
                placeholder="Ingrese su número de OC (opcional)"
              />
            </div>

            {/* Observaciones */}
            <div className="form-group">
              <label htmlFor="observaciones">Observaciones</label>
              <textarea
                id="observaciones"
                value={observaciones}
                onChange={(e) => setObservaciones(e.target.value)}
                className="form-control"
                rows={3}
                placeholder="Comentarios adicionales sobre el pedido"
              />
            </div>

            {/* Items del carrito */}
            <div className="carrito-items">
              {carrito.length === 0 ? (
                <div className="empty-cart">
                  <span className="material-icons-outlined">shopping_cart</span>
                  <p>El carrito está vacío</p>
                  <small>Agregue productos del catálogo</small>
                </div>
              ) : (
                carrito.map((item) => {
                  const warnings = validaciones[item.producto.codProducto] || [];
                  const tieneWarnings = warnings.length > 0;

                  return (
                    <div key={item.producto.codProducto} className={`carrito-item ${tieneWarnings ? 'has-warnings' : ''}`}>
                      <div className="item-header">
                        <div className="item-image-small">
                          <img
                            src={item.producto.imagenUrl || DEFAULT_PRODUCT_IMAGE}
                            alt={item.producto.descripcion}
                          />
                        </div>
                        <div className="item-info-header">
                          <strong>{item.producto.codProducto}</strong>
                          <p className="item-descripcion">{item.producto.descripcion}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => eliminarDelCarrito(item.producto.codProducto)}
                          className="btn-eliminar"
                          title="Eliminar"
                        >
                          <span className="material-icons-outlined">delete</span>
                        </button>
                      </div>

                      {/* Mostrar advertencias si existen */}
                      {tieneWarnings && (
                        <div className="item-warnings">
                          {warnings.map((warning, idx) => (
                            <div key={idx} className="warning-message">
                              <span className="material-icons-outlined">warning</span>
                              <span>{warning}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="item-details">
                      <div className="item-cantidad">
                        <label>Cantidad</label>
                        <div className="cantidad-selector-carrito">
                          <button
                            type="button"
                            onClick={() => actualizarCantidad(item.producto.codProducto, item.cantidad - 1)}
                            className="btn-cantidad-carrito"
                          >
                            <span className="material-icons-outlined">remove</span>
                          </button>
                          <input
                            type="number"
                            className="cantidad-input-carrito"
                            value={item.cantidad}
                            onChange={(e) => {
                              const valor = parseInt(e.target.value) || 1;
                              actualizarCantidad(item.producto.codProducto, Math.max(1, valor));
                            }}
                            min="1"
                          />
                          <button
                            type="button"
                            onClick={() => actualizarCantidad(item.producto.codProducto, item.cantidad + 1)}
                            className="btn-cantidad-carrito"
                          >
                            <span className="material-icons-outlined">add</span>
                          </button>
                        </div>
                      </div>

                      <div className="item-pricing-info">
                        <div className="precio-info-row">
                          <span className="info-label">Precio Lista:</span>
                          <span className="info-value">${item.precioLista.toFixed(2)}</span>
                        </div>
                        {item.descuento > 0 && (
                          <div className="precio-info-row descuento">
                            <span className="info-label">Descuento:</span>
                            <span className="info-value">{item.descuento.toFixed(0)}%</span>
                          </div>
                        )}
                        <div className="precio-info-row precio-venta">
                          <span className="info-label">Precio Venta:</span>
                          <span className="info-value">${item.precioVenta.toFixed(2)}</span>
                        </div>
                        {item.cantBonif > 0 && (
                          <div className="precio-info-row bonificacion">
                            <span className="material-icons-outlined">card_giftcard</span>
                            <span className="info-label">Bonificación:</span>
                            <span className="info-value">{item.cantBonif} unidades</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="item-subtotal">
                      Subtotal: <strong>${(item.cantidad * item.precioVenta).toFixed(2)}</strong>
                    </div>
                  </div>
                  );
                })
              )}
            </div>

            {/* Total y botones */}
            {carrito.length > 0 && (
              <div className="pedido-footer">
                <div className="total-pedido">
                  <strong>TOTAL:</strong>
                  <span className="total-amount">${calcularTotal().toFixed(2)}</span>
                </div>
                <div className="footer-actions">
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={limpiarCarrito}
                    disabled={loading}
                  >
                    <span className="material-icons-outlined">clear</span>
                    Limpiar Carrito
                  </button>
                  <button
                    type="submit"
                    className="btn-submit"
                    disabled={loading || carrito.length === 0}
                  >
                    <span className="material-icons-outlined">send</span>
                    {loading ? 'Enviando pedido...' : 'Enviar Pedido'}
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>
      </div>

      {/* Modal de vista previa del producto */}
      {productoModal && (
        <div className="modal-overlay" onClick={cerrarModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={cerrarModal}>
              <span className="material-icons-outlined">close</span>
            </button>

            <div className="modal-body">
              <div className="modal-image-section">
                <img
                  src={productoModal.imagenUrl || DEFAULT_PRODUCT_IMAGE}
                  alt={productoModal.descripcion}
                  className="modal-product-image"
                />
              </div>

              <div className="modal-info-section">
                <div className="modal-header">
                  <h2>{productoModal.descripcion}</h2>
                  <span className="modal-codigo">Código: {productoModal.codProducto}</span>
                </div>

                <div className="modal-precios">
                  {productoModal.precioLista !== undefined && productoModal.precioLista !== null && (
                    <>
                      <div className="modal-precio-item">
                        <span className="modal-precio-label">Precio Lista:</span>
                        <span className="modal-precio-valor">${Number(productoModal.precioLista).toFixed(2)}</span>
                      </div>
                      <div className="modal-precio-item precio-venta-destacado">
                        <span className="modal-precio-label">Precio Venta:</span>
                        <span className="modal-precio-valor">${Number(productoModal.precioVenta).toFixed(2)}</span>
                      </div>
                      {productoModal.descuentoPorcentaje > 0 && (
                        <div className="modal-descuento">
                          <span className="material-icons-outlined">local_offer</span>
                          <span>Descuento: {Number(productoModal.descuentoPorcentaje).toFixed(0)}%</span>
                        </div>
                      )}
                    </>
                  )}
                  {productoModal.descripcionBonificacion && (
                    <div className="modal-bonificacion">
                      <span className="material-icons-outlined">card_giftcard</span>
                      <span>{productoModal.descripcionBonificacion}</span>
                    </div>
                  )}
                </div>

                <div className="modal-cantidad-section">
                  <label>Cantidad:</label>
                  <div className="modal-cantidad-controls">
                    <button
                      className="btn-cantidad"
                      onClick={() => setCantidadModal(Math.max(1, cantidadModal - 1))}
                    >
                      <span className="material-icons-outlined">remove</span>
                    </button>
                    <input
                      type="number"
                      value={cantidadModal}
                      onChange={(e) => setCantidadModal(Math.max(1, parseInt(e.target.value) || 1))}
                      className="modal-cantidad-input"
                      min="1"
                    />
                    <button
                      className="btn-cantidad"
                      onClick={() => setCantidadModal(cantidadModal + 1)}
                    >
                      <span className="material-icons-outlined">add</span>
                    </button>
                  </div>
                </div>

                <div className="modal-total">
                  <span>Subtotal:</span>
                  <strong>${(cantidadModal * productoModal.precioVenta).toFixed(2)}</strong>
                </div>

                <div className="modal-actions">
                  <button className="btn-secondary" onClick={cerrarModal}>
                    Cancelar
                  </button>
                  <button className="btn-submit" onClick={agregarDesdeModal}>
                    <span className="material-icons-outlined">add_shopping_cart</span>
                    Agregar al Carrito
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CargaPedidosPage;
