import { useState, useEffect } from 'react';
import type { CuentaCorriente } from '../../types';
import clienteService from '../../services/clienteService';
import { Scorecard, ScorecardsGrid } from '../common';
import './CuentaCorriente.css';

interface CuentaCorrienteProps {
  codCliente: string;
  onClose: () => void;
  isFullPage?: boolean;
}

const CuentaCorrienteView = ({ codCliente, onClose, isFullPage = false }: CuentaCorrienteProps) => {
  const [cuentaCorriente, setCuentaCorriente] = useState<CuentaCorriente | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadCuentaCorriente();
  }, [codCliente]);

  const loadCuentaCorriente = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await clienteService.getCuentaCorriente(codCliente);
      setCuentaCorriente(data);
    } catch (err) {
      setError('Error al cargar la cuenta corriente');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value: number | undefined) => {
    return value?.toLocaleString('es-GT', {
      style: 'currency',
      currency: 'GTQ',
    }) || 'Q 0.00';
  };

  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('es-GT');
  };

  const calcularEstadisticas = () => {
    if (!cuentaCorriente) return null;

    const totalDocumentos = cuentaCorriente.documentos.length;
    const documentosVencidos = cuentaCorriente.documentos.filter(d => d.vencido).length;
    const documentosVigentes = totalDocumentos - documentosVencidos;

    // Promedio de días de vencimiento (solo documentos vencidos)
    const docsVencidos = cuentaCorriente.documentos.filter(d => d.vencido);
    const promedioDiasVencido = docsVencidos.length > 0
      ? Math.round(docsVencidos.reduce((sum, d) => sum + d.diasVencido, 0) / docsVencidos.length)
      : 0;

    return {
      totalDocumentos,
      documentosVencidos,
      documentosVigentes,
      promedioDiasVencido
    };
  };

  if (loading) return <div className="loading">Cargando cuenta corriente...</div>;
  if (error) return <div className="error">{error}</div>;
  if (!cuentaCorriente) return null;

  const stats = calcularEstadisticas();

  const content = (
    <>
      {!isFullPage && (
        <div className="modal-header">
          <h2>Cuenta Corriente</h2>
          <button className="close-btn" onClick={onClose}>
            <span className="material-icons-outlined">close</span>
          </button>
        </div>
      )}

      <div className="cliente-info">
        <h3>{cuentaCorriente.nombreCliente}</h3>
        <p>Código: {cuentaCorriente.codCliente}</p>
      </div>

        {/* Scorecards */}
        <ScorecardsGrid>
          <Scorecard
            label="Total Deuda"
            value={formatCurrency(cuentaCorriente.totalDeuda)}
            icon="payments"
            color="blue"
            subtitle={`${stats?.totalDocumentos || 0} documentos`}
          />
          <Scorecard
            label="Total Vencido"
            value={formatCurrency(cuentaCorriente.totalVencido)}
            icon="warning"
            color="red"
            subtitle={`${stats?.documentosVencidos || 0} docs vencidos`}
          />
          <Scorecard
            label="Total a Vencer"
            value={formatCurrency(cuentaCorriente.totalAVencer)}
            icon="event"
            color="green"
            subtitle={`${stats?.documentosVigentes || 0} docs vigentes`}
          />
          <Scorecard
            label="Promedio Días Vencido"
            value={stats?.promedioDiasVencido || 0}
            icon="schedule"
            color="orange"
            subtitle="días de atraso"
          />
          <Scorecard
            label="% Mora"
            value={`${cuentaCorriente.totalDeuda > 0 ? Math.round((cuentaCorriente.totalVencido / cuentaCorriente.totalDeuda) * 100) : 0}%`}
            icon="analytics"
            color="purple"
            subtitle="de la deuda total"
          />
        </ScorecardsGrid>

        <div className="documentos-table-container">
          <table className="documentos-table">
            <thead>
              <tr>
                <th>Tipo</th>
                <th>Número</th>
                <th>Fecha Emisión</th>
                <th>Fecha Venc.</th>
                <th>Importe</th>
                <th>Saldo</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {cuentaCorriente.documentos.map((doc, index) => (
                <tr key={index} className={doc.vencido ? 'vencido' : ''}>
                  <td>{doc.comproTipo}</td>
                  <td>{doc.numeroCompro}</td>
                  <td>{formatDate(doc.fechaCompro)}</td>
                  <td>{formatDate(doc.venciFecha)}</td>
                  <td>{formatCurrency(doc.importe)}</td>
                  <td>{formatCurrency(doc.saldo)}</td>
                  <td>
                    {doc.vencido ? (
                      <span className="badge-vencido">
                        Vencido ({doc.diasVencido} días)
                      </span>
                    ) : (
                      <span className="badge-vigente">Vigente</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      {!isFullPage && (
        <div className="modal-footer">
          <button className="btn-close" onClick={onClose}>
            Cerrar
          </button>
        </div>
      )}
    </>
  );

  if (isFullPage) {
    return <div className="cuenta-corriente-content">{content}</div>;
  }

  return (
    <div className="cuenta-corriente-modal">
      <div className="modal-content">
        {content}
      </div>
    </div>
  );
};

export default CuentaCorrienteView;
