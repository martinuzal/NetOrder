import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Logo } from '../common';
import NotificationCenter from '../notifications/NotificationCenter';
import './Sidebar.css';

interface MenuItem {
  id: string;
  label: string;
  icon: string;
  path?: string;
  children?: MenuItem[];
}

interface PinnedItem {
  id: string;
  label: string;
  icon: string;
  path: string;
}

interface Cliente {
  codCliente: string;
  nombre: string;
  razonSocial?: string;
}

const menuItems: MenuItem[] = [
  {
    id: 'maestros',
    label: 'Maestros',
    icon: 'folder',
    children: [
      {
        id: 'clientes',
        label: 'Clientes',
        icon: 'people',
        children: [
          { id: 'clientes-crud', label: 'Administración de Clientes', icon: 'person', path: '/clientes' },
          { id: 'cuenta-corriente', label: 'Cuenta Corriente', icon: 'account_balance_wallet', path: '/clientes/cuenta-corriente' },
          { id: 'eficiencia', label: 'Eficiencia', icon: 'map', path: '/clientes/eficiencia' },
          { id: 'dashboard-cliente-gerencial', label: 'Dashboard Cliente', icon: 'analytics', path: '/dashboard-cliente-gerencial' },
        ]
      },
      {
        id: 'productos',
        label: 'Productos',
        icon: 'inventory_2',
        path: '/productos'
      },
      {
        id: 'fuerza-ventas',
        label: 'Fuerza de Ventas',
        icon: 'groups',
        children: [
          { id: 'vendedores', label: 'Vendedores', icon: 'badge', path: '/vendedores' },
          { id: 'supervisores', label: 'Supervisores', icon: 'manage_accounts', path: '/supervisores' },
          { id: 'dashboard-vendedor', label: 'Dashboard Vendedor', icon: 'person_search', path: '/dashboard-vendedor' },
        ]
      }
    ]
  },
  {
    id: 'condiciones',
    label: 'Condiciones Comerciales',
    icon: 'business_center',
    children: [
      { id: 'politicas-precios', label: 'Políticas de Precios', icon: 'sell', path: '/admin/politicas-comerciales?tab=precios' },
      { id: 'politicas-bonificaciones', label: 'Políticas de Bonificaciones', icon: 'card_giftcard', path: '/admin/politicas-comerciales?tab=bonificaciones' },
      { id: 'politicas-descuentos', label: 'Políticas de Descuentos', icon: 'local_offer', path: '/admin/politicas-comerciales?tab=descuentos' },
      { id: 'grupo-precios', label: 'Grupos de Precios', icon: 'workspaces', path: '/grupos-precios' },
      { id: 'lista-precios', label: 'Listas de Precios', icon: 'price_check', path: '/listas-precios' },
    ]
  },
  {
    id: 'asignaciones',
    label: 'Asignaciones',
    icon: 'link',
    path: '/asignacion-clientes'
  },
  {
    id: 'operaciones',
    label: 'Consulta de Operaciones',
    icon: 'assessment',
    children: [
      { id: 'pedidos', label: 'Pedidos', icon: 'shopping_cart', path: '/pedidos' },
      { id: 'devoluciones', label: 'Devoluciones', icon: 'undo', path: '/devoluciones' },
      { id: 'cobranzas', label: 'Cobranzas', icon: 'payments', path: '/cobranzas' },
      { id: 'visitas', label: 'Visitas', icon: 'place', path: '/visitas' },
      { id: 'liquidaciones', label: 'Liquidaciones', icon: 'receipt_long', path: '/liquidaciones' },
    ]
  },
  {
    id: 'tareas',
    label: 'Tareas y Seguimiento',
    icon: 'task_alt',
    path: '/tareas'
  },
  {
    id: 'promociones',
    label: 'Promociones',
    icon: 'local_offer',
    path: '/promociones'
  },
  {
    id: 'administracion',
    label: 'Administración',
    icon: 'settings',
    children: [
      { id: 'configuracion', label: 'Configuración', icon: 'tune', path: '/admin/configuracion' },
      { id: 'importacion-polcom', label: 'Importación Condiciones Comerciales', icon: 'upload_file', path: '/admin/importacion-polcom' },
      { id: 'bancos', label: 'Bancos', icon: 'account_balance', path: '/admin/bancos' },
      { id: 'canales', label: 'Canales', icon: 'tv', path: '/admin/canales' },
      { id: 'devo-motivos', label: 'Motivos de Devolución', icon: 'list_alt', path: '/admin/devo-motivos' },
      { id: 'usuarios-moviles', label: 'Usuarios Móviles', icon: 'smartphone', path: '/usuarios-moviles' },
      { id: 'usuarios-online', label: 'Usuarios Online', icon: 'language', path: '/usuarios-online' },
    ]
  },
  {
    id: 'reportes',
    label: 'Dashboard / Reportes',
    icon: 'analytics',
    children: [
      { id: 'dashboard', label: 'Dashboard', icon: 'dashboard', path: '/dashboard' },
      { id: 'reportes-avanzados', label: 'Reportes Avanzados', icon: 'assessment', path: '/reportes/avanzados' },
      { id: 'reportes-ventas', label: 'Reportes de Ventas', icon: 'point_of_sale', path: '/reportes/ventas' },
      { id: 'reportes-cobranzas', label: 'Reportes de Cobranzas', icon: 'monetization_on', path: '/reportes/cobranzas' },
      { id: 'reportes-visitas', label: 'Reportes de Visitas', icon: 'location_on', path: '/reportes/visitas' },
    ]
  },
  {
    id: 'separator-1',
    label: '',
    icon: '',
  },
  {
    id: 'operacion-cliente',
    label: 'Operación del Cliente',
    icon: 'person_search',
    children: [
      { id: 'dashboard-cliente', label: 'Dashboard', icon: 'dashboard', path: '/cliente/dashboard' },
      { id: 'carga-pedidos', label: 'Carga de Pedidos', icon: 'add_shopping_cart', path: '/carga-pedidos' },
      { id: 'mis-pedidos-cliente', label: 'Mis Pedidos', icon: 'shopping_bag', path: '/cliente/mis-pedidos' },
      { id: 'cuenta-corriente-cliente', label: 'Cuenta Corriente', icon: 'account_balance_wallet', path: '/cliente/cuenta-corriente' }
    ]
  }
];

const PINNED_ITEMS_KEY = 'sidebar-pinned-items';
const FAVORITES_KEY = 'sidebar-favorites';
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5285/api';

const Sidebar = () => {
  const [isOpen, setIsOpen] = useState(true);
  const [expandedItems, setExpandedItems] = useState<string[]>(['maestros']);
  const [pinnedItems, setPinnedItems] = useState<PinnedItem[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [draggedItem, setDraggedItem] = useState<MenuItem | null>(null);
  const [clienteSeleccionado, setClienteSeleccionado] = useState<Cliente | null>(null);
  const [busquedaCliente, setBusquedaCliente] = useState('');
  const [clientesSugeridos, setClientesSugeridos] = useState<Cliente[]>([]);
  const [mostrarSugerencias, setMostrarSugerencias] = useState(false);
  const [loadingClientes, setLoadingClientes] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // Load pinned items from localStorage on mount
  useEffect(() => {
    const savedPinned = localStorage.getItem(PINNED_ITEMS_KEY);
    if (savedPinned) {
      try {
        setPinnedItems(JSON.parse(savedPinned));
      } catch (e) {
        console.error('Error loading pinned items:', e);
      }
    }
  }, []);

  // Load favorites from localStorage on mount
  useEffect(() => {
    const savedFavorites = localStorage.getItem(FAVORITES_KEY);
    if (savedFavorites) {
      try {
        setFavorites(JSON.parse(savedFavorites));
      } catch (e) {
        console.error('Error loading favorites:', e);
      }
    }
  }, []);

  // Save favorites to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
  }, [favorites]);

  // Load cliente seleccionado from localStorage on mount
  useEffect(() => {
    const savedCliente = localStorage.getItem('clienteSeleccionado');
    if (savedCliente) {
      try {
        setClienteSeleccionado(JSON.parse(savedCliente));
      } catch (e) {
        console.error('Error loading selected client:', e);
      }
    }
  }, []);

  // Listen for clienteSeleccionado event from other components
  useEffect(() => {
    const handleClienteSeleccionado = () => {
      const savedCliente = localStorage.getItem('clienteSeleccionado');
      if (savedCliente) {
        try {
          setClienteSeleccionado(JSON.parse(savedCliente));
        } catch (e) {
          console.error('Error loading selected client from event:', e);
        }
      }
    };

    window.addEventListener('clienteSeleccionado', handleClienteSeleccionado);

    return () => {
      window.removeEventListener('clienteSeleccionado', handleClienteSeleccionado);
    };
  }, []);

  // Save pinned items to localStorage whenever they change
  useEffect(() => {
    if (pinnedItems.length >= 0) {
      localStorage.setItem(PINNED_ITEMS_KEY, JSON.stringify(pinnedItems));
    }
  }, [pinnedItems]);

  // Buscar clientes con debounce
  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      if (busquedaCliente.length >= 2) {
        buscarClientes(busquedaCliente);
      } else {
        setClientesSugeridos([]);
      }
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [busquedaCliente]);

  const buscarClientes = async (termino: string) => {
    try {
      setLoadingClientes(true);
      const response = await fetch(`${API_URL}/clientes?search=${encodeURIComponent(termino)}&pageSize=10`);
      const data = await response.json();
      // El endpoint devuelve un array directo, no un objeto con items
      setClientesSugeridos(Array.isArray(data) ? data : (data.items || []));
      setMostrarSugerencias(true);
    } catch (error) {
      console.error('Error buscando clientes:', error);
      setClientesSugeridos([]);
    } finally {
      setLoadingClientes(false);
    }
  };

  const seleccionarCliente = (cliente: Cliente) => {
    const clienteData = {
      codCliente: cliente.codCliente,
      nombre: cliente.razonSocial || cliente.nombre
    };
    setClienteSeleccionado(clienteData);
    localStorage.setItem('clienteSeleccionado', JSON.stringify(clienteData));
    setBusquedaCliente('');
    setMostrarSugerencias(false);
    setClientesSugeridos([]);
  };

  const limpiarClienteSeleccionado = () => {
    setClienteSeleccionado(null);
    localStorage.removeItem('clienteSeleccionado');
  };

  const irACargaPedidos = () => {
    if (clienteSeleccionado) {
      navigate(`/carga-pedidos?cliente=${clienteSeleccionado.codCliente}&nombreCliente=${encodeURIComponent(clienteSeleccionado.nombre)}`);
    }
  };

  // Favorites functions
  const toggleFavorite = (itemId: string) => {
    setFavorites(prev =>
      prev.includes(itemId)
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    );
  };

  const isFavorite = (itemId: string) => {
    return favorites.includes(itemId);
  };

  // Get all menu items with paths (flatten nested structure)
  const getAllMenuItemsWithPaths = (): MenuItem[] => {
    const items: MenuItem[] = [];
    const traverse = (menuItem: MenuItem) => {
      if (menuItem.path) {
        items.push(menuItem);
      }
      if (menuItem.children) {
        menuItem.children.forEach(traverse);
      }
    };
    menuItems.forEach(traverse);
    return items;
  };

  // Get favorite items
  const getFavoriteItems = (): MenuItem[] => {
    const allItems = getAllMenuItemsWithPaths();
    return favorites
      .map(favId => allItems.find(item => item.id === favId))
      .filter((item): item is MenuItem => item !== undefined);
  };

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  const toggleItem = (itemId: string) => {
    setExpandedItems(prev =>
      prev.includes(itemId)
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    );
  };

  const isActive = (path?: string) => {
    if (!path) return false;
    return location.pathname === path;
  };

  // Drag and drop handlers for menu items to pinned section
  const handleMenuItemDragStart = (e: React.DragEvent, item: MenuItem) => {
    if (!item.path) return; // Only allow dragging items with paths
    setDraggedItem(item);
    e.dataTransfer.effectAllowed = 'copy';
    e.dataTransfer.setData('application/json', JSON.stringify(item));
  };

  const handlePinnedAreaDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  };

  const handlePinnedAreaDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (draggedItem && draggedItem.path) {
      // Check if item is not already pinned
      if (!pinnedItems.some(pi => pi.id === draggedItem.id)) {
        const newPinnedItem: PinnedItem = {
          id: draggedItem.id,
          label: draggedItem.label,
          icon: draggedItem.icon,
          path: draggedItem.path
        };
        setPinnedItems([...pinnedItems, newPinnedItem]);
      }
    }
    setDraggedItem(null);
  };

  // Drag and drop handlers for reordering pinned items
  const handlePinnedItemDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', index.toString());
  };

  const handlePinnedItemDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';

    if (draggedIndex === null || draggedIndex === index) return;

    // Reorder items
    const items = [...pinnedItems];
    const draggedItem = items[draggedIndex];
    items.splice(draggedIndex, 1);
    items.splice(index, 0, draggedItem);

    setPinnedItems(items);
    setDraggedIndex(index);
  };

  const handlePinnedItemDragEnd = () => {
    setDraggedIndex(null);
  };

  // Handler for removing pinned items (drag to remove zone or click to remove)
  const handleRemovePinnedItem = (itemId: string) => {
    setPinnedItems(pinnedItems.filter(item => item.id !== itemId));
  };

  const handleRemoveZoneDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleRemoveZoneDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (draggedIndex !== null) {
      const items = [...pinnedItems];
      items.splice(draggedIndex, 1);
      setPinnedItems(items);
      setDraggedIndex(null);
    }
  };

  const renderMenuItem = (item: MenuItem, level: number = 0) => {
    // Render separator
    if (item.id.startsWith('separator')) {
      return (
        <div key={item.id} className="menu-separator">
          {isOpen && <hr />}
        </div>
      );
    }

    const hasChildren = item.children && item.children.length > 0;
    const isExpanded = expandedItems.includes(item.id);
    const active = isActive(item.path);

    return (
      <div
        key={item.id}
        className={`menu-item-container level-${level}`}
        data-category={item.id}
        draggable={!!item.path && !hasChildren}
        onDragStart={(e) => item.path && !hasChildren && handleMenuItemDragStart(e, item)}
      >
        {item.path && !hasChildren ? (
          <div className="menu-item-wrapper">
            <Link
              to={(item.id === 'carga-pedidos' || item.id === 'cuenta-corriente-cliente' || item.id === 'dashboard-cliente' || item.id === 'mis-pedidos-cliente') && clienteSeleccionado
                ? `${item.path}?cliente=${clienteSeleccionado.codCliente}&nombreCliente=${encodeURIComponent(clienteSeleccionado.nombre)}`
                : item.path}
              className={`menu-item ${active ? 'active' : ''} ${(item.id === 'carga-pedidos' || item.id === 'cuenta-corriente-cliente' || item.id === 'dashboard-cliente' || item.id === 'mis-pedidos-cliente') && !clienteSeleccionado ? 'disabled' : ''}`}
              onClick={(e) => {
                if ((item.id === 'carga-pedidos' || item.id === 'cuenta-corriente-cliente' || item.id === 'dashboard-cliente' || item.id === 'mis-pedidos-cliente') && !clienteSeleccionado) {
                  e.preventDefault();
                }
              }}
            >
              <span className="material-icons-outlined menu-icon">{item.icon}</span>
              {isOpen && (
                <>
                  <span className="menu-label">{item.label}</span>
                </>
              )}
            </Link>
            {isOpen && (
              <button
                className={`favorite-btn ${isFavorite(item.id) ? 'is-favorite' : ''}`}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  toggleFavorite(item.id);
                }}
                title={isFavorite(item.id) ? 'Quitar de favoritos' : 'Agregar a favoritos'}
              >
                <span className="material-icons-outlined">
                  {isFavorite(item.id) ? 'star' : 'star_outline'}
                </span>
              </button>
            )}
          </div>
        ) : (
          <div
            className={`menu-item ${hasChildren ? 'has-children' : ''}`}
            onClick={() => hasChildren && toggleItem(item.id)}
          >
            <span className="material-icons-outlined menu-icon">{item.icon}</span>
            {isOpen && (
              <>
                <span className="menu-label">{item.label}</span>
                {hasChildren && (
                  <span className={`material-icons-outlined expand-icon ${isExpanded ? 'expanded' : ''}`}>
                    {isExpanded ? 'expand_more' : 'chevron_right'}
                  </span>
                )}
              </>
            )}
          </div>
        )}

        {hasChildren && isExpanded && isOpen && (
          <div className="submenu">
            {/* Selector de cliente para Operación del Cliente */}
            {item.id === 'operacion-cliente' && (
              <div className="cliente-selector-container">
                {!clienteSeleccionado ? (
                  <div className="cliente-search">
                    <div className="search-input-wrapper">
                      <span className="material-icons-outlined search-icon">search</span>
                      <input
                        type="text"
                        placeholder="Buscar cliente..."
                        value={busquedaCliente}
                        onChange={(e) => setBusquedaCliente(e.target.value)}
                        onFocus={() => busquedaCliente.length >= 2 && setMostrarSugerencias(true)}
                        className="cliente-search-input"
                      />
                    </div>
                    {mostrarSugerencias && clientesSugeridos.length > 0 && (
                      <div className="clientes-sugerencias">
                        {clientesSugeridos.map((cliente) => (
                          <div
                            key={cliente.codCliente}
                            className="cliente-sugerencia"
                            onClick={() => seleccionarCliente(cliente)}
                          >
                            <span className="cliente-codigo">{cliente.codCliente}</span>
                            <span className="cliente-nombre">{cliente.nombre}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    {loadingClientes && (
                      <div className="loading-clientes">Buscando...</div>
                    )}
                  </div>
                ) : (
                  <div className="cliente-seleccionado">
                    <div className="cliente-contenido">
                      <span className="cliente-id">{clienteSeleccionado.codCliente}</span>
                      <span className="cliente-txt">{clienteSeleccionado.nombre}</span>
                    </div>
                    <button
                      className="btn-limpiar-cliente"
                      onClick={limpiarClienteSeleccionado}
                      title="Cambiar cliente"
                    >
                      <span className="material-icons-outlined">close</span>
                    </button>
                  </div>
                )}
              </div>
            )}
            {item.children!.map(child => renderMenuItem(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={`sidebar ${isOpen ? 'open' : 'closed'}`}>
      <div className="sidebar-header">
        <button className="toggle-btn" onClick={toggleSidebar}>
          <span className="material-icons-outlined hamburger-icon">menu</span>
        </button>
        {isOpen && (
          <Link to="/dashboard" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center' }}>
            <Logo size={32} variant="full" />
          </Link>
        )}
        <NotificationCenter />
      </div>

      <div className="sidebar-content">
        {/* Favorites Section */}
        {getFavoriteItems().length > 0 && (
          <div className="menu-section favorites-section">
            {isOpen && <div className="section-title">Accesos Rápidos</div>}
            <div className="favorites-list">
              {getFavoriteItems().map((item) => {
                const active = isActive(item.path);
                return (
                  <Link
                    key={item.id}
                    to={item.path!}
                    className={`favorite-item ${active ? 'active' : ''}`}
                  >
                    <span className="material-icons-outlined menu-icon">{item.icon}</span>
                    {isOpen && <span className="menu-label">{item.label}</span>}
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        <div className="menu-section pinned-section">
          {isOpen && <div className="section-title">Productos fijados</div>}
          {isOpen && <div className="section-subtitle">Arrastra elementos aquí para fijarlos</div>}

          <div
            className={`pinned-drop-zone ${pinnedItems.length === 0 ? 'empty' : ''}`}
            onDragOver={handlePinnedAreaDragOver}
            onDrop={handlePinnedAreaDrop}
          >
            {pinnedItems.length === 0 && isOpen ? (
              <div className="pinned-empty-message">
                <span className="material-icons-outlined">push_pin</span>
                <span>Arrastra módulos aquí</span>
              </div>
            ) : (
              pinnedItems.map((item, index) => {
                const active = isActive(item.path);
                return (
                  <div
                    key={item.id}
                    className={`pinned-item ${active ? 'active' : ''} ${draggedIndex === index ? 'dragging' : ''}`}
                    draggable
                    onDragStart={(e) => handlePinnedItemDragStart(e, index)}
                    onDragOver={(e) => handlePinnedItemDragOver(e, index)}
                    onDragEnd={handlePinnedItemDragEnd}
                  >
                    <Link to={item.path} className="pinned-item-link">
                      <span className="material-icons-outlined menu-icon">{item.icon}</span>
                      {isOpen && <span className="menu-label">{item.label}</span>}
                    </Link>
                    {isOpen && (
                      <button
                        className="remove-pinned-btn"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleRemovePinnedItem(item.id);
                        }}
                        title="Quitar de fijados"
                      >
                        <span className="material-icons-outlined">close</span>
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {pinnedItems.length > 0 && isOpen && (
            <div
              className="remove-zone"
              onDragOver={handleRemoveZoneDragOver}
              onDrop={handleRemoveZoneDrop}
            >
              <span className="material-icons-outlined">delete</span>
              <span>Arrastra aquí para quitar</span>
            </div>
          )}
        </div>

        <div className="menu-section">
          {isOpen && <div className="section-title">Módulos</div>}
          {menuItems.map(item => renderMenuItem(item))}
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
