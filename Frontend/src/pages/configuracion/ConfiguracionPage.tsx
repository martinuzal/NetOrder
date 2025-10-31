import { useState } from 'react';
import { usePreferences, type Theme } from '../../contexts/PreferencesContext';
import NotificationDemo from '../../components/notifications/NotificationDemo';
import './ConfiguracionPage.css';

function ConfiguracionPage() {
  const { preferences, setTheme, setLanguage, setItemsPerPage, setShowNotifications, resetPreferences } = usePreferences();
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const handleThemeChange = (theme: Theme) => {
    setTheme(theme);
  };

  const handleReset = () => {
    resetPreferences();
    setShowResetConfirm(false);
  };

  return (
    <div className="configuracion-page">
      <div className="page-header">
        <h1>Configuración</h1>
        <p className="page-subtitle">Personaliza tu experiencia en la aplicación</p>
      </div>

      <div className="config-container">
        {/* Sección de Apariencia */}
        <div className="config-section">
          <div className="section-header">
            <span className="material-icons-outlined">palette</span>
            <h2>Apariencia</h2>
          </div>

          <div className="config-item">
            <div className="config-item-info">
              <label>Tema de la aplicación</label>
              <p className="config-description">Elige entre modo claro, oscuro o seguir las preferencias del sistema</p>
            </div>
            <div className="theme-selector">
              <button
                className={`theme-option ${preferences.theme === 'light' ? 'active' : ''}`}
                onClick={() => handleThemeChange('light')}
              >
                <span className="material-icons-outlined">light_mode</span>
                <span>Claro</span>
              </button>
              <button
                className={`theme-option ${preferences.theme === 'dark' ? 'active' : ''}`}
                onClick={() => handleThemeChange('dark')}
              >
                <span className="material-icons-outlined">dark_mode</span>
                <span>Oscuro</span>
              </button>
              <button
                className={`theme-option ${preferences.theme === 'system' ? 'active' : ''}`}
                onClick={() => handleThemeChange('system')}
              >
                <span className="material-icons-outlined">computer</span>
                <span>Sistema</span>
              </button>
            </div>
          </div>
        </div>

        {/* Sección de Idioma */}
        <div className="config-section">
          <div className="section-header">
            <span className="material-icons-outlined">language</span>
            <h2>Idioma y Región</h2>
          </div>

          <div className="config-item">
            <div className="config-item-info">
              <label>Idioma de la interfaz</label>
              <p className="config-description">Selecciona el idioma para la aplicación</p>
            </div>
            <select
              className="config-select"
              value={preferences.language}
              onChange={(e) => setLanguage(e.target.value)}
            >
              <option value="es">Español</option>
              <option value="en">English</option>
              <option value="pt">Português</option>
            </select>
          </div>
        </div>

        {/* Sección de Visualización */}
        <div className="config-section">
          <div className="section-header">
            <span className="material-icons-outlined">view_list</span>
            <h2>Visualización</h2>
          </div>

          <div className="config-item">
            <div className="config-item-info">
              <label>Elementos por página</label>
              <p className="config-description">Cantidad de registros a mostrar en tablas y listados</p>
            </div>
            <select
              className="config-select"
              value={preferences.itemsPerPage}
              onChange={(e) => setItemsPerPage(Number(e.target.value))}
            >
              <option value={5}>5 elementos</option>
              <option value={10}>10 elementos</option>
              <option value={20}>20 elementos</option>
              <option value={50}>50 elementos</option>
              <option value={100}>100 elementos</option>
            </select>
          </div>
        </div>

        {/* Sección de Notificaciones */}
        <div className="config-section">
          <div className="section-header">
            <span className="material-icons-outlined">notifications</span>
            <h2>Notificaciones</h2>
          </div>

          <div className="config-item">
            <div className="config-item-info">
              <label>Mostrar notificaciones</label>
              <p className="config-description">Recibe alertas sobre eventos importantes en la aplicación</p>
            </div>
            <label className="toggle-switch">
              <input
                type="checkbox"
                checked={preferences.showNotifications}
                onChange={(e) => setShowNotifications(e.target.checked)}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>
        </div>

        {/* Sección de Restablecer */}
        <div className="config-section">
          <div className="section-header">
            <span className="material-icons-outlined">restore</span>
            <h2>Restablecer Configuración</h2>
          </div>

          <div className="config-item">
            <div className="config-item-info">
              <label>Restaurar valores predeterminados</label>
              <p className="config-description">Vuelve a los valores iniciales de todas las configuraciones</p>
            </div>
            {!showResetConfirm ? (
              <button
                className="btn-reset"
                onClick={() => setShowResetConfirm(true)}
              >
                <span className="material-icons-outlined">restart_alt</span>
                Restablecer
              </button>
            ) : (
              <div className="reset-confirm">
                <span className="reset-confirm-text">¿Estás seguro?</span>
                <button className="btn-confirm-yes" onClick={handleReset}>
                  Sí
                </button>
                <button className="btn-confirm-no" onClick={() => setShowResetConfirm(false)}>
                  No
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Info de configuración actual */}
        <div className="config-info">
          <span className="material-icons-outlined">info</span>
          <p>Las preferencias se guardan automáticamente en tu navegador</p>
        </div>
      </div>

      {/* Demo de Notificaciones */}
      <NotificationDemo />
    </div>
  );
}

export default ConfiguracionPage;
