/**
 * Componente de Loading Otimizado
 * Spinner leve e rápido para feedback visual instantâneo
 */
import React from 'react';
import '../styles/loading.css';

const Loading = ({ size = 'md', text = null, inline = false }) => {
  const sizeClass = `spinner-${size}`;
  
  return (
    <div className={`loading-container ${inline ? 'inline' : ''}`}>
      <div className={`spinner ${sizeClass}`}>
        <div className="spinner-ring"></div>
        <div className="spinner-ring"></div>
        <div className="spinner-ring"></div>
      </div>
      {text && <span className="loading-text">{text}</span>}
    </div>
  );
};

export default Loading;

/**
 * Hook para gerenciar estado de loading
 */
export const useLoading = (initialState = false) => {
  const [loading, setLoading] = React.useState(initialState);
  
  const startLoading = React.useCallback(() => setLoading(true), []);
  const stopLoading = React.useCallback(() => setLoading(false), []);
  const withLoading = React.useCallback(async (asyncFn) => {
    try {
      setLoading(true);
      const result = await asyncFn();
      return result;
    } finally {
      setLoading(false);
    }
  }, []);
  
  return { loading, startLoading, stopLoading, withLoading };
};

