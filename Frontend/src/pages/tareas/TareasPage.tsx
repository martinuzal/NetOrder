import { useState } from 'react';
import type { Tarea } from '../../types/tarea';
import TareaList from '../../components/tareas/TareaList';
import TareaForm from '../../components/tareas/TareaForm';
import './TareasPage.css';

const TareasPage = () => {
  const [showForm, setShowForm] = useState(false);
  const [selectedTarea, setSelectedTarea] = useState<Tarea | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleNew = () => {
    setSelectedTarea(null);
    setShowForm(true);
  };

  const handleEdit = (tarea: Tarea) => {
    setSelectedTarea(tarea);
    setShowForm(true);
  };

  const handleSave = () => {
    setShowForm(false);
    setSelectedTarea(null);
    setRefreshKey(refreshKey + 1);
  };

  const handleCancel = () => {
    setShowForm(false);
    setSelectedTarea(null);
  };

  const handleDelete = () => {
    setRefreshKey(refreshKey + 1);
  };

  return (
    <div className="tareas-page">
      <div className="page-header">
        <h1>Sistema de Tareas y Seguimiento</h1>
        {!showForm && (
          <button className="btn-new" onClick={handleNew}>
            + Nueva Tarea
          </button>
        )}
      </div>

      {showForm ? (
        <TareaForm
          tarea={selectedTarea}
          onSave={handleSave}
          onCancel={handleCancel}
        />
      ) : (
        <TareaList
          key={refreshKey}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
};

export default TareasPage;
