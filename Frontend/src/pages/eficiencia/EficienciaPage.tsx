import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Scorecard, ScorecardsGrid } from '../../components/common';
import './EficienciaPage.css';
import { clienteService } from '../../services/clienteService';
import type { EficienciaData, EficienciaFilter } from '../../types/eficiencia';
import { ENTITY_TYPES, ENTITY_TYPE_COLORS, ENTITY_TYPE_NAMES } from '../../types/eficiencia';

// Fix para los iconos de Leaflet en React
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

const DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

L.Marker.prototype.options.icon = DefaultIcon;

// Función para crear iconos personalizados por color
const createCustomIcon = (color: string) => {
  const svgIcon = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="32" height="32">
      <path fill="${color}" stroke="#fff" stroke-width="1.5" d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/>
      <circle cx="12" cy="9" r="2.5" fill="#fff"/>
    </svg>
  `;
  return L.icon({
    iconUrl: 'data:image/svg+xml;base64,' + btoa(svgIcon),
    shadowUrl: iconShadow,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
  });
};

const EficienciaPage: React.FC = () => {
  const [data, setData] = useState<EficienciaData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Estados de filtros
  const [filter, setFilter] = useState<EficienciaFilter>({
    entityTypeCode: ENTITY_TYPES.VISITA,
    maxRows: 100000,
  });

  useEffect(() => {
    loadData();
  }, [filter]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await clienteService.getEfficiencyData(filter);
      setData(response);
    } catch (err) {
      setError('Error al cargar datos de eficiencia');
      console.error('Error loading efficiency data:', err);
    } finally {
      setLoading(false);
    }
  };

  // Filtrar datos con coordenadas válidas
  const dataGeorreferenciada = data.filter(
    (item) => item.geoY && item.geoX && item.precision > 0
  );

  // Calcular centro del mapa basado en las entidades georreferenciadas
  const calculateMapCenter = (): [number, number] => {
    if (dataGeorreferenciada.length === 0) {
      return [-34.6037, -58.3816]; // Buenos Aires por defecto
    }

    // Calcular centroide promedio de todas las coordenadas
    const sumLat = dataGeorreferenciada.reduce((sum, item) => sum + (item.geoY || 0), 0);
    const sumLng = dataGeorreferenciada.reduce((sum, item) => sum + (item.geoX || 0), 0);

    const centerLat = sumLat / dataGeorreferenciada.length;
    const centerLng = sumLng / dataGeorreferenciada.length;

    return [centerLat, centerLng];
  };

  const mapCenter = calculateMapCenter();

  // Agrupar por tipo de entidad
  const countByType = data.reduce((acc, item) => {
    acc[item.entityTypeCode] = (acc[item.entityTypeCode] || 0) + 1;
    return acc;
  }, {} as Record<number, number>);

  // Handlers de filtros
  const handleEntityTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFilter({ ...filter, entityTypeCode: parseInt(e.target.value) });
  };

  const handleDateFromChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilter({ ...filter, dateFrom: e.target.value });
  };

  const handleDateToChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilter({ ...filter, dateTo: e.target.value });
  };

  const handleClientCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilter({ ...filter, clientCode: e.target.value });
  };

  const handleSellerCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilter({ ...filter, sellerCode: e.target.value });
  };

  const handleClearFilters = () => {
    setFilter({
      entityTypeCode: ENTITY_TYPES.VISITA,
      maxRows: 100000,
    });
  };

  return (
    <div className="eficiencia-page">
      <div className="page-header">
        <div className="page-title-section">
          <h1 className="page-title">Eficiencia</h1>
          <p className="page-subtitle">Visualización georreferenciada de operaciones</p>
        </div>
      </div>

      {/* Filtros */}
      <div className="filters-section">
        <div className="filters-grid">
          <div className="filter-item">
            <label htmlFor="entityType">Tipo de Entidad</label>
            <select
              id="entityType"
              value={filter.entityTypeCode}
              onChange={handleEntityTypeChange}
              className="filter-select"
            >
              <option value={ENTITY_TYPES.TODOS}>Todos</option>
              <option value={ENTITY_TYPES.VISITA}>Visitas</option>
              <option value={ENTITY_TYPES.COBRANZA}>Cobranzas</option>
              <option value={ENTITY_TYPES.PEDIDO}>Pedidos</option>
              <option value={ENTITY_TYPES.RECIBO}>Recibos</option>
              <option value={ENTITY_TYPES.DEVOLUCION}>Devoluciones</option>
            </select>
          </div>

          <div className="filter-item">
            <label htmlFor="dateFrom">Fecha Desde</label>
            <input
              id="dateFrom"
              type="date"
              value={filter.dateFrom || ''}
              onChange={handleDateFromChange}
              className="filter-input"
            />
          </div>

          <div className="filter-item">
            <label htmlFor="dateTo">Fecha Hasta</label>
            <input
              id="dateTo"
              type="date"
              value={filter.dateTo || ''}
              onChange={handleDateToChange}
              className="filter-input"
            />
          </div>

          <div className="filter-item">
            <label htmlFor="clientCode">Código Cliente</label>
            <input
              id="clientCode"
              type="text"
              value={filter.clientCode || ''}
              onChange={handleClientCodeChange}
              placeholder="Código..."
              className="filter-input"
            />
          </div>

          <div className="filter-item">
            <label htmlFor="sellerCode">Código Vendedor</label>
            <input
              id="sellerCode"
              type="text"
              value={filter.sellerCode || ''}
              onChange={handleSellerCodeChange}
              placeholder="Código..."
              className="filter-input"
            />
          </div>

          <div className="filter-item filter-actions">
            <button className="btn btn-secondary" onClick={handleClearFilters}>
              Limpiar Filtros
            </button>
            <button className="btn btn-primary" onClick={loadData}>
              Buscar
            </button>
          </div>
        </div>
      </div>

      {/* Scorecards */}
      <ScorecardsGrid>
        <Scorecard
          label="Total Registros"
          value={data.length}
          icon="analytics"
          color="blue"
        />
        <Scorecard
          label="Georreferenciados"
          value={dataGeorreferenciada.length}
          icon="location_on"
          color="green"
        />
        <Scorecard
          label="Cobertura"
          value={`${data.length > 0 ? Math.round((dataGeorreferenciada.length / data.length) * 100) : 0}%`}
          icon="map"
          color="purple"
        />
        <Scorecard
          label="Sin Coordenadas"
          value={data.length - dataGeorreferenciada.length}
          icon="my_location"
          color="orange"
        />
      </ScorecardsGrid>

      {/* Leyenda de tipos */}
      <div className="legend-section">
        <h3>Tipos de Entidades</h3>
        <div className="legend-items">
          {Object.entries(ENTITY_TYPE_NAMES).map(([code, name]) => {
            const count = countByType[parseInt(code)] || 0;
            const color = ENTITY_TYPE_COLORS[parseInt(code)];
            return (
              <div key={code} className="legend-item">
                <span className="legend-color" style={{ backgroundColor: color }}></span>
                <span className="legend-label">{name}</span>
                <span className="legend-count">({count})</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Contenedor del mapa */}
      <div className="map-container">
        {loading ? (
          <div className="map-loading">
            <div className="spinner"></div>
            <p>Cargando datos...</p>
          </div>
        ) : error ? (
          <div className="map-error">
            <p>{error}</p>
            <button className="btn btn-primary" onClick={loadData}>
              Reintentar
            </button>
          </div>
        ) : dataGeorreferenciada.length > 0 ? (
          <MapContainer
            center={mapCenter}
            zoom={12}
            style={{ height: '600px', width: '100%', borderRadius: '12px' }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {dataGeorreferenciada.map((item, index) => {
              const lat = item.geoY || 0;
              const lng = item.geoX || 0;

              if (!lat || !lng) return null;

              const color = ENTITY_TYPE_COLORS[item.entityTypeCode] || '#6b7280';
              const customIcon = createCustomIcon(color);

              return (
                <Marker key={`${item.entityCode}-${index}`} position={[lat, lng]} icon={customIcon}>
                  <Popup>
                    <div className="marker-popup">
                      <h4>{item.entityTypeName}</h4>
                      <p><strong>Código:</strong> {item.entityCode}</p>
                      {item.description && <p><strong>Descripción:</strong> {item.description}</p>}
                      {item.date && <p><strong>Fecha:</strong> {new Date(item.date).toLocaleDateString()}</p>}
                      {item.clientName && (
                        <>
                          <p><strong>Cliente:</strong> {item.clientName}</p>
                          <p><strong>Código Cliente:</strong> {item.clientCode}</p>
                        </>
                      )}
                      {item.sellerName && <p><strong>Vendedor:</strong> {item.sellerName}</p>}
                      {item.clientStreetOrZip && <p><strong>Dirección:</strong> {item.clientStreetOrZip}</p>}
                      {item.precision && (
                        <p className="precision-info">
                          <strong>Precisión:</strong> {item.precision === 1 ? 'Alta' : item.precision === 2 ? 'Media' : 'Baja'}
                        </p>
                      )}
                    </div>
                  </Popup>
                </Marker>
              );
            })}
          </MapContainer>
        ) : (
          <div className="map-placeholder">
            <div className="map-placeholder-content">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                <span className="material-icons-outlined" style={{ fontSize: '32px', color: '#f59e0b' }}>warning</span>
                <h3>Sin datos georreferenciados</h3>
              </div>
              <p>No hay registros con coordenadas válidas para mostrar en el mapa</p>
              <p className="map-stats">
                Ajusta los filtros para visualizar diferentes datos
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Lista de registros sin coordenadas */}
      {!loading && data.length - dataGeorreferenciada.length > 0 && (
        <div className="registros-sin-coordenadas">
          <h3>
            <span className="material-icons-outlined">warning</span>
            Registros sin coordenadas ({data.length - dataGeorreferenciada.length})
          </h3>
          <div className="registros-list">
            {data
              .filter((item) => !item.geoY || !item.geoX || item.precision <= 0)
              .slice(0, 10)
              .map((item, index) => (
                <div key={`${item.entityCode}-${index}`} className="registro-item">
                  <span className="registro-tipo">{item.entityTypeName}</span>
                  <span className="registro-codigo">{item.entityCode}</span>
                  {item.clientName && <span className="registro-cliente">{item.clientName}</span>}
                  {item.date && (
                    <span className="registro-fecha">
                      {new Date(item.date).toLocaleDateString()}
                    </span>
                  )}
                </div>
              ))}
            {data.length - dataGeorreferenciada.length > 10 && (
              <div className="registro-item-more">
                +{data.length - dataGeorreferenciada.length - 10} registros más
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default EficienciaPage;
