import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { PreferencesProvider } from './contexts/PreferencesContext';
import { NotificationProvider } from './contexts/NotificationContext';
import Sidebar from './components/layout/Sidebar';
import ClientesPage from './pages/clientes/ClientesPage';
import ProductosPage from './pages/productos/ProductosPage';
import PedidosPage from './pages/pedidos/PedidosPage';
import DevolucionesPage from './pages/devoluciones/DevolucionesPage';
import VisitasPage from './pages/visitas/VisitasPage';
import CobranzasPage from './pages/cobranzas/CobranzasPage';
import VendedoresPage from './pages/vendedores/VendedoresPage';
import DashboardPage from './pages/dashboard/DashboardPage';
import CuentaCorrientePage from './pages/cuenta-corriente/CuentaCorrientePage';
import EficienciaPage from './pages/eficiencia/EficienciaPage';
import BancosPage from './pages/bancos/BancosPage';
import CanalesPage from './pages/canales/CanalesPage';
import DevoMotivosPage from './pages/devo-motivos/DevoMotivosPage';
import PolComPage from './pages/polcom/PolComPage';
import UsuariosOnlinePage from './pages/usuarios-online/UsuariosOnlinePage';
import ReporteVentasPage from './pages/reportes/ReporteVentasPage';
import ReporteVisitasPage from './pages/reportes/ReporteVisitasPage';
import ReportesAvanzadosPage from './pages/reportes/ReportesAvanzadosPage';
import LiquidacionesPage from './pages/liquidaciones/LiquidacionesPage';
import ImportacionPolComPage from './pages/importacion-polcom/ImportacionPolComPage';
import CargaPedidosPage from './pages/carga-pedidos/CargaPedidosPage';
import DashboardClientePage from './pages/dashboard-cliente/DashboardClientePage';
import MisPedidosClientePage from './pages/mis-pedidos-cliente/MisPedidosClientePage';
import DashboardVendedorPage from './pages/dashboard-vendedor/DashboardVendedorPage';
import DashboardClienteGerencialPage from './pages/dashboard-cliente-gerencial/DashboardClienteGerencialPage';
import ConfiguracionPage from './pages/configuracion/ConfiguracionPage';
import TareasPage from './pages/tareas/TareasPage';
import PromocionesPage from './pages/promociones/PromocionesPage';
import './App.css';

function App() {
  return (
    <PreferencesProvider>
      <NotificationProvider>
        <Router basename={import.meta.env.BASE_URL}>
          <div className="app">
            <Sidebar />
            <div className="app-content">
              <main className="app-main">
              <Routes>
              <Route path="/" element={<Navigate to="/clientes" replace />} />
              <Route path="/clientes" element={<ClientesPage />} />
              <Route path="/clientes/cuenta-corriente" element={<CuentaCorrientePage />} />
              <Route path="/cliente/cuenta-corriente" element={<CuentaCorrientePage />} />
              <Route path="/clientes/eficiencia" element={<EficienciaPage />} />
              <Route path="/productos" element={<ProductosPage />} />
              <Route path="/vendedores" element={<VendedoresPage />} />
              <Route path="/supervisores" element={<div className="page-placeholder"><h2>Supervisores</h2><p>Módulo en desarrollo</p></div>} />
              <Route path="/grupos-precios" element={<div className="page-placeholder"><h2>Grupos de Precios</h2><p>Módulo en desarrollo</p></div>} />
              <Route path="/listas-precios" element={<div className="page-placeholder"><h2>Listas de Precios</h2><p>Módulo en desarrollo</p></div>} />
              <Route path="/asignacion-clientes" element={<div className="page-placeholder"><h2>Asignación de Clientes</h2><p>Módulo en desarrollo</p></div>} />
              <Route path="/pedidos" element={<PedidosPage />} />
              <Route path="/carga-pedidos" element={<CargaPedidosPage />} />
              <Route path="/cliente/dashboard" element={<DashboardClientePage />} />
              <Route path="/cliente/mis-pedidos" element={<MisPedidosClientePage />} />
              <Route path="/dashboard-cliente-gerencial" element={<DashboardClienteGerencialPage />} />
              <Route path="/devoluciones" element={<DevolucionesPage />} />
              <Route path="/cobranzas" element={<CobranzasPage />} />
              <Route path="/visitas" element={<VisitasPage />} />
              <Route path="/liquidaciones" element={<LiquidacionesPage />} />
              <Route path="/admin/bancos" element={<BancosPage />} />
              <Route path="/admin/canales" element={<CanalesPage />} />
              <Route path="/admin/devo-motivos" element={<DevoMotivosPage />} />
              <Route path="/admin/politicas-comerciales" element={<PolComPage />} />
              <Route path="/admin/importacion-polcom" element={<ImportacionPolComPage />} />
              <Route path="/usuarios-moviles" element={<div className="page-placeholder"><h2>Usuarios Móviles</h2><p>Módulo en desarrollo</p></div>} />
              <Route path="/usuarios-online" element={<UsuariosOnlinePage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/dashboard-vendedor" element={<DashboardVendedorPage />} />
              <Route path="/reportes/ventas" element={<ReporteVentasPage />} />
              <Route path="/reportes/avanzados" element={<ReportesAvanzadosPage />} />
              <Route path="/reportes/cobranzas" element={<div className="page-placeholder"><h2>Reporte de Cobranzas</h2><p>Módulo en desarrollo</p></div>} />
              <Route path="/reportes/visitas" element={<ReporteVisitasPage />} />
              <Route path="/admin/configuracion" element={<ConfiguracionPage />} />
              <Route path="/tareas" element={<TareasPage />} />
              <Route path="/promociones" element={<PromocionesPage />} />
            </Routes>
          </main>
        </div>
      </div>
        </Router>
      </NotificationProvider>
    </PreferencesProvider>
  );
}

export default App;
