import React from 'react';
import '../../styles/emptystate.css';

export interface EmptyStateProps {
  icon?: string;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  variant?: 'default' | 'search' | 'error';
}

const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
  variant = 'default'
}) => {
  const getDefaultIcon = () => {
    switch (variant) {
      case 'search':
        return 'search_off';
      case 'error':
        return 'error_outline';
      default:
        return 'inbox';
    }
  };

  const displayIcon = icon || getDefaultIcon();

  return (
    <div className={`empty-state empty-state-${variant}`}>
      <div className="empty-state-icon">
        <span className="material-icons-outlined">{displayIcon}</span>
      </div>
      <h3 className="empty-state-title">{title}</h3>
      {description && (
        <p className="empty-state-description">{description}</p>
      )}
      {action && (
        <button
          className="empty-state-action"
          onClick={action.onClick}
        >
          {action.label}
        </button>
      )}
    </div>
  );
};

export default EmptyState;
