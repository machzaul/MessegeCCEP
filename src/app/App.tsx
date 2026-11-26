import React, { useState, useEffect } from 'react';
import { InputStation } from '../features/input/InputStation';
import { WordWall } from '../features/word-wall/WordWall';
import { OperatorDashboard } from '../features/operator/OperatorDashboard';

export const App: React.FC = () => {
  const [currentPath, setCurrentPath] = useState<string>(() => {
    return window.location.pathname || '/';
  });

  useEffect(() => {
    const handleLocationChange = () => {
      // Support both path-based and hash-based navigation for maximum offline kiosk reliability
      const path = window.location.pathname;
      const hash = window.location.hash.replace('#', '');
      setCurrentPath(hash ? `/${hash}` : path);
    };

    window.addEventListener('popstate', handleLocationChange);
    window.addEventListener('hashchange', handleLocationChange);
    handleLocationChange();

    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.removeEventListener('hashchange', handleLocationChange);
    };
  }, []);

  if (currentPath === '/wall' || currentPath.startsWith('/wall')) {
    return <WordWall />;
  }

  if (currentPath === '/operator' || currentPath.startsWith('/operator')) {
    return <OperatorDashboard />;
  }

  // Default to Screen 1: Input Station
  return <InputStation />;
};
