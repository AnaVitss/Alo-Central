/**
 * Componente de Transição de Página
 * Animações suaves entre rotas sem recarregar
 */
import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import '../styles/transitions.css';

const PageTransition = ({ children }) => {
  const location = useLocation();
  const [displayLocation, setDisplayLocation] = useState(location);
  const [transitionStage, setTransitionStage] = useState('enter');

  useEffect(() => {
    if (location !== displayLocation) {
      setTransitionStage('exit');
    }
  }, [location, displayLocation]);

  const onTransitionEnd = () => {
    if (transitionStage === 'exit') {
      setDisplayLocation(location);
      setTransitionStage('enter');
    }
  };

  return (
    <div
      className={`page-transition page-transition-${transitionStage}`}
      onAnimationEnd={onTransitionEnd}
    >
      {children}
    </div>
  );
};

export default PageTransition;

