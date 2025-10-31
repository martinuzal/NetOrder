import { useState } from 'react';
import type { Cliente } from '../../types';
import ClienteList from '../../components/clientes/ClienteList';
import ClienteFormImproved from '../../components/clientes/ClienteFormImproved';
import CuentaCorrienteView from '../../components/clientes/CuentaCorriente';
import './ClientesPage.css';

const ClientesPage = () => {
  const [showForm, setShowForm] = useState(false);
  const [selectedCliente, setSelectedCliente] = useState<Cliente | null>(null);
  const [showCuentaCorriente, setShowCuentaCorriente] = useState(false);
  const [selectedCodCliente, setSelectedCodCliente] = useState<string>('');
  const [refreshKey, setRefreshKey] = useState(0);

  const handleNew = () => {
    setSelectedCliente(null);
    setShowForm(true);
  };

  const handleEdit = (cliente: Cliente) => {
    setSelectedCliente(cliente);
    setShowForm(true);
  };

  const handleSave = () => {
    setShowForm(false);
    setSelectedCliente(null);
    setRefreshKey(refreshKey + 1); // Forzar recarga de la lista
  };

  const handleCancel = () => {
    setShowForm(false);
    setSelectedCliente(null);
  };

  const handleViewCuentaCorriente = (codCliente: string) => {
    setSelectedCodCliente(codCliente);
    setShowCuentaCorriente(true);
  };

  const handleCloseCuentaCorriente = () => {
    setShowCuentaCorriente(false);
    setSelectedCodCliente('');
  };

  const handleDelete = () => {
    setRefreshKey(refreshKey + 1); // Forzar recarga de la lista
  };

  return (
    <div className="clientes-page">
      <div className="page-header">
        <h1>Administración de Clientes</h1>
        {!showForm && (
          <button className="btn-new" onClick={handleNew}>
            + Nuevo Cliente
          </button>
        )}
      </div>

      {showForm ? (
        <ClienteFormImproved
          cliente={selectedCliente}
          onSave={handleSave}
          onCancel={handleCancel}
        />
      ) : (
        <ClienteList
          key={refreshKey}
          onEdit={handleEdit}
          onViewCuentaCorriente={handleViewCuentaCorriente}
          onDelete={handleDelete}
        />
      )}

      {showCuentaCorriente && (
        <CuentaCorrienteView
          codCliente={selectedCodCliente}
          onClose={handleCloseCuentaCorriente}
        />
      )}
    </div>
  );
};

export default ClientesPage;
