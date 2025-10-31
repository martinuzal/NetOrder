import { useNotifications } from '../../contexts/NotificationContext';
import type { NotificationType, NotificationCategory } from '../../types/notification';
import './NotificationDemo.css';

const NotificationDemo = () => {
  const { addNotification, settings, updateSettings } = useNotifications();

  const sendTestNotification = (type: NotificationType, category: NotificationCategory) => {
    const messages = {
      pedido: {
        info: { title: 'Nuevo pedido recibido', message: 'El pedido #12345 ha sido recibido y está en proceso' },
        success: { title: 'Pedido confirmado', message: 'El pedido #12345 ha sido confirmado exitosamente' },
        warning: { title: 'Pedido pendiente', message: 'El pedido #12345 requiere aprobación' },
        error: { title: 'Error en pedido', message: 'No se pudo procesar el pedido #12345' },
      },
      cliente: {
        info: { title: 'Cliente actualizado', message: 'Los datos del cliente han sido actualizados' },
        success: { title: 'Cliente creado', message: 'El cliente Acme Corp ha sido creado exitosamente' },
        warning: { title: 'Cliente inactivo', message: 'El cliente no ha realizado compras en 90 días' },
        error: { title: 'Error al guardar', message: 'No se pudieron guardar los datos del cliente' },
      },
      stock: {
        info: { title: 'Stock actualizado', message: 'El inventario ha sido actualizado' },
        success: { title: 'Stock repuesto', message: 'Se ha recibido el stock del producto XYZ' },
        warning: { title: 'Stock bajo', message: 'El producto ABC tiene solo 5 unidades disponibles' },
        error: { title: 'Stock crítico', message: 'El producto DEF está agotado' },
      },
      tarea: {
        info: { title: 'Tarea asignada', message: 'Se te ha asignado una nueva tarea' },
        success: { title: 'Tarea completada', message: 'La tarea "Revisar inventario" ha sido completada' },
        warning: { title: 'Tarea pendiente', message: 'Tienes 3 tareas pendientes para hoy' },
        error: { title: 'Tarea vencida', message: 'La tarea "Llamar a cliente" está vencida' },
      },
      sistema: {
        info: { title: 'Actualización disponible', message: 'Hay una nueva versión del sistema disponible' },
        success: { title: 'Sistema actualizado', message: 'El sistema se ha actualizado correctamente' },
        warning: { title: 'Mantenimiento programado', message: 'El sistema estará en mantenimiento mañana a las 10:00' },
        error: { title: 'Error del sistema', message: 'Se ha detectado un error en el módulo de reportes' },
      },
    };

    const { title, message } = messages[category][type];

    addNotification({
      type,
      category,
      title,
      message,
      actionUrl: category === 'pedido' ? '/pedidos' : undefined,
      actionLabel: category === 'pedido' ? 'Ver pedido' : undefined,
    });
  };

  return (
    <div className="notification-demo">
      <div className="notification-demo-header">
        <h2>Sistema de Notificaciones - Demo</h2>
        <p>Prueba las diferentes tipos y categorías de notificaciones</p>
      </div>

      <div className="notification-demo-settings">
        <h3>Configuración</h3>
        <div className="settings-grid">
          <label className="setting-item">
            <input
              type="checkbox"
              checked={settings.enabled}
              onChange={(e) => updateSettings({ enabled: e.target.checked })}
            />
            <span>Notificaciones habilitadas</span>
          </label>
          <label className="setting-item">
            <input
              type="checkbox"
              checked={settings.sound}
              onChange={(e) => updateSettings({ sound: e.target.checked })}
            />
            <span>Sonido</span>
          </label>
          <label className="setting-item">
            <input
              type="checkbox"
              checked={settings.desktop}
              onChange={(e) => updateSettings({ desktop: e.target.checked })}
            />
            <span>Notificaciones del navegador</span>
          </label>
        </div>

        <h4>Categorías habilitadas:</h4>
        <div className="settings-grid">
          <label className="setting-item">
            <input
              type="checkbox"
              checked={settings.categories.pedido}
              onChange={(e) => updateSettings({ categories: { ...settings.categories, pedido: e.target.checked } })}
            />
            <span>Pedidos</span>
          </label>
          <label className="setting-item">
            <input
              type="checkbox"
              checked={settings.categories.cliente}
              onChange={(e) => updateSettings({ categories: { ...settings.categories, cliente: e.target.checked } })}
            />
            <span>Clientes</span>
          </label>
          <label className="setting-item">
            <input
              type="checkbox"
              checked={settings.categories.stock}
              onChange={(e) => updateSettings({ categories: { ...settings.categories, stock: e.target.checked } })}
            />
            <span>Stock</span>
          </label>
          <label className="setting-item">
            <input
              type="checkbox"
              checked={settings.categories.tarea}
              onChange={(e) => updateSettings({ categories: { ...settings.categories, tarea: e.target.checked } })}
            />
            <span>Tareas</span>
          </label>
          <label className="setting-item">
            <input
              type="checkbox"
              checked={settings.categories.sistema}
              onChange={(e) => updateSettings({ categories: { ...settings.categories, sistema: e.target.checked } })}
            />
            <span>Sistema</span>
          </label>
        </div>
      </div>

      <div className="notification-demo-buttons">
        <h3>Probar Notificaciones</h3>

        <div className="category-section">
          <h4>
            <span className="material-icons-outlined">shopping_cart</span>
            Pedidos
          </h4>
          <div className="button-group">
            <button className="btn-demo info" onClick={() => sendTestNotification('info', 'pedido')}>
              Info
            </button>
            <button className="btn-demo success" onClick={() => sendTestNotification('success', 'pedido')}>
              Éxito
            </button>
            <button className="btn-demo warning" onClick={() => sendTestNotification('warning', 'pedido')}>
              Advertencia
            </button>
            <button className="btn-demo error" onClick={() => sendTestNotification('error', 'pedido')}>
              Error
            </button>
          </div>
        </div>

        <div className="category-section">
          <h4>
            <span className="material-icons-outlined">person</span>
            Clientes
          </h4>
          <div className="button-group">
            <button className="btn-demo info" onClick={() => sendTestNotification('info', 'cliente')}>
              Info
            </button>
            <button className="btn-demo success" onClick={() => sendTestNotification('success', 'cliente')}>
              Éxito
            </button>
            <button className="btn-demo warning" onClick={() => sendTestNotification('warning', 'cliente')}>
              Advertencia
            </button>
            <button className="btn-demo error" onClick={() => sendTestNotification('error', 'cliente')}>
              Error
            </button>
          </div>
        </div>

        <div className="category-section">
          <h4>
            <span className="material-icons-outlined">inventory</span>
            Stock
          </h4>
          <div className="button-group">
            <button className="btn-demo info" onClick={() => sendTestNotification('info', 'stock')}>
              Info
            </button>
            <button className="btn-demo success" onClick={() => sendTestNotification('success', 'stock')}>
              Éxito
            </button>
            <button className="btn-demo warning" onClick={() => sendTestNotification('warning', 'stock')}>
              Advertencia
            </button>
            <button className="btn-demo error" onClick={() => sendTestNotification('error', 'stock')}>
              Error
            </button>
          </div>
        </div>

        <div className="category-section">
          <h4>
            <span className="material-icons-outlined">task</span>
            Tareas
          </h4>
          <div className="button-group">
            <button className="btn-demo info" onClick={() => sendTestNotification('info', 'tarea')}>
              Info
            </button>
            <button className="btn-demo success" onClick={() => sendTestNotification('success', 'tarea')}>
              Éxito
            </button>
            <button className="btn-demo warning" onClick={() => sendTestNotification('warning', 'tarea')}>
              Advertencia
            </button>
            <button className="btn-demo error" onClick={() => sendTestNotification('error', 'tarea')}>
              Error
            </button>
          </div>
        </div>

        <div className="category-section">
          <h4>
            <span className="material-icons-outlined">settings</span>
            Sistema
          </h4>
          <div className="button-group">
            <button className="btn-demo info" onClick={() => sendTestNotification('info', 'sistema')}>
              Info
            </button>
            <button className="btn-demo success" onClick={() => sendTestNotification('success', 'sistema')}>
              Éxito
            </button>
            <button className="btn-demo warning" onClick={() => sendTestNotification('warning', 'sistema')}>
              Advertencia
            </button>
            <button className="btn-demo error" onClick={() => sendTestNotification('error', 'sistema')}>
              Error
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotificationDemo;
