import React from 'react';
import '../../styles/loading.css';

export interface LoadingProps {
  size?: 'small' | 'medium' | 'large';
  message?: string;
  fullScreen?: boolean;
  overlay?: boolean;
}

const Loading: React.FC<LoadingProps> = ({
  size = 'medium',
  message,
  fullScreen = false,
  overlay = false
}) => {
  const containerClass = `loading-container ${fullScreen ? 'loading-fullscreen' : ''} ${overlay ? 'loading-overlay' : ''}`;

  return (
    <div className={containerClass}>
      <div className="loading-content">
        <div className={`loading-spinner loading-${size}`}>
          <div className="spinner-circle"></div>
        </div>
        {message && <p className="loading-message">{message}</p>}
      </div>
    </div>
  );
};

export default Loading;
