import { useState } from 'react';
import { polComService } from '../../services/polComService';
import './ImportacionPolComPage.css';

type TipoImportacion = 'precios' | 'bonificaciones' | 'descuentos';

function ImportacionPolComPage() {
  const [tipoImportacion, setTipoImportacion] = useState<TipoImportacion>('precios');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validar que sea un archivo Excel o CSV
      const validExtensions = ['.xlsx', '.xls', '.csv'];
      const fileExtension = file.name.toLowerCase().substring(file.name.lastIndexOf('.'));

      if (!validExtensions.includes(fileExtension)) {
        setError('Por favor selecciona un archivo Excel (.xlsx, .xls) o CSV (.csv)');
        setSelectedFile(null);
        return;
      }

      setSelectedFile(file);
      setError(null);
      setSuccess(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedFile) {
      setError('Por favor selecciona un archivo');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);
    setUploadProgress(0);

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('tipo', tipoImportacion);

      // Simulación de progreso
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return prev;
          }
          return prev + 10;
        });
      }, 200);

      const response = await polComService.importar(formData);

      clearInterval(progressInterval);
      setUploadProgress(100);

      if (response.success) {
        let mensaje = `Archivo importado exitosamente. Se procesaron ${response.registrosProcesados} registros de ${tipoImportacion}.`;
        if (response.registrosConError > 0) {
          mensaje += `\n${response.registrosConError} registros con errores.`;
        }
        setSuccess(mensaje);

        // Mostrar errores si los hay
        if (response.errores && response.errores.length > 0) {
          console.log('Errores de importación:', response.errores);
        }
      } else {
        setError(response.mensaje || 'Error al importar el archivo');
      }

      setSelectedFile(null);

      // Reset file input
      const fileInput = document.getElementById('file-upload') as HTMLInputElement;
      if (fileInput) fileInput.value = '';

    } catch (err: any) {
      setError(err.response?.data?.mensaje || err.response?.data?.message || 'Error al importar el archivo');
      console.error('Error importing file:', err);
    } finally {
      setLoading(false);
      setTimeout(() => setUploadProgress(0), 1000);
    }
  };

  const handleDownloadTemplate = (tipo: TipoImportacion) => {
    // TODO: Implementar descarga de plantilla
    console.log(`Descargando plantilla para ${tipo}`);
  };

  return (
    <div className="importacion-polcom-page">
      <div className="page-header">
        <div className="header-content">
          <h1>
            <span className="material-icons-outlined">upload_file</span>
            Importación de Condiciones Comerciales
          </h1>
          <p className="page-description">
            Importa masivamente políticas de precios, bonificaciones y descuentos desde archivos Excel o CSV
          </p>
        </div>
      </div>

      <div className="import-container">
        <div className="import-card">
          <form onSubmit={handleSubmit} className="import-form">
            <div className="form-section">
              <h3>
                <span className="material-icons-outlined">category</span>
                Tipo de Importación
              </h3>
              <div className="tipo-buttons">
                <button
                  type="button"
                  className={`tipo-btn ${tipoImportacion === 'precios' ? 'active' : ''}`}
                  onClick={() => setTipoImportacion('precios')}
                >
                  <span className="material-icons-outlined">sell</span>
                  <span>Precios</span>
                </button>
                <button
                  type="button"
                  className={`tipo-btn ${tipoImportacion === 'bonificaciones' ? 'active' : ''}`}
                  onClick={() => setTipoImportacion('bonificaciones')}
                >
                  <span className="material-icons-outlined">card_giftcard</span>
                  <span>Bonificaciones</span>
                </button>
                <button
                  type="button"
                  className={`tipo-btn ${tipoImportacion === 'descuentos' ? 'active' : ''}`}
                  onClick={() => setTipoImportacion('descuentos')}
                >
                  <span className="material-icons-outlined">local_offer</span>
                  <span>Descuentos</span>
                </button>
              </div>
            </div>

            <div className="form-section">
              <h3>
                <span className="material-icons-outlined">description</span>
                Seleccionar Archivo
              </h3>

              <div className="file-upload-area">
                <input
                  type="file"
                  id="file-upload"
                  accept=".xlsx,.xls,.csv"
                  onChange={handleFileChange}
                  disabled={loading}
                />
                <label htmlFor="file-upload" className="file-upload-label">
                  <span className="material-icons-outlined">cloud_upload</span>
                  <span className="upload-text">
                    {selectedFile ? selectedFile.name : 'Haz clic o arrastra un archivo aquí'}
                  </span>
                  <span className="upload-hint">Formatos aceptados: .xlsx, .xls, .csv (Máx. 10MB)</span>
                </label>
              </div>

              {selectedFile && (
                <div className="file-selected">
                  <span className="material-icons-outlined">insert_drive_file</span>
                  <span className="file-name">{selectedFile.name}</span>
                  <span className="file-size">
                    {(selectedFile.size / 1024).toFixed(2)} KB
                  </span>
                  <button
                    type="button"
                    className="btn-remove-file"
                    onClick={() => {
                      setSelectedFile(null);
                      const fileInput = document.getElementById('file-upload') as HTMLInputElement;
                      if (fileInput) fileInput.value = '';
                    }}
                  >
                    <span className="material-icons-outlined">close</span>
                  </button>
                </div>
              )}
            </div>

            {loading && uploadProgress > 0 && (
              <div className="progress-section">
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{ width: `${uploadProgress}%` }}
                  ></div>
                </div>
                <span className="progress-text">{uploadProgress}% completado</span>
              </div>
            )}

            {error && (
              <div className="alert alert-error">
                <span className="material-icons-outlined">error</span>
                {error}
              </div>
            )}

            {success && (
              <div className="alert alert-success">
                <span className="material-icons-outlined">check_circle</span>
                {success}
              </div>
            )}

            <div className="form-actions">
              <button
                type="submit"
                className="btn-primary"
                disabled={loading || !selectedFile}
              >
                <span className="material-icons-outlined">upload</span>
                {loading ? 'Importando...' : 'Importar Archivo'}
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => handleDownloadTemplate(tipoImportacion)}
                disabled={loading}
              >
                <span className="material-icons-outlined">download</span>
                Descargar Plantilla
              </button>
            </div>
          </form>
        </div>

        <div className="import-info">
          <h3>
            <span className="material-icons-outlined">info</span>
            Instrucciones de Importación
          </h3>

          <div className="info-section">
            <h4>Formato del Archivo</h4>
            <ul>
              <li>El archivo debe estar en formato Excel (.xlsx, .xls) o CSV (.csv)</li>
              <li>La primera fila debe contener los encabezados de las columnas</li>
              <li>Los datos deben comenzar desde la segunda fila</li>
            </ul>
          </div>

          {tipoImportacion === 'precios' && (
            <div className="info-section">
              <h4>Columnas Requeridas para Precios</h4>
              <ul>
                <li><strong>CodProducto</strong>: Código del producto (obligatorio)</li>
                <li><strong>CodCliente</strong>: Código del cliente (opcional, para precio específico)</li>
                <li><strong>CliPrecioGpoCod</strong>: Código del grupo de precios (opcional)</li>
                <li><strong>PrecioTotal</strong>: Precio total (obligatorio)</li>
                <li><strong>Moneda</strong>: GTQ o USD (obligatorio)</li>
                <li><strong>FechaDesde</strong>: Fecha de inicio (formato: YYYY-MM-DD)</li>
                <li><strong>FechaHasta</strong>: Fecha de fin (formato: YYYY-MM-DD)</li>
                <li><strong>CantDesde</strong>: Cantidad desde (opcional)</li>
                <li><strong>CantHasta</strong>: Cantidad hasta (opcional)</li>
              </ul>
            </div>
          )}

          {tipoImportacion === 'bonificaciones' && (
            <div className="info-section">
              <h4>Columnas Requeridas para Bonificaciones</h4>
              <ul>
                <li><strong>CodProducto</strong>: Código del producto a comprar (obligatorio)</li>
                <li><strong>CodCliente</strong>: Código del cliente (opcional)</li>
                <li><strong>BonProdCode</strong>: Código del producto bonificado (obligatorio)</li>
                <li><strong>BonProdCant</strong>: Cantidad bonificada (obligatorio)</li>
                <li><strong>CantMinima</strong>: Cantidad mínima de compra (obligatorio)</li>
                <li><strong>FechaDesde</strong>: Fecha de inicio (formato: YYYY-MM-DD)</li>
                <li><strong>FechaHasta</strong>: Fecha de fin (formato: YYYY-MM-DD)</li>
              </ul>
            </div>
          )}

          {tipoImportacion === 'descuentos' && (
            <div className="info-section">
              <h4>Columnas Requeridas para Descuentos</h4>
              <ul>
                <li><strong>CodProducto</strong>: Código del producto (obligatorio)</li>
                <li><strong>CodCliente</strong>: Código del cliente (opcional)</li>
                <li><strong>DescTotal</strong>: Porcentaje de descuento (obligatorio)</li>
                <li><strong>Moneda</strong>: GTQ o USD (obligatorio)</li>
                <li><strong>CantDesde</strong>: Cantidad desde (opcional)</li>
                <li><strong>CantHasta</strong>: Cantidad hasta (opcional)</li>
                <li><strong>FechaDesde</strong>: Fecha de inicio (formato: YYYY-MM-DD)</li>
                <li><strong>FechaHasta</strong>: Fecha de fin (formato: YYYY-MM-DD)</li>
              </ul>
            </div>
          )}

          <div className="info-section">
            <h4>Notas Importantes</h4>
            <ul>
              <li>Los registros duplicados serán ignorados</li>
              <li>Si un campo obligatorio está vacío, la fila será omitida</li>
              <li>Se generará un reporte con los errores al finalizar la importación</li>
              <li>Descarga la plantilla para asegurar el formato correcto</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ImportacionPolComPage;
