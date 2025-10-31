export type NotificationType = 'info' | 'success' | 'warning' | 'error';
export type NotificationCategory = 'pedido' | 'cliente' | 'stock' | 'sistema' | 'tarea';

export interface Notification {
  id: string;
  type: NotificationType;
  category: NotificationCategory;
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  actionUrl?: string;
  actionLabel?: string;
  metadata?: {
    pedidoId?: string;
    clienteId?: string;
    productoId?: string;
    [key: string]: any;
  };
}

export interface NotificationSettings {
  enabled: boolean;
  categories: {
    pedido: boolean;
    cliente: boolean;
    stock: boolean;
    sistema: boolean;
    tarea: boolean;
  };
  sound: boolean;
  desktop: boolean;
}
