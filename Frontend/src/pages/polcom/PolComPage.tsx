import { useState, useEffect, useRef, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { polComService } from '../../services/polComService';
import type { PolComPrecios, PolComBonifica, PolComDescuento, PolComSummary } from '../../types/polCom';
import './PolComPage.css';

type TabType = 'precios' | 'bonificaciones' | 'descuentos';

function PolComPage() {
  const [searchParams] = useSearchParams();
  const tabFromUrl = (searchParams.get('tab') as TabType) || 'precios';

  const [activeTab] = useState<TabType>(tabFromUrl);
  const [summary, setSummary] = useState<PolComSummary | null>(null);
  const [precios, setPrecios] = useState<PolComPrecios[]>([]);
  const [bonificaciones, setBonificaciones] = useState<PolComBonifica[]>([]);
  const [descuentos, setDescuentos] = useState<PolComDescuento[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterField, setFilterField] = useState<string>('all');

  // Paginación
  const [currentPage, setCurrentPage] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const [hasNextPage, setHasNextPage] = useState(false);
  const PAGE_SIZE = 100;

  // Ref para el observador de scroll infinito
  const observerTarget = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadSummary();
    loadData(true);
  }, []);

  useEffect(() => {
    loadData(true); // Reset cuando cambia el searchTerm
  }, [searchTerm]);

  // Infinite scroll observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !loadingMore && !loading) {
          loadMore();
        }
      },
      { threshold: 0.1 }
    );

    const currentTarget = observerTarget.current;
    if (currentTarget) {
      observer.observe(currentTarget);
    }

    return () => {
      if (currentTarget) {
        observer.unobserve(currentTarget);
      }
    };
  }, [hasNextPage, loadingMore, loading]);

  const loadSummary = async () => {
    try {
      const data = await polComService.getSummary();
      setSummary(data);
    } catch (err) {
      console.error('Error al cargar resumen:', err);
    }
  };

  const loadData = async (reset: boolean = false) => {
    try {
      setLoading(reset);
      setError(null);

      const page = reset ? 1 : currentPage;

      if (activeTab === 'precios') {
        const response = await polComService.getPrecios(searchTerm || undefined, undefined, page, PAGE_SIZE);

        if (reset) {
          setPrecios(response.data);
          setCurrentPage(1);
        } else {
          setPrecios(prev => [...prev, ...response.data]);
        }

        setTotalRecords(response.totalRecords);
        setHasNextPage(response.hasNextPage);
      } else if (activeTab === 'bonificaciones') {
        const data = await polComService.getBonificaciones(searchTerm || undefined, undefined, 1, 10000);
        setBonificaciones(data);
      } else if (activeTab === 'descuentos') {
        const data = await polComService.getDescuentos(searchTerm || undefined, undefined, 1, 10000);
        setDescuentos(data);
      }
    } catch (err: any) {
      setError('Error al cargar políticas comerciales');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadMore = useCallback(async () => {
    if (loadingMore || !hasNextPage) return;

    try {
      setLoadingMore(true);
      const nextPage = currentPage + 1;

      const response = await polComService.getPrecios(searchTerm || undefined, undefined, nextPage, PAGE_SIZE);

      setPrecios(prev => [...prev, ...response.data]);
      setCurrentPage(nextPage);
      setHasNextPage(response.hasNextPage);
    } catch (err) {
      console.error('Error al cargar más registros:', err);
    } finally {
      setLoadingMore(false);
    }
  }, [currentPage, hasNextPage, loadingMore, searchTerm]);

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString('es-AR');
  };

  const formatCurrency = (value?: number) => {
    if (value === null || value === undefined) return '-';
    return `$${value.toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const getFilteredPrecios = () => {
    if (!searchTerm) return precios;

    return precios.filter(precio => {
      const searchLower = searchTerm.toLowerCase();

      if (filterField === 'all') {
        // Buscar en todos los campos
        return (
          (precio.codProducto?.toLowerCase().includes(searchLower)) ||
          (precio.prodDescripcion?.toLowerCase().includes(searchLower)) ||
          (precio.codCliente?.toLowerCase().includes(searchLower)) ||
          (precio.cliDescripcion?.toLowerCase().includes(searchLower)) ||
          (precio.cliPrecioGpoCod?.toLowerCase().includes(searchLower)) ||
          (precio.moneda?.toLowerCase().includes(searchLower)) ||
          (precio.precioTotal?.toString().includes(searchLower)) ||
          (precio.cliConfigDes?.toLowerCase().includes(searchLower))
        );
      } else {
        // Buscar en un campo específico
        const value = precio[filterField as keyof typeof precio];
        return value?.toString().toLowerCase().includes(searchLower);
      }
    });
  };

  const handleExportToExcel = () => {
    if (activeTab === 'precios') {
      const dataToExport = getFilteredPrecios(); // Exportar solo los datos filtrados

      if (dataToExport.length === 0) {
        alert('No hay datos para exportar');
        return;
      }

      // Crear el contenido CSV con los campos en el formato de importación
      const headers = ['CodProducto', 'CodCliente', 'CliPrecioGpoCod', 'PrecioTotal', 'Moneda', 'CantDesde', 'CantHasta', 'FechaDesde', 'FechaHasta'];
      const rows = dataToExport.map(precio => [
        precio.codProducto || '',
        precio.codCliente || '',
        precio.cliPrecioGpoCod || '',
        precio.precioTotal || '',
        precio.moneda || '',
        precio.cantDesde || '',
        precio.cantHasta || '',
        precio.precAplicaDesde ? new Date(precio.precAplicaDesde).toISOString().split('T')[0] : '',
        precio.precAplicaHasta ? new Date(precio.precAplicaHasta).toISOString().split('T')[0] : ''
      ]);

      // Crear CSV
      const csvContent = [
        headers.join(','),
        ...rows.map(row => row.join(','))
      ].join('\n');

      // Crear blob y descargar
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `politicas_precios_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  if (loading && !summary) {
    return <div className="loading">Cargando políticas comerciales...</div>;
  }

  const getPageTitle = () => {
    switch (activeTab) {
      case 'precios':
        return { title: 'Políticas de Precios', subtitle: 'Gestión de precios por producto y cliente' };
      case 'bonificaciones':
        return { title: 'Políticas de Bonificaciones', subtitle: 'Gestión de bonificaciones por producto y cliente' };
      case 'descuentos':
        return { title: 'Políticas de Descuentos', subtitle: 'Gestión de descuentos por producto y cliente' };
    }
  };

  const pageInfo = getPageTitle();

  return (
    <div className="polcom-page">
      <div className="polcom-header">
        <div>
          <h1>{pageInfo.title}</h1>
          <p className="polcom-subtitle">{pageInfo.subtitle}</p>
        </div>
        {activeTab === 'precios' && precios.length > 0 && (
          <button className="export-button" onClick={handleExportToExcel}>
            <span className="material-icons-outlined">file_download</span>
            Exportar a Excel
          </button>
        )}
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="search-controls">
        <select
          className="filter-field-select"
          value={filterField}
          onChange={(e) => setFilterField(e.target.value)}
        >
          <option value="all">Todos los campos</option>
          <option value="codProducto">Código Producto</option>
          <option value="prodDescripcion">Producto</option>
          <option value="codCliente">Código Cliente</option>
          <option value="cliDescripcion">Cliente</option>
          <option value="cliPrecioGpoCod">Grupo Precio</option>
          <option value="moneda">Moneda</option>
          <option value="precioTotal">Precio Total</option>
        </select>

        <div className="search-bar">
          <span className="material-icons-outlined">search</span>
          <input
            type="text"
            placeholder={filterField === 'all' ? 'Buscar en todos los campos...' : 'Buscar...'}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          {searchTerm && (
            <button className="search-clear" onClick={() => setSearchTerm('')}>
              <span className="material-icons-outlined">close</span>
            </button>
          )}
        </div>
      </div>

      {activeTab === 'precios' && !loading && (
        <div className="records-counter">
          Mostrando <strong>{precios.length}</strong> de <strong>{totalRecords}</strong> registros
        </div>
      )}

      {loading ? (
        <div className="loading">Cargando datos...</div>
      ) : (
        <>
          {activeTab === 'precios' && (
            <div className="polcom-table-container">
              {(() => {
                const filteredData = getFilteredPrecios();
                return filteredData.length === 0 ? (
                  <div className="empty-state">
                    <span className="material-icons-outlined">sell</span>
                    <p>{searchTerm ? 'No se encontraron resultados para la búsqueda' : 'No se encontraron políticas de precios'}</p>
                  </div>
                ) : (
                  <>
                    <table className="polcom-table">
                      <thead>
                        <tr>
                          <th>Producto</th>
                          <th>Código Producto</th>
                          <th>Cliente</th>
                          <th>Código Cliente</th>
                          <th>Grupo Precio</th>
                          <th>Precio Total</th>
                          <th>Moneda</th>
                          <th>Un. Precio</th>
                          <th>Cant. Desde</th>
                          <th>Cant. Hasta</th>
                          <th>Fecha Desde</th>
                          <th>Fecha Hasta</th>
                          <th>Config. Cod</th>
                          <th>Config. Des</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredData.map((precio) => (
                        <tr key={precio.recordID}>
                          <td className="product-cell">
                            <strong>{precio.prodDescripcion || '-'}</strong>
                          </td>
                          <td>{precio.codProducto}</td>
                          <td>{precio.cliDescripcion || '-'}</td>
                          <td>{precio.codCliente || '-'}</td>
                          <td>{precio.cliPrecioGpoCod || '-'}</td>
                          <td className="price-cell">{formatCurrency(precio.precioTotal)}</td>
                          <td>{precio.moneda || '-'}</td>
                          <td className="number-cell">{precio.unDePrecio || '-'}</td>
                          <td className="number-cell">{precio.cantDesde || '-'}</td>
                          <td className="number-cell">{precio.cantHasta || '-'}</td>
                          <td>{formatDate(precio.precAplicaDesde)}</td>
                          <td>{formatDate(precio.precAplicaHasta)}</td>
                          <td>{precio.cliConfigCod || '-'}</td>
                          <td>{precio.cliConfigDes || '-'}</td>
                        </tr>
                        ))}
                      </tbody>
                    </table>

                    {/* Indicador de scroll infinito */}
                    <div ref={observerTarget} className="scroll-trigger">
                      {loadingMore && (
                        <div className="loading-more">
                          <span className="material-icons-outlined rotating">refresh</span>
                          Cargando más registros...
                        </div>
                      )}
                      {!hasNextPage && precios.length > 0 && !loadingMore && (
                        <div className="end-of-list">
                          <span className="material-icons-outlined">check_circle</span>
                          Se han cargado todos los registros
                        </div>
                      )}
                    </div>
                  </>
                );
              })()}
            </div>
          )}

          {activeTab === 'bonificaciones' && (
            <div className="polcom-grid">
              {bonificaciones.length === 0 ? (
                <div className="empty-state">
                  <span className="material-icons-outlined">card_giftcard</span>
                  <p>No se encontraron políticas de bonificación</p>
                </div>
              ) : (
                bonificaciones.map((bon) => (
                  <div key={bon.recordID} className="polcom-card">
                    <div className="polcom-card-header">
                      <div className="polcom-icon bonificaciones">
                        <span className="material-icons-outlined">card_giftcard</span>
                      </div>
                      <div className="polcom-info">
                        <h3>{bon.prodDescripcion || 'Sin descripción'}</h3>
                        <p className="polcom-code">Código: {bon.codProducto}</p>
                      </div>
                    </div>
                    <div className="polcom-card-body">
                      <div className="polcom-detail">
                        <span className="material-icons-outlined">person</span>
                        <div>
                          <label>Cliente</label>
                          <span>{bon.cliDescripcion || bon.codCliente || '-'}</span>
                        </div>
                      </div>
                      <div className="polcom-detail">
                        <span className="material-icons-outlined">event</span>
                        <div>
                          <label>Vigencia</label>
                          <span>{formatDate(bon.bonAplicaDesde)} - {formatDate(bon.bonAplicaHasta)}</span>
                        </div>
                      </div>
                      <div className="polcom-detail">
                        <span className="material-icons-outlined">inventory</span>
                        <div>
                          <label>Cant. Mínima</label>
                          <span>{bon.cantMinima || 0}</span>
                        </div>
                      </div>
                      <div className="polcom-detail highlight">
                        <span className="material-icons-outlined">redeem</span>
                        <div>
                          <label>Producto Bonificado</label>
                          <span className="bonus-value">{bon.bonProdDesc || bon.bonProdCode} x {bon.bonProdCant || 0}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'descuentos' && (
            <div className="polcom-grid">
              {descuentos.length === 0 ? (
                <div className="empty-state">
                  <span className="material-icons-outlined">local_offer</span>
                  <p>No se encontraron políticas de descuento</p>
                </div>
              ) : (
                descuentos.map((desc) => (
                  <div key={desc.recordID} className="polcom-card">
                    <div className="polcom-card-header">
                      <div className="polcom-icon descuentos">
                        <span className="material-icons-outlined">local_offer</span>
                      </div>
                      <div className="polcom-info">
                        <h3>{desc.prodDescripcion || 'Sin descripción'}</h3>
                        <p className="polcom-code">Código: {desc.codProducto}</p>
                      </div>
                    </div>
                    <div className="polcom-card-body">
                      <div className="polcom-detail">
                        <span className="material-icons-outlined">person</span>
                        <div>
                          <label>Cliente</label>
                          <span>{desc.cliDescripcion || desc.codCliente || '-'}</span>
                        </div>
                      </div>
                      <div className="polcom-detail">
                        <span className="material-icons-outlined">event</span>
                        <div>
                          <label>Vigencia</label>
                          <span>{formatDate(desc.descAplicaDesde)} - {formatDate(desc.descAplicaHasta)}</span>
                        </div>
                      </div>
                      <div className="polcom-detail">
                        <span className="material-icons-outlined">inventory</span>
                        <div>
                          <label>Cantidad</label>
                          <span>{desc.cantDesde || 0} - {desc.cantHasta || '∞'}</span>
                        </div>
                      </div>
                      <div className="polcom-detail highlight">
                        <span className="material-icons-outlined">percent</span>
                        <div>
                          <label>Descuento Total</label>
                          <span className="discount-value">{formatCurrency(desc.descTotal)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default PolComPage;
