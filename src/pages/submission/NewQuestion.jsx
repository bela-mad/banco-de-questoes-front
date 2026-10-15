import { FieldHelp } from '../../components/FieldHelp';
import { UnsavedChangesGuard } from '../../components/UnsavedChangesGuard';
import { ContentEditor } from '../admin/components/ContentEditor';
import { hasCompleteContent, validateQuestionForm } from '../../services/question-validation';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Logo } from '../../components/logo/logo';
import { Footer } from '../../components/footer/footer';
import { NavbarSimples } from '../../components/navbar-simples/navbar-simples';
import { submissionApi } from '../../services/submission-api';
import { questionGuidance, simpleQuestionContent } from '../../services/question-content';
import { getErrorMessage } from '../../services/api';
import { useRequest } from '../admin/useRequest';
import { ConfirmationDialog } from '../admin/components/ConfirmationDialog';
import '../admin/components/styles.css';
import './styles.css';

const ClassificationField = ({ label, options, value, name, onSelect, onNameChange, disabled = false, optional = false, error }) => {
  const errorId = useId(); return <div className="submission-classification-field">
    <label><span>{label}{!optional && <span className="required-mark" aria-hidden="true"> *</span>}</span>
      <select aria-invalid={Boolean(error)} aria-describedby={error ? errorId : undefined} required={!optional} disabled={disabled} value={value} onChange={event => onSelect(event.target.value)}>
        <option value="">{optional ? 'Selecione (opcional)' : 'Selecione'}</option>
        {options.map(item => <option key={item.id} value={item.id}>{item.nome}</option>)}
        <option value="nova">{optional ? 'Novo subassunto' : label === 'Matéria' ? 'Nova matéria' : 'Novo assunto'}</option>
      </select>
    </label>
    {value === 'nova' && <label>Nome {label === 'Matéria' ? 'da nova matéria' : label === 'Assunto' ? 'do novo assunto' : 'do novo subassunto'}
      <input aria-invalid={Boolean(error)} aria-describedby={error ? errorId : undefined} required minLength={2} maxLength={255} value={name || ''} onChange={event => onNameChange(event.target.value)} placeholder={`Informe ${label === 'Matéria' ? 'a matéria' : label === 'Assunto' ? 'o assunto' : 'o subassunto'}`} />
    </label>}
    {error && <p className="field-error" id={errorId}>{error}</p>}</div>;
};

export const NewQuestion = ({ correction = false }) => {
  const location = useLocation();
  const token = correction ? location.hash.slice(1) : '';
  const catalog = useRequest(useCallback(async () => {
    const [data, question] = await Promise.all([submissionApi.catalog(), correction ? submissionApi.correction(token) : null]);
    return { ...data, question };
  }, [correction, token]));
  const [form, setForm] = useState({ materiaId: '', assuntoId: '', subassuntoId: '', novaMateria: '', novoAssunto: '', novoSubassunto: '', dificuldade: '', tipo: '', fonte: '', enunciado: [], resposta: [], nome: '', email: '', observacoes: '' });
  const [outraFonte, setOutraFonte] = useState(false);
  const originalForm = useRef({ form, outraFonte: false });
  const [resetOpen, setResetOpen] = useState(false);
  const [editorVersion, setEditorVersion] = useState(0);
  useEffect(() => {
    const question = catalog.data?.question;
    if (!question) return;
    const content = simpleQuestionContent(question);
    const blocks = items => items.map(item => ({ ...item, id: crypto.randomUUID() }));
    const restoredForm = {
      materiaId: question.novaMateria ? 'nova' : String(question.materiaId || ''), assuntoId: question.novoAssunto ? 'nova' : String(question.assuntoId || ''), subassuntoId: question.novoSubassunto ? 'nova' : String(question.subassuntoId || ''),
      novaMateria: question.novaMateria || '', novoAssunto: question.novoAssunto || '', novoSubassunto: question.novoSubassunto || '',
      dificuldade: question.dificuldade, tipo: question.tipo, fonte: question.fonte,
      enunciado: blocks(content.enunciado), resposta: blocks(content.resposta), nome: question.nome, email: question.email, observacoes: question.observacoes || ''
    };
    const customSource = !catalog.data.fontes.includes(question.fonte);
    originalForm.current = { form: restoredForm, outraFonte: customSource };
    setForm(restoredForm);
    setOutraFonte(customSource);
  }, [catalog.data]);
  const pendingUploads = useRef(0);
  const sending = useRef(false);
  const [uploadCount, setUploadCount] = useState(0);
  const onUploadStart = () => { pendingUploads.current++; setUploadCount(pendingUploads.current); };
  const onUploadEnd = () => { pendingUploads.current--; setUploadCount(pendingUploads.current); };
  const [error, setError] = useState(''); const [success, setSuccess] = useState(''); const [loading, setLoading] = useState(false);
  const update = (name, value) => {
    setForm(current => ({ ...current, [name]: typeof value === 'function' ? value(current[name]) : value }));
    setFieldErrors(current => { const next = { ...current }; delete next[({ novaMateria: 'materiaId', novoAssunto: 'assuntoId', novoSubassunto: 'subassuntoId' })[name] || name]; return next; });
  };
  const [fieldErrors, setFieldErrors] = useState({});
  const dirty = !success && (JSON.stringify(form) !== JSON.stringify(originalForm.current.form) || uploadCount > 0);
  const contentComplete = hasCompleteContent(form.enunciado) && hasCompleteContent(form.resposta);
  const submit = async (event) => {
    event.preventDefault();
    if (sending.current || success) return;
    if (pendingUploads.current) return setError('Aguarde o envio das imagens antes de submeter a questão.');
    setError(''); setSuccess('');
    const invalid = validateQuestionForm(form, true);
    setFieldErrors(invalid);
    if (Object.keys(invalid).length) { setError('Confira os campos destacados antes de enviar.'); requestAnimationFrame(() => { const field = document.querySelector('input[aria-invalid="true"], select[aria-invalid="true"], textarea[aria-invalid="true"]'); field?.focus(); field?.scrollIntoView({ block: 'center', behavior: 'smooth' }); }); return; }
    if (!contentComplete) return setError('Adicione pelo menos um texto ou uma imagem ao enunciado e ao gabarito. Preencha ou remova os blocos vazios.');
    sending.current = true;
    setLoading(true); try {
      if (correction) await submissionApi.correct(token, form);
      else await submissionApi.create(form);
      setSuccess(correction ? 'Correção enviada com sucesso! A questão será analisada novamente. Este link já foi utilizado.' : 'Questão enviada com sucesso! Ela será analisada pela equipe responsável e em breve você receberá um retorno.');
    }
    catch (err) { setError(getErrorMessage(err)); } finally { sending.current = false; setLoading(false); }
  };
  const data = catalog.data;
  const subassuntosDisponiveis = data?.subassuntos.filter((item) => String(item.assuntoId) === form.assuntoId) || [];

  if (catalog.loading) {
    return (
      <main className="submission-state submission-loading">
        <div className="submission-loading-card">
          <Logo />
          <span className="submission-spinner" aria-hidden="true" />
          <div role="status">
            <h1>Preparando seu formulário</h1>
            <p>Carregando as informações para você enviar sua questão.</p>
          </div>
        </div>
      </main>
    );
  }

  if (catalog.error || !data) {
    return (
      <main className="submission-state submission-error-state">
        <section className="submission-error-card" aria-labelledby="submission-error-title">
          <div className="submission-error-brand"><Logo /></div>
          <h1 id="submission-error-title">{correction ? 'Correção indisponível' : 'Formulário indisponível'}</h1>
          <p className="submission-error-message" role="alert">
            {catalog.error || 'Não foi possível carregar o formulário de submissão.'}
          </p>
          <div className="submission-error-actions">
            {!correction && <button type="button" onClick={catalog.reload}>Tentar novamente</button>}
            <Link to="/">Voltar ao início</Link>
          </div>
        </section>
      </main>
    );
  }

  return <div className={`admin-page submission-page${correction ? ' correction-page' : ''}`}><UnsavedChangesGuard dirty={dirty} /><NavbarSimples /><main className="submission-main"><h1>{correction ? 'Corrigir questão enviada' : 'Submissão de nova questão'}</h1><p className="submission-intro">{correction ? 'Confira as correções solicitadas pela equipe e atualize os campos necessários. Ao terminar, clique em “Enviar correção” para que sua questão seja analisada novamente.' : 'Ajude a ampliar o banco de questões do SimulaComp enviando uma questão com seu gabarito. Após a aprovação da equipe, ela ficará disponível para outras pessoas estudarem.'}</p>{correction && catalog.data?.question && <section className="correction-instructions" aria-labelledby="correction-instructions-title"><h2 id="correction-instructions-title">Correções solicitadas</h2><p style={{ whiteSpace: 'pre-wrap' }}>{Array.isArray(catalog.data.question.ajustes) ? catalog.data.question.ajustes.join('\n') : catalog.data.question.ajustes}</p></section>}<form noValidate onSubmit={submit} aria-busy={loading}><fieldset className="submission-fields" disabled={loading || Boolean(success)}>
    <div className="submission-grid">
      <ClassificationField label="Matéria" error={fieldErrors.materiaId} options={data.materias} value={form.materiaId} name={form.novaMateria} onNameChange={value => update('novaMateria', value)} onSelect={value => setForm(current => ({ ...current, materiaId: value, novaMateria: '', assuntoId: '', novoAssunto: '', subassuntoId: '', novoSubassunto: '' }))} />
      <ClassificationField label="Assunto" error={fieldErrors.assuntoId} options={data.assuntos.filter(item => String(item.materiaId) === form.materiaId)} disabled={!form.materiaId} value={form.assuntoId} name={form.novoAssunto} onNameChange={value => update('novoAssunto', value)} onSelect={value => setForm(current => ({ ...current, assuntoId: value, novoAssunto: '', subassuntoId: '', novoSubassunto: '' }))} />
      <ClassificationField label="Subassunto" error={fieldErrors.subassuntoId} optional options={subassuntosDisponiveis} disabled={!form.assuntoId} value={form.subassuntoId} name={form.novoSubassunto} onNameChange={value => update('novoSubassunto', value)} onSelect={value => setForm(current => ({ ...current, subassuntoId: value, novoSubassunto: '' }))} />
      <label><span>Nível de dificuldade <span className="required-mark" aria-hidden="true">*</span></span><select aria-invalid={Boolean(fieldErrors.dificuldade)} aria-describedby={fieldErrors.dificuldade ? 'submission-dificuldade-error' : undefined} required value={form.dificuldade} onChange={(e) => update('dificuldade', e.target.value)}><option value="">Selecione</option><option>Fácil</option><option>Médio</option><option>Difícil</option></select>{fieldErrors.dificuldade && <span id="submission-dificuldade-error" className="field-error">{fieldErrors.dificuldade}</span>}</label><label><span>Tipo de questão <span className="required-mark" aria-hidden="true">*</span></span><select aria-invalid={Boolean(fieldErrors.tipo)} aria-describedby={fieldErrors.tipo ? 'submission-tipo-error' : undefined} required value={form.tipo} onChange={(e) => update('tipo', e.target.value)}><option value="">Selecione</option><option>Discursiva</option><option>Objetiva</option><option>Múltipla Escolha</option><option>V ou F</option></select>{fieldErrors.tipo && <span id="submission-tipo-error" className="field-error">{fieldErrors.tipo}</span>}</label><label><span>Fonte <span className="required-mark" aria-hidden="true">*</span> <FieldHelp description="Selecione uma fonte cadastrada ou escolha ''Outra fonte'' para informar uma nova origem da questão." /></span><select aria-label="Fonte" required value={outraFonte ? 'outra' : form.fonte ? `fonte:${form.fonte}` : ''} onChange={(e) => { setOutraFonte(e.target.value === 'outra'); update('fonte', e.target.value.startsWith('fonte:') ? e.target.value.slice(6) : ''); }}>
        <option value="">Selecione</option>
        {data.fontes.map((fonte) => <option key={fonte} value={`fonte:${fonte}`}>{fonte}</option>)}
        <option value="outra">Outra fonte</option>
      </select>{fieldErrors.fonte && <span className="field-error">{fieldErrors.fonte}</span>}</label>
      {outraFonte && <label><span>Informe a fonte <span className="required-mark" aria-hidden="true">*</span></span><input type="text" required maxLength={255} aria-invalid={Boolean(fieldErrors.fonte)} value={form.fonte} onChange={(e) => update('fonte', e.target.value)} placeholder="Ex.: ENADE 2024, livro ou autoria própria" /></label>}</div>
    <ContentEditor key={`enunciado-${editorVersion}`} onUploadStart={onUploadStart} onUploadEnd={onUploadEnd} title="Enunciado" error={fieldErrors.enunciado} description={questionGuidance(form.tipo).enunciado} contents={form.enunciado} onChange={(value) => update('enunciado', value)} /><ContentEditor key={`resposta-${editorVersion}`} onUploadStart={onUploadStart} onUploadEnd={onUploadEnd} title="Gabarito / resposta esperada" error={fieldErrors.resposta} description={questionGuidance(form.tipo).resposta} contents={form.resposta} onChange={(value) => update('resposta', value)} />
    <h2>Dados do envio</h2><p className="submission-details-description">O nome identifica quem enviou a questão, e o e-mail permite que a equipe entre em contato caso precise esclarecer alguma informação. Em observações, você pode incluir detalhes que ajudem na avaliação da questão.</p><div className="submission-grid"><label><span>Nome do colaborador <span className="required-mark" aria-hidden="true">*</span></span><input required maxLength={255} autoComplete="name" readOnly={correction} value={form.nome} onChange={(e) => update('nome', e.target.value)} />{fieldErrors.nome && <span className="field-error">{fieldErrors.nome}</span>}</label><label><span>E-mail para retorno <span className="required-mark" aria-hidden="true">*</span></span><input type="email" required maxLength={255} autoComplete="email" readOnly={correction} value={form.email} onChange={(e) => update('email', e.target.value)} />{fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}</label><label>Observações<input maxLength={10000} value={form.observacoes} onChange={(e) => update('observacoes', e.target.value)} /></label></div>{error && <p className="form-error" role="alert">{error}</p>}{success && <p className="form-success" role="status">{success}</p>}{!success && <div className="submission-form-actions"><button type="button" className="submission-reset" disabled={loading || uploadCount > 0} onClick={() => setResetOpen(true)}>{correction ? 'Desfazer todas as alterações' : 'Limpar formulário'}</button><button className="submit-question" aria-describedby={!contentComplete ? 'submission-content-required' : undefined} disabled={loading || uploadCount > 0 || !contentComplete}>{loading ? 'Enviando...' : correction ? 'Enviar correção' : 'Submeter questão'}</button></div>}{!success && !contentComplete && <p id="submission-content-required" className="submission-content-required" role="status">Adicione pelo menos um texto ou uma imagem ao enunciado e ao gabarito. Preencha ou remova os blocos vazios.</p>}
  </fieldset>{resetOpen && <ConfirmationDialog title={correction ? 'Restaurar a versão original?' : 'Limpar o formulário?'} description={correction ? 'Todas as alterações feitas nesta página serão descartadas. Os dados, textos e imagens voltarão à versão recebida para correção.' : 'Os campos e conteúdos preenchidos serão apagados. Deseja continuar?'} confirmLabel={correction ? 'Restaurar tudo' : 'Limpar formulário'} onCancel={() => setResetOpen(false)} onConfirm={() => {
    if (loading || pendingUploads.current || success) return;
    setForm(structuredClone(originalForm.current.form));
    setOutraFonte(originalForm.current.outraFonte);
    setEditorVersion(current => current + 1);
    setError('');
    setFieldErrors({});
    setResetOpen(false);
  }} />}{success && !correction && <button type="button" className="submit-question" onClick={() => window.location.reload()}>Enviar outra questão</button>}</form></main><Footer /></div>;
};
