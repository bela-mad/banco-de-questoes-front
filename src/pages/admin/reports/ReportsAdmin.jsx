import { useCallback, useEffect, useRef, useState } from 'react';
import { saveAs } from 'file-saver';
import { adminApi } from '../../../services/admin-api';
import { getErrorMessage } from '../../../services/api';
import { matchesQuestion } from '../../../services/admin-table-search';
import { useRequest } from '../useRequest';
import { AsyncMessage } from '../components/AsyncMessage';

const emptyFilters = { busca: '', materia: [], tipo: [], dificuldade: [], imagem: '' };

export const ReportsAdmin = () => {
  const request = useRequest(useCallback(() => adminApi.questions(), []));
  const [filters, setFilters] = useState(emptyFilters);
  const [excluded, setExcluded] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [openFilter, setOpenFilter] = useState(null);
  const filtersRef = useRef(null);
  useEffect(() => {
    const closeOutside = event => {
      if (!filtersRef.current?.contains(event.target)) setOpenFilter(null);
    };
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('focusin', closeOutside);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('focusin', closeOutside);
    };
  }, []);
  const available = (request.data?.questoes || []).filter(q => q.status === 'aprovada' && q.ativo !== false);
  const filtered = available.filter(q => matchesQuestion(q, filters.busca)
    && ['materia', 'tipo', 'dificuldade'].every(key => !filters[key].length || filters[key].includes(q[key]))
    && (!filters.imagem || Boolean(q.temImagem) === (filters.imagem === 'sim')));
  const selected = filtered.filter(q => !excluded.includes(q.id));
  const updateFilter = (key, value) => {
    setFilters(current => ({ ...current, [key]: value }));
    setError('');
  };
  const toggleOption = (key, value) => {
    setFilters(current => ({
      ...current, [key]: current[key].includes(value)
        ? current[key].filter(option => option !== value)
        : [...current[key], value]
    }));
    setError('');
  };
  const download = async () => {
    if (loading || !selected.length) return;
    setLoading(true);
    setError('');
    try {
      saveAs(await adminApi.report(selected.map(q => q.id)), 'relatorio-questoes.pdf');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return <div className="reports-page">
    <h1>Gerar relatório</h1>
    <p className="report-intro">Filtre as questões aprovadas e ativas e escolha quais incluir no PDF com gabarito após cada questão.</p>
    <AsyncMessage {...request} />
    {request.error && <button type="button" onClick={request.reload}>Tentar novamente</button>}
    {request.data && <>
      <fieldset className="report-filters" disabled={loading} ref={filtersRef} onKeyDown={event => {
        if (event.key === 'Escape' && openFilter) {
          filtersRef.current.querySelector(`#report-trigger-${openFilter}`)?.focus();
          setOpenFilter(null);
        }
      }}>
        <legend>Filtrar questões</legend>
        <label className="report-search">Buscar<input type="search" placeholder="Busque por enunciado, matéria, tipo..." value={filters.busca} onChange={e => updateFilter('busca', e.target.value)} /></label>
        {Object.entries({ materia: 'Matérias', tipo: 'Tipos', dificuldade: 'Níveis de dificuldade' }).map(([key, label]) => <div className="report-multi-dropdown" key={key}>
          <span id={`report-label-${key}`} className="report-dropdown-label">{label}</span>
          <button id={`report-trigger-${key}`} className="report-dropdown-trigger" type="button" aria-labelledby={`report-label-${key} report-value-${key}`} aria-expanded={openFilter === key} aria-controls={`report-options-${key}`} onClick={() => setOpenFilter(current => current === key ? null : key)}>
            <span id={`report-value-${key}`}>{filters[key].length ? filters[key].join(', ') : 'Todas as opções'}</span>
            <span className="report-dropdown-chevron" aria-hidden="true" />
          </button>
          {openFilter === key && <div className="report-dropdown-panel" id={`report-options-${key}`} role="group" aria-labelledby={`report-label-${key}`}>
            <div className="report-filter-summary">
              <span>{filters[key].length ? `${filters[key].length} selecionadas` : 'Todas as opções'}</span>
              {filters[key].length > 0 && <button type="button" onClick={() => updateFilter(key, [])}>Limpar</button>}
            </div>
            <div className="report-filter-options">
              {[...new Set(available.map(q => q[key]).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pt-BR')).map((value, index) => <label key={value} htmlFor={`report-option-${key}-${index}`}>
                <input id={`report-option-${key}-${index}`} type="checkbox" checked={filters[key].includes(value)} onChange={() => toggleOption(key, value)} />
                <span>{value}</span>
              </label>)}
            </div>
          </div>}
        </div>)}
        <label>Imagens<select value={filters.imagem} onChange={e => updateFilter('imagem', e.target.value)}><option value="">Com ou sem imagens</option><option value="sim">Com imagens</option><option value="nao">Sem imagens</option></select></label>
        <button className="report-button report-button-muted" type="button" onClick={() => { setFilters(emptyFilters); setExcluded([]); setError(''); setOpenFilter(null); }}>Limpar filtros e seleção</button>
      </fieldset>
      <div className="report-actions">
        <p role="status"><strong>{selected.length}</strong> de {filtered.length} questões selecionadas</p>
        <button className="report-button report-button-secondary" type="button" disabled={loading || !filtered.length} onClick={() => setExcluded(current => current.filter(id => !filtered.some(q => q.id === id)))}>Selecionar todas as filtradas</button>
        <button className="report-button report-button-muted" type="button" disabled={loading || !selected.length} onClick={() => setExcluded(current => [...new Set([...current, ...filtered.map(q => q.id)])])}>Desmarcar todas as filtradas</button>
      </div>
      <div className="admin-table-wrapper report-results" role="region" aria-label="Questões disponíveis para o relatório" tabIndex={0}>
        <table className="admin-table report-table">
          <colgroup>
            <col className="report-col-include" />
            <col />
            <col className="report-col-materia" />
            <col className="report-col-type" />
            <col className="report-col-difficulty" />
            <col className="report-col-images" />
          </colgroup>
          <thead><tr><th>Incluir</th><th>Prévia de enunciado</th><th>Matéria</th><th>Tipo</th><th>Dificuldade</th><th>Imagens</th></tr></thead>
          <tbody>{filtered.map(q => <tr key={q.id} className={!excluded.includes(q.id) ? "report-row-selected" : ""}>
            <td><input type="checkbox" aria-label={`Incluir questão ${q.id} no relatório`} checked={!excluded.includes(q.id)} disabled={loading} onChange={e => setExcluded(current => e.target.checked ? current.filter(id => id !== q.id) : [...current, q.id])} /></td>
            <td>{q.previa || 'Questão sem prévia'}</td><td>{q.materia}</td><td>{q.tipo}</td><td>{q.dificuldade}</td><td>{q.temImagem ? 'Sim' : 'Não'}</td>
          </tr>)}</tbody>
        </table>
        {!filtered.length && <p className="empty-message">Nenhuma questão encontrada para os filtros escolhidos.</p>}
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="report-download"><p>PDF com gabarito após cada questão</p><button className="report-button report-button-primary" type="button" disabled={loading || !selected.length} aria-busy={loading} onClick={download}>{loading ? 'Gerando...' : `Baixar relatório (${selected.length})`}</button></div>
    </>}
  </div>;
};
