import { useCallback, useState } from 'react';
import { adminApi } from '../../../services/admin-api';
import { useRequest } from '../useRequest';
import { AsyncMessage } from '../components/AsyncMessage';
import { QuestionTable } from '../components/QuestionTable';

const empty = { status: '', materia: '', inicio: '', fim: '' };
export const SubmissionsAdmin = () => {
  const request = useRequest(useCallback(() => adminApi.submissions(), []));
  const [filters, setFilters] = useState(empty);
  const invalidPeriod = filters.inicio && filters.fim && filters.inicio > filters.fim;
  const filtered = (request.data || []).filter(question => {
    const date = question.dataSubmissao ? new Date(question.dataSubmissao).toLocaleDateString('en-CA') : '';
    return (!filters.status || question.status === filters.status)
      && (!filters.materia || question.materia === filters.materia)
      && (!filters.inicio || date >= filters.inicio) && (!filters.fim || date <= filters.fim);
  });
  const update = (key, value) => setFilters(current => ({ ...current, [key]: value }));
  return <>
    <h1>Submissões de questões</h1>
    <AsyncMessage {...request} />
    {request.error && <button type="button" className="small-action" onClick={request.reload}>Tentar novamente</button>}
    {request.data && <>
      <fieldset className="submission-filters"><legend>Filtrar submissões</legend>
        <label>Status<select value={filters.status} onChange={event => update('status', event.target.value)}><option value="">Todos</option>{Object.entries({ pendente: 'Pendente', ajustes_solicitados: 'Aguardando correção', aprovada: 'Aprovada', rejeitada: 'Rejeitada' }).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        <label>Matéria<select value={filters.materia} onChange={event => update('materia', event.target.value)}><option value="">Todas</option>{[...new Set(request.data.map(question => question.materia).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pt-BR')).map(value => <option key={value}>{value}</option>)}</select></label>
        <label>De<input type="date" value={filters.inicio} max={filters.fim || undefined} onChange={event => update('inicio', event.target.value)} /></label>
        <label>Até<input type="date" value={filters.fim} min={filters.inicio || undefined} onChange={event => update('fim', event.target.value)} /></label>
        <button type="button" onClick={() => setFilters(empty)}>Limpar filtros</button>
      </fieldset>
      {invalidPeriod ? <p className="form-error" role="alert">A data final deve ser igual ou posterior à inicial.</p> : <QuestionTable questions={filtered} review />}
    </>}
  </>;
};
