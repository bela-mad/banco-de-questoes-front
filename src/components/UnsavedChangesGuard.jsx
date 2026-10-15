import { useEffect } from 'react';
import { useBlocker } from 'react-router-dom';
import { ConfirmationDialog } from '../pages/admin/components/ConfirmationDialog';

export const UnsavedChangesGuard = ({ dirty, bypassRef }) => {
  const blocker = useBlocker(({ currentLocation, nextLocation }) => dirty && !bypassRef?.current && (
    currentLocation.pathname !== nextLocation.pathname || currentLocation.search !== nextLocation.search || currentLocation.hash !== nextLocation.hash
  ));
  useEffect(() => {
    if (!dirty) return;
    const warn = event => {
      if (bypassRef?.current) return;
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty, bypassRef]);
  return blocker.state === 'blocked' ? <ConfirmationDialog title="Sair sem salvar?" description="Você tem alterações não enviadas. Se sair agora, elas serão perdidas." confirmLabel="Sair sem salvar" cancelLabel="Continuar editando" onCancel={() => blocker.reset()} onConfirm={() => blocker.proceed()} /> : null;
};
