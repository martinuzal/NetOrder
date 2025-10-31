export interface EficienciaData {
  entityCode: string;
  entityTypeCode: number;
  entityTypeName: string;
  internalIndex: number;
  installCode: number;
  description?: string;
  genericData?: string;
  date?: string;
  clientCode?: string;
  clientName?: string;
  clientBusinessName?: string;
  clientStreetOrZip?: string;
  clientLocation?: string;
  clientState?: string;
  clientPhone?: string;
  clientSellerCode?: string;
  clientGenerics?: string;
  sellerCode?: string;
  sellerName?: string;
  sellerLaboratoryCode?: string;
  sellerInitialDate?: string;
  detailsPageURL?: string;
  geoY?: number;
  geoX?: number;
  precision: number;  // integer 1-3
}

export interface EficienciaFilter {
  entityTypeCode?: number; // 0=todos, 1=visita, 2=cobranza, 3=pedido, 4=recibo, 5=devolución
  installCode?: number;
  clientCode?: string;
  sellerCode?: string;
  maxRows?: number;
  dateFrom?: string;
  dateTo?: string;
  webUserCode?: number;
}

export const ENTITY_TYPES = {
  TODOS: 0,
  VISITA: 1,
  COBRANZA: 2,
  PEDIDO: 3,
  RECIBO: 4,
  DEVOLUCION: 5,
} as const;

export const ENTITY_TYPE_NAMES: Record<number, string> = {
  0: 'Todos',
  1: 'Visita',
  2: 'Notificación de Cobranza',
  3: 'Pedido',
  4: 'Recibo',
  5: 'Devolución',
};

export const ENTITY_TYPE_COLORS: Record<number, string> = {
  1: '#10b981', // Verde - Visita
  2: '#f59e0b', // Naranja - Cobranza
  3: '#3b82f6', // Azul - Pedido
  4: '#8b5cf6', // Púrpura - Recibo
  5: '#ef4444', // Rojo - Devolución
};
