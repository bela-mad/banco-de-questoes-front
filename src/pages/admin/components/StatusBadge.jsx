const labels = { pendente: 'Pendente', aprovada: 'Aprovada', rejeitada: 'Rejeitada', ajustes_solicitados: 'Aguardando correção', ativa: 'Ativa', inativa: 'Inativa' };

export const StatusBadge = ({ status }) => (
  <span className={`status-badge status-${status}`}>{labels[status] || status}</span>
);
