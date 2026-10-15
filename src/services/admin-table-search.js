const normalize = (value) => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR').trim();
const statuses = { pendente: 'Pendente', aprovada: 'Aprovada', rejeitada: 'Rejeitada', ajustes_solicitados: 'Aguardando correção', ativa: 'Ativa', inativa: 'Inativa' };

export const questionDisplayStatus = (question, statusMode = 'review') => statusMode === 'activity'
  ? (question.ativo === false ? 'inativa' : 'ativa')
  : (question.status === 'aprovada' && question.ativo === false ? 'inativa' : question.status);

export const matchesQuestion = (question, query, actionLabels = '', statusMode = 'review') => {
  const status = questionDisplayStatus(question, statusMode);
  const values = [question.previa, question.materia, question.tipo, question.dificuldade,
  question.temImagem ? 'Sim' : 'Não', statuses[status] || status, actionLabels];
  return values.some(value => normalize(value).includes(normalize(query)));
};
