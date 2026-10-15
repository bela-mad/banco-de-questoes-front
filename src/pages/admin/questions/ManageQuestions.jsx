import { ConfirmationDialog } from '../components/ConfirmationDialog';
import { useCallback, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMagnifyingGlass } from '@fortawesome/free-solid-svg-icons';
import { useLocation, useNavigate } from 'react-router-dom';
import { adminApi } from '../../../services/admin-api';
import { getErrorMessage } from '../../../services/api';
import { useRequest } from '../useRequest';
import { AsyncMessage } from '../components/AsyncMessage';
import { QuestionTable } from '../components/QuestionTable';
import { matchesQuestion } from '../../../services/admin-table-search';

const Stat = ({ value, label }) => <div className="stat-card"><strong>{value ?? 0}</strong><span>{label}</span></div>;

export const ManageQuestions = () => {
  const location = useLocation();
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [statusTarget, setStatusTarget] = useState(null);
  const [message, setMessage] = useState(location.state?.message || '');
  const request = useRequest(useCallback(() => adminApi.questions(), []));
  const navigate = useNavigate();
  const filtered = request.data?.questoes.filter(question => matchesQuestion(question, query, question.ativo === false ? 'Editar Ativar' : 'Editar Desativar', 'activity'));
  const data = filtered && { questoes: filtered, total: filtered.length, ativas: filtered.filter(q => q.ativo).length, inativas: filtered.filter(q => !q.ativo).length, comImagem: filtered.filter(q => q.temImagem).length };

  const handleStatusChange = async (question) => {
    if (isUpdatingStatus) return;
    const ativo = question.ativo === false;
    setStatusTarget(null);
    setMessage('');
    setError('');
    setIsUpdatingStatus(true);
    try {
      await adminApi.setQuestionActive(question.id, ativo);
      await request.reload();
      setMessage(ativo ? 'Questão ativada. Ela voltará a participar de novas listas.' : 'Questão desativada. Ela não participará de novas listas.');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleSearch = (event) => {
    event.preventDefault();
    const busca = search.trim();
    if (busca === query) request.reload();
    else setQuery(busca);
  };

  return (
    <>
      <h1>Gerenciar questões</h1>
      {message && <p className="form-success" role="status">{message}</p>}
      {statusTarget && <ConfirmationDialog
        title={statusTarget.ativo === false ? 'Ativar questão?' : 'Desativar questão?'}
        description={statusTarget.ativo === false ? 'Ela voltará a aparecer no acervo e poderá ser incluída em novas listas.' : 'Ela deixará de aparecer em novas listas. Os dados da questão serão mantidos.'}
        confirmLabel={statusTarget.ativo === false ? 'Ativar questão' : 'Desativar questão'}
        confirmTone={statusTarget.ativo === false ? 'approve' : 'danger'}
        onCancel={() => setStatusTarget(null)}
        onConfirm={() => handleStatusChange(statusTarget)}
      />}
      {data && (
        <div className="stats-grid">
          <Stat value={data.total} label="questões encontradas" />
          <Stat value={data.ativas} label="questões ativas" />
          <Stat value={data.inativas} label="questões inativas" />
          <Stat value={data.comImagem} label="com imagem" />
        </div>
      )}
      <form className="management-search" onSubmit={handleSearch}>
        <input aria-label="Buscar questões" placeholder="Buscar por matéria, tipo de questão, dificuldade, ..." value={search} onChange={(event) => setSearch(event.target.value)} />
        <button type="submit" aria-label="Buscar" disabled={request.loading || isUpdatingStatus}><FontAwesomeIcon icon={faMagnifyingGlass} /></button>
      </form>
      {error && <p className="form-error" role="alert">{error}</p>}
      <AsyncMessage {...request} />
      {data && <QuestionTable statusMode="activity" searchable={false} questions={data.questoes} actions={{ edit: (question) => navigate(`/admin/questoes/${question.id}/editar`), toggleActive: setStatusTarget }} disabled={isUpdatingStatus} />}
    </>
  );
};
