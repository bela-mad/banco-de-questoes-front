import { useCallback } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../../services/admin-api';
import { useRequest } from '../useRequest';
import { AsyncMessage } from '../components/AsyncMessage';
import { QuestionTable } from '../components/QuestionTable';

const Stat = ({ value, label }) => <div className="stat-card"><strong>{value ?? '—'}</strong><span>{label}</span></div>;

export const DashboardAdmin = () => {
  const request = useRequest(useCallback(() => adminApi.dashboard(), []));
  return (
    <>
      <h1>Dashboard</h1>
      <AsyncMessage {...request} />
      {request.error && <button type="button" onClick={request.reload}>Tentar novamente</button>}
      {request.data && (
        <>
          <div className="stats-grid dashboard-stats">
            <Stat value={request.data.disponiveis} label="questões disponíveis no acervo" />
            <Stat value={request.data.desativadas} label="questões desativadas" />
            <Stat value={request.data.aguardandoAnalise} label="submissões aguardando análise" />
            <Stat value={request.data.aguardandoCorrecao} label="submissões aguardando correção" />
          </div>
          <h2>Ações rápidas</h2>
          <div className="quick-grid">
            <article><h3>Gerar relatório</h3><p>Filtre e selecione as questões que deseja incluir no relatório com gabarito.</p><Link to="/admin/relatorios">Selecionar questões</Link></article>
            <article><h3>Ver submissões</h3><p>Revise e aprove questões submetidas.</p><Link to="/admin/submissoes">Ver</Link></article>
            <article><h3>Gerenciar o banco</h3><p>Busque, edite ou desative as questões.</p><Link to="/admin/questoes">Ver</Link></article>
          </div>
          <section className="dashboard-submissions" aria-labelledby="dashboard-submissions-title">
            <h2 id="dashboard-submissions-title">Últimas submissões</h2>
            <QuestionTable questions={request.data.ultimasSubmissoes} review />
          </section>
        </>
      )}
    </>
  );
};

