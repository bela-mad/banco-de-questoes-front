import { ConfirmationDialog } from '../components/ConfirmationDialog';
import { UnsavedChangesGuard } from '../../../components/UnsavedChangesGuard';
import { FieldHelp } from '../../../components/FieldHelp';
import { ImagePreview } from '../../../components/ImagePreview';
import { EmailNotice } from '../components/EmailNotice';
import { useCallback, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';


import { adminApi } from '../../../services/admin-api';
import { api, getErrorMessage } from '../../../services/api';
import { useRequest } from '../useRequest';
import { AsyncMessage } from '../components/AsyncMessage';
import { StatusBadge } from '../components/StatusBadge';

import { simpleQuestionContent } from '../../../services/question-content';

const Content = ({ items = [] }) => items.map((item, index) => item.tipo === 'imagem'
  ? <ImagePreview className="review-image" key={item.id || index} src={new URL(item.url, new URL(api.defaults.baseURL || '/', window.location.origin)).href} alt={item.descricao || 'Imagem da questão'} />
  : <p key={item.id || index}>{item.texto}</p>);

export const ReviewSubmission = () => {
  const { id } = useParams();
  const request = useRequest(useCallback(() => adminApi.submission(id), [id]));
  const [parecer, setParecer] = useState('');
  const [ajustes, setAjustes] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [confirmation, setConfirmation] = useState(null);
  const submitting = useRef(false);

  const similar = useRequest(useCallback(() => adminApi.similarQuestions(id), [id]));
  const question = request.data;
  const content = question ? simpleQuestionContent(question) : null;
  const podeRevisar = question?.status === 'pendente' && !loading && !request.loading;

  const handleReview = async (acao, confirmed = false) => {
    if (!podeRevisar || submitting.current) return;
    setError('');
    setMessage('');
    if (acao === 'rejeitar' && !parecer.trim()) {
      setError('Informe o parecer antes de rejeitar.');
      return;
    }
    if (acao === 'solicitar_ajustes' && !ajustes.trim()) {
      setError('Informe os ajustes solicitados.');
      return;
    }
    if (['aprovar', 'rejeitar'].includes(acao) && !confirmed) {
      setConfirmation({ acao, id });
      return;
    }
    submitting.current = true;
    setLoading(true);
    try {
      await adminApi.review(id, { acao, parecer: parecer.trim(), ajustes: ajustes.trim() });
      setMessage('Revisão registrada. Confira abaixo o status do e-mail.');
      setParecer('');
      setAjustes('');
      await request.reload();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      submitting.current = false;
      setLoading(false);
    }
  };



  const handleResend = async () => { if (loading) return; setLoading(true); setError(''); try { await adminApi.resendEmail(id); await request.reload(); } catch (err) { setError(getErrorMessage(err)); } finally { setLoading(false); } };
  return (
    <>
      <UnsavedChangesGuard dirty={Boolean(parecer || ajustes)} />
      {confirmation?.id === id && <ConfirmationDialog title={confirmation.acao === 'rejeitar' ? 'Rejeitar questão?' : 'Aprovar questão?'} description={confirmation.acao === 'rejeitar' ? 'A questão não será publicada, e o autor receberá o parecer por e-mail.' : 'A questão ficará disponível no acervo, e o autor será avisado por e-mail.'} confirmLabel={confirmation.acao === 'rejeitar' ? 'Confirmar rejeição' : 'Confirmar aprovação'} confirmTone={confirmation.acao === 'aprovar' ? 'approve' : 'danger'} onCancel={() => setConfirmation(null)} onConfirm={() => { const { acao } = confirmation; setConfirmation(null); handleReview(acao, true); }} />}

      <h1>Revisar questão submetida</h1>
      <AsyncMessage {...request} />
      {request.error && <button type="button" onClick={request.reload}>Tentar novamente</button>}
      {message && <p className="form-success" role="status">{message}</p>}
      {question && (
        <article className="review-card">
          <header>
            <div>
              <div className="review-title">
                <h2>Questão #{question.codigo || question.id}</h2>
              </div>
              {question.dataSubmissao && <p>Submetida em {new Date(question.dataSubmissao).toLocaleDateString('pt-BR')}</p>}
            </div>

            <StatusBadge status={question.status} />
          </header>
          <>
            <dl className="metadata-grid">
              {[
                ['Matéria', question.materia], ['Assunto', question.assunto], ['Subassunto', question.subassunto],
                ['Nível de dificuldade', question.dificuldade], ['Tipo de questão', question.tipo], ['Fonte', question.fonte],
                ['Autor da submissão', question.autor], ['E-mail para contato', question.email],
                ['Observação do usuário', question.observacoes],
              ].map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value || 'Não informado'}{({ 'Matéria': question.novaMateria, 'Assunto': question.novoAssunto, 'Subassunto': question.novoSubassunto })[name] && <span className="proposed-classification">Novo — aguardando aprovação</span>}</dd></div>)}
            </dl>
            {similar.data?.length > 0 && <section className="similar-questions" aria-label="Possíveis questões semelhantes"><h3>Confira possíveis questões semelhantes</h3><p>A comparação inclui questões ativas e inativas. Se forem duplicatas, mantenha apenas uma ativa. Você pode cancelar a aprovação e reativar uma questão existente no gerenciamento do banco. Este aviso não impede a aprovação.</p><ul>{similar.data.map(item => <li key={item.id}><a href={`/admin/questoes/${item.id}/editar`} target="_blank" rel="noreferrer">Questão #{item.codigo}</a><span> — {item.ativo ? 'Ativa' : 'Inativa'}</span></li>)}</ul></section>}
            {similar.error && <p className="content-limits">Não foi possível conferir questões semelhantes. <button type="button" className="text-action" onClick={similar.reload}>Tentar novamente</button></p>}
            <h3>Enunciado</h3>
            <section className="question-full">
              <Content items={content.enunciado} />
            </section><h3>Gabarito / resposta esperada</h3><section className="question-full"><Content items={content.resposta} />
            </section>
          </>

          {error && <p className="form-error" role="alert">{error}</p>}
          <EmailNotice question={question} loading={loading} onResend={handleResend} />
          {question.status === 'ajustes_solicitados' && <section className="question-full review-saved-corrections"><h3>Correções solicitadas</h3><p style={{ whiteSpace: 'pre-wrap' }}>{Array.isArray(question.ajustes) ? question.ajustes.join('\n') : question.ajustes}</p></section>}
          <fieldset disabled={!podeRevisar} className="review-form">
            <div className="review-feedback-field">
              <div className="review-feedback-label">
                <label htmlFor="review-parecer">Parecer da equipe</label>
                <FieldHelp description="Avalie a questão e explique a decisão. Ex.: “A questão é relevante, mas precisa de ajustes.” Opcional ao aprovar ou solicitar correções; obrigatório ao rejeitar." />
              </div>
              <textarea maxLength={10000} id="review-parecer" rows="4" placeholder="Escreva sua avaliação geral da questão." value={parecer} onChange={(event) => setParecer(event.target.value)} />
            </div>
            <div className="review-feedback-field">
              <div className="review-feedback-label">
                <label htmlFor="review-ajustes">Correções solicitadas</label>
                <FieldHelp description="Diga exatamente o que o autor deve alterar. Ex.: “Corrigir o gabarito para B e enviar uma imagem mais nítida.” Obrigatório ao solicitar correções." />
              </div>
              <textarea maxLength={10000} id="review-ajustes" rows="4" placeholder="Liste as mudanças necessárias." value={ajustes} onChange={(event) => setAjustes(event.target.value)} />
            </div>
          </fieldset>
          <div className="review-buttons">
            <button type="button" className="approve" disabled={!podeRevisar} onClick={() => handleReview('aprovar')}>Aprovar</button>
            <button type="button" className="adjust" disabled={!podeRevisar} onClick={() => handleReview('solicitar_ajustes')}>Solicitar ajustes</button>
            <button type="button" className="reject" disabled={!podeRevisar} onClick={() => handleReview('rejeitar')}>Rejeitar</button>
          </div>
        </article>
      )}
    </>
  );
};
