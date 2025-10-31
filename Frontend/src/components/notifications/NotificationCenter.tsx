import { useState, useRef, useEffect } from 'react';
import { useNotifications } from '../../contexts/NotificationContext';
import { useNavigate } from 'react-router-dom';
import type { Notification } from '../../types/notification';
import './NotificationCenter.css';

const NotificationCenter = () => {
  const { notifications, unreadCount, markAsRead, markAllAsRead, deleteNotification, clearAll } = useNotifications();
  const [isOpen, setIsOpen] = useState(false);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  // Cerrar dropdown al hacer clic fuera
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const filteredNotifications = filter === 'unread'
    ? notifications.filter(n => !n.read)
    : notifications;

  const handleNotificationClick = (notification: Notification) => {
    markAsRead(notification.id);

    if (notification.actionUrl) {
      navigate(notification.actionUrl);
      setIsOpen(false);
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'success':
        return 'check_circle';
      case 'warning':
        return 'warning';
      case 'error':
        return 'error';
      default:
        return 'info';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'pedido':
        return 'shopping_cart';
      case 'cliente':
        return 'person';
      case 'stock':
        return 'inventory';
      case 'tarea':
        return 'task';
      default:
        return 'notifications';
    }
  };

  const formatTimestamp = (timestamp: Date) => {
    const now = new Date();
    const diff = now.getTime() - new Date(timestamp).getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Ahora';
    if (minutes < 60) return `Hace ${minutes} min`;
    if (hours < 24) return `Hace ${hours} h`;
    if (days < 7) return `Hace ${days} d`;
    return new Date(timestamp).toLocaleDateString();
  };

  return (
    <div className="notification-center" ref={dropdownRef}>
      <button
        className="notification-bell"
        onClick={() => setIsOpen(!isOpen)}
        title="Notificaciones"
      >
        <span className="material-icons-outlined">notifications</span>
        {unreadCount > 0 && (
          <span className="notification-badge">{unreadCount > 99 ? '99+' : unreadCount}</span>
        )}
      </button>

      {isOpen && (
        <div className="notification-dropdown">
          <div className="notification-header">
            <h3>Notificaciones</h3>
            <div className="notification-actions">
              <button
                className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
                onClick={() => setFilter('all')}
              >
                Todas ({notifications.length})
              </button>
              <button
                className={`filter-btn ${filter === 'unread' ? 'active' : ''}`}
                onClick={() => setFilter('unread')}
              >
                No leídas ({unreadCount})
              </button>
            </div>
          </div>

          <div className="notification-toolbar">
            {unreadCount > 0 && (
              <button className="btn-link" onClick={markAllAsRead}>
                <span className="material-icons-outlined">done_all</span>
                Marcar todas como leídas
              </button>
            )}
            {notifications.length > 0 && (
              <button className="btn-link text-danger" onClick={clearAll}>
                <span className="material-icons-outlined">delete_sweep</span>
                Limpiar todas
              </button>
            )}
          </div>

          <div className="notification-list">
            {filteredNotifications.length === 0 ? (
              <div className="empty-notifications">
                <span className="material-icons-outlined">notifications_none</span>
                <p>{filter === 'unread' ? 'No hay notificaciones sin leer' : 'No hay notificaciones'}</p>
              </div>
            ) : (
              filteredNotifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`notification-item ${notification.read ? 'read' : 'unread'} notification-${notification.type}`}
                  onClick={() => handleNotificationClick(notification)}
                >
                  <div className="notification-icon-container">
                    <span className={`material-icons-outlined notification-type-icon notification-${notification.type}`}>
                      {getNotificationIcon(notification.type)}
                    </span>
                    <span className="material-icons-outlined notification-category-icon">
                      {getCategoryIcon(notification.category)}
                    </span>
                  </div>

                  <div className="notification-content">
                    <div className="notification-title">{notification.title}</div>
                    <div className="notification-message">{notification.message}</div>
                    <div className="notification-footer">
                      <span className="notification-time">{formatTimestamp(notification.timestamp)}</span>
                      {notification.actionLabel && (
                        <span className="notification-action">{notification.actionLabel}</span>
                      )}
                    </div>
                  </div>

                  <div className="notification-controls">
                    {!notification.read && (
                      <button
                        className="btn-icon-small"
                        onClick={(e) => {
                          e.stopPropagation();
                          markAsRead(notification.id);
                        }}
                        title="Marcar como leída"
                      >
                        <span className="material-icons-outlined">done</span>
                      </button>
                    )}
                    <button
                      className="btn-icon-small"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteNotification(notification.id);
                      }}
                      title="Eliminar"
                    >
                      <span className="material-icons-outlined">close</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationCenter;
