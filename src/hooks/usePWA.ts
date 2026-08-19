import { useState, useEffect } from 'react';
import { pwaManager, PWAState } from '../services/pwaManager';

export function usePWA() {
  const [state, setState] = useState<PWAState>(pwaManager.getState());

  useEffect(() => {
    const unsubscribe = pwaManager.subscribe((newState) => {
      setState(newState);
    });
    return unsubscribe;
  }, []);

  const triggerInstall = async () => {
    return await pwaManager.promptInstall();
  };

  return {
    ...state,
    triggerInstall,
  };
}
