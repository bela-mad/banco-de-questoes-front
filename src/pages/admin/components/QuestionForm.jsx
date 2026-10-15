import { UnsavedChangesGuard } from '../../../components/UnsavedChangesGuard';
import { ConfirmationDialog } from './ConfirmationDialog';
import { hasCompleteContent, validateQuestionForm } from '../../../services/question-validation';
import { prepareSubmission } from '../../../services/submission-payload';
import '../../submission/styles.css';
import { useCallback, useRef, useState } from 'react';
import { submissionApi } from '../../../services/submission-api';
import { getErrorMessage } from '../../../services/api';
import { useRequest } from '../useRequest';
import { AsyncMessage } from './AsyncMessage';
import { ContentEditor } from './ContentEditor';
import { questionGuidance, simpleQuestionContent } from '../../../services/question-content';

const tipos = ['Discursiva', 'Objetiva', 'Múltipla Escolha', 'V ou F'];
const dificuldades = ['Fácil', 'Médio', 'Difícil'];
export const QuestionForm = ({ question, onSave, onSaved, onCancel }) => {
    const catalog = useRequest(useCallback(() => submissionApi.catalog(), []));
    const [form, setForm] = useState({
        materiaId: String(question.materiaId || ''),
        assuntoId: String(question.assuntoId || ''),
        subassuntoId: String(question.subassuntoId || ''),
        tipo: question.tipo || '',
        dificuldade: question.dificuldade || '',
        fonte: question.fonte || '',
        ...Object.fromEntries(Object.entries(simpleQuestionContent(question)).map(([key, items]) => [key, items.map(item => ({ ...item, id: item.id ?? crypto.randomUUID() }))])),
    });
    const [loading, setLoading] = useState(false);
    const [uploadCount, setUploadCount] = useState(0);
    const [resetOpen, setResetOpen] = useState(false);
    const [editorVersion, setEditorVersion] = useState(0);
    const [fieldErrors, setFieldErrors] = useState({});
    const originalForm = useRef(form);
    const bypassRef = useRef(false);
    const savingRef = useRef(false);
    const [error, setError] = useState('');
    const data = catalog.data;
    const disabled = loading || uploadCount > 0;
    const contentComplete = hasCompleteContent(form.enunciado) && hasCompleteContent(form.resposta);
    const dirty = JSON.stringify(form) !== JSON.stringify(originalForm.current) || uploadCount > 0;
    const update = (name, value) => {
    setForm(current => ({ ...current, [name]: typeof value === 'function' ? value(current[name]) : value }));
    setFieldErrors(current => { const next = { ...current }; delete next[({ novaMateria: 'materiaId', novoAssunto: 'assuntoId', novoSubassunto: 'subassuntoId' })[name] || name]; return next; });
  };

    const handleSave = async (event) => {
        event.preventDefault();
        if (disabled || savingRef.current || !data) return;
        setError('');
        const invalid = validateQuestionForm(form);
        setFieldErrors(invalid);
        if (Object.keys(invalid).length) { setError('Confira os campos destacados antes de salvar.'); requestAnimationFrame(() => { const field = document.querySelector('input[aria-invalid="true"], select[aria-invalid="true"], textarea[aria-invalid="true"]'); field?.focus(); field?.scrollIntoView({ block: 'center', behavior: 'smooth' }); }); return; }
        const assunto = data.assuntos.find((item) => String(item.id) === form.assuntoId && String(item.materiaId) === form.materiaId);
        const subassuntoValido = !form.subassuntoId || data.subassuntos.some((item) => String(item.id) === form.subassuntoId && String(item.assuntoId) === form.assuntoId);
        if (!assunto || !subassuntoValido) {
            setError('Selecione uma classificação válida para a questão.');
            return;
        }
        savingRef.current = true;
        setLoading(true);
        try {
            await onSave(prepareSubmission({ ...form, alternativas: [], subassuntoId: form.subassuntoId || null }));
            bypassRef.current = true;
            onSaved();
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            savingRef.current = false;
            setLoading(false);
        }
    };

    return (
        <form className="inline-edit submission-page question-edit-page" noValidate onSubmit={handleSave}>
            <UnsavedChangesGuard dirty={dirty} bypassRef={bypassRef} /><AsyncMessage {...catalog} />
            {catalog.error && <button type="button" onClick={catalog.reload}>Tentar novamente</button>}
            {data && (
                <fieldset className="question-form-fields" disabled={disabled}>
                    <legend>Dados da questão</legend>
                    <div className="submission-grid">
                        <label>Matéria
                            <select aria-invalid={Boolean(fieldErrors.materiaId)} aria-describedby={fieldErrors.materiaId ? 'edit-materiaId-error' : undefined} required value={form.materiaId} onChange={(event) => setForm({ ...form, materiaId: event.target.value, assuntoId: '', subassuntoId: '' })}>
                                <option value="">Selecione</option>
                                {data.materias.map((item) => <option key={item.id} value={item.id}>{item.nome}</option>)}
                            </select>{fieldErrors.materiaId && <span id="edit-materiaId-error" className="field-error">{fieldErrors.materiaId}</span>}
                        </label>
                        <label>Assunto
                            <select aria-invalid={Boolean(fieldErrors.assuntoId)} aria-describedby={fieldErrors.assuntoId ? 'edit-assuntoId-error' : undefined} required disabled={!form.materiaId} value={form.assuntoId} onChange={(event) => setForm({ ...form, assuntoId: event.target.value, subassuntoId: '' })}>
                                <option value="">Selecione</option>
                                {data.assuntos.filter((item) => String(item.materiaId) === form.materiaId).map((item) => <option key={item.id} value={item.id}>{item.nome}</option>)}
                            </select>{fieldErrors.assuntoId && <span id="edit-assuntoId-error" className="field-error">{fieldErrors.assuntoId}</span>}
                        </label>
                        <label>Subassunto
                            <select aria-invalid={Boolean(fieldErrors.subassuntoId)} aria-describedby={fieldErrors.subassuntoId ? 'edit-subassuntoId-error' : undefined} disabled={!form.materiaId || !form.assuntoId} value={form.subassuntoId} onChange={(event) => update('subassuntoId', event.target.value)}>
                                <option value="">Não informado</option>
                                {data.subassuntos.filter((item) => String(item.assuntoId) === form.assuntoId).map((item) => <option key={item.id} value={item.id}>{item.nome}</option>)}
                            </select>{fieldErrors.subassuntoId && <span id="edit-subassuntoId-error" className="field-error">{fieldErrors.subassuntoId}</span>}
                        </label>
                        <label>Fonte<input required maxLength={255} aria-invalid={Boolean(fieldErrors.fonte)} value={form.fonte} onChange={(event) => update('fonte', event.target.value)} />{fieldErrors.fonte && <span className="field-error">{fieldErrors.fonte}</span>}</label>
                        <label>Tipo de questão
                            <select aria-invalid={Boolean(fieldErrors.tipo)} aria-describedby={fieldErrors.tipo ? 'edit-tipo-error' : undefined} required value={form.tipo} onChange={(event) => update('tipo', event.target.value)}>
                                <option value="">Selecione</option>
                                {tipos.map((tipo) => <option key={tipo}>{tipo}</option>)}
                            </select>{fieldErrors.tipo && <span id="edit-tipo-error" className="field-error">{fieldErrors.tipo}</span>}
                        </label>
                        <label>Nível de dificuldade
                            <select aria-invalid={Boolean(fieldErrors.dificuldade)} aria-describedby={fieldErrors.dificuldade ? 'edit-dificuldade-error' : undefined} required value={form.dificuldade} onChange={(event) => update('dificuldade', event.target.value)}>
                                <option value="">Selecione</option>
                                {dificuldades.map((dificuldade) => <option key={dificuldade}>{dificuldade}</option>)}
                            </select>{fieldErrors.dificuldade && <span id="edit-dificuldade-error" className="field-error">{fieldErrors.dificuldade}</span>}
                        </label>
                    </div>
                    {question.alternativas?.length > 0 && <p>As alternativas foram reunidas no enunciado e as corretas no gabarito. Confira a ordem e as letras antes de salvar.</p>}
                    <ContentEditor key={`enunciado-${editorVersion}`} title="Enunciado" error={fieldErrors.enunciado} description={questionGuidance(form.tipo).enunciado} contents={form.enunciado} onChange={(value) => update('enunciado', value)} onUploadStart={() => setUploadCount(count => count + 1)} onUploadEnd={() => setUploadCount(count => count - 1)} />
                    <ContentEditor key={`resposta-${editorVersion}`} title="Gabarito / resposta esperada" error={fieldErrors.resposta} description={questionGuidance(form.tipo).resposta} contents={form.resposta} onChange={(value) => update('resposta', value)} onUploadStart={() => setUploadCount(count => count + 1)} onUploadEnd={() => setUploadCount(count => count - 1)} />
                </fieldset>
            )}
            {error && <p className="form-error" role="alert">{error}</p>}
            <div className="edit-buttons"><button type="button" disabled={disabled || !dirty} onClick={() => setResetOpen(true)}>Restaurar versão original</button>
                <button type="button" disabled={disabled} onClick={onCancel}>Cancelar</button>
                <button type="submit" aria-describedby={!contentComplete ? 'edit-content-required' : undefined} disabled={disabled || !data || !contentComplete}>{loading ? 'Salvando...' : 'Salvar alterações'}</button>
            </div>
            {!contentComplete && <p id="edit-content-required" className="submission-content-required" role="status">Adicione pelo menos um texto ou uma imagem ao enunciado e ao gabarito. Preencha ou remova os blocos vazios.</p>}
            {resetOpen && <ConfirmationDialog title="Restaurar a versão original?" description="Todas as alterações não salvas serão descartadas, incluindo textos, imagens e classificação." confirmLabel="Restaurar tudo" onCancel={() => setResetOpen(false)} onConfirm={() => { if (disabled) return; setForm(structuredClone(originalForm.current)); setEditorVersion(value => value + 1); setFieldErrors({}); setError(''); setResetOpen(false); }} />}
        </form>
    );
};
