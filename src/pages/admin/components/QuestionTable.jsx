import { Link } from 'react-router-dom';
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { matchesQuestion, questionDisplayStatus } from '../../../services/admin-table-search';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEllipsisVertical, faMagnifyingGlass } from '@fortawesome/free-solid-svg-icons';
import { StatusBadge } from './StatusBadge';

const preview = (question) => question.previa || (Array.isArray(question.enunciado)
  ? question.enunciado.filter((item) => item.tipo === 'texto').map((item) => item.texto).join(' ')
  : question.enunciado) || 'Questão sem prévia';

const QuestionActions = ({ question, actions, disabled }) => {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const menuId = useId();
  useLayoutEffect(() => {
    if (!open) return;
    const trigger = triggerRef.current.getBoundingClientRect();
    const menu = menuRef.current;
    const { width, height } = menu.getBoundingClientRect();
    const gap = 6;
    const top = trigger.bottom + gap + height <= window.innerHeight - 8
      ? trigger.bottom + gap
      : Math.max(8, trigger.top - gap - height);
    menu.style.top = `${top}px`;
    menu.style.left = `${Math.max(8, Math.min(trigger.right - width, window.innerWidth - width - 8))}px`;
    menu.querySelector('button:not(:disabled)')?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const closeOutside = (event) => {
      if (!menuRef.current?.contains(event.target) && !triggerRef.current?.contains(event.target)) setOpen(false);
    };
    const close = () => setOpen(false);
    const escape = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('keydown', escape);
    window.addEventListener('scroll', close, true);
    window.addEventListener('resize', close);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('keydown', escape);
      window.removeEventListener('scroll', close, true);
      window.removeEventListener('resize', close);
    };
  }, [open]);

  const selectAction = (action) => {
    setOpen(false);
    action(question);
  };

  return <div className="question-actions">
    <button ref={triggerRef} type="button" className="question-actions-trigger" aria-label={`Ações da questão ${question.id}`} aria-expanded={open} aria-controls={open ? menuId : undefined} onClick={() => setOpen(value => !value)}><FontAwesomeIcon icon={faEllipsisVertical} /></button>
    {open && createPortal(<div ref={menuRef} id={menuId} className="question-actions-menu" role="group" aria-label={`Ações da questão ${question.id}`} onBlur={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget) && !triggerRef.current?.contains(event.relatedTarget)) setOpen(false);
    }}>
      <button type="button" disabled={disabled} onClick={() => selectAction(actions.edit)}>Editar</button>
      <button type="button" disabled={disabled} onClick={() => selectAction(actions.toggleActive)}>{question.ativo === false ? 'Ativar' : 'Desativar'}</button>
    </div>, document.body)}
  </div>;
};

export const QuestionTable = ({ questions = [], review = false, actions, disabled = false, searchable = true, pageSize = 10, statusMode = 'review' }) => {
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [pagination, setPagination] = useState({ signature: '', page: 1 });
  const filtered = questions.filter(question => matchesQuestion({ ...question, previa: preview(question) }, query, review ? 'Revisar' : actions ? (question.ativo === false ? 'Editar Ativar' : 'Editar Desativar') : '', statusMode));
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const signature = JSON.stringify([query, filtered.map(q => q.id)]);
  const page = pagination.signature === signature ? Math.min(pagination.page, pages) : 1;
  const displayed = filtered.slice((page - 1) * pageSize, page * pageSize);
  return <>
  {searchable && <form className="management-search" onSubmit={event => { event.preventDefault(); setQuery(search); }}>
    <input aria-label="Buscar nesta tabela" placeholder="Buscar por matéria, tipo de questão, dificuldade, ..." value={search} onChange={event => setSearch(event.target.value)} />
    <button type="submit" aria-label="Buscar nesta tabela"><FontAwesomeIcon icon={faMagnifyingGlass} /></button>
  </form>}
  <div className="admin-table-wrapper" role="region" aria-label={review ? 'Tabela de submissões' : 'Tabela de questões'} tabIndex={0}>
    <table className="admin-table">
      <colgroup>
        <col />
        <col className="admin-col-materia" />
        <col className="admin-col-type" />
        <col className="admin-col-difficulty" />
        <col className="admin-col-images" />
        <col className="admin-col-status" />
        {(review || actions) && <col className="admin-col-actions" />}
      </colgroup>
      <thead><tr><th>Prévia de enunciado</th><th>Matéria</th><th>Tipo</th><th>Dificuldade</th><th>Imagens</th><th>Status</th>{(review || actions) && <th>Ações</th>}</tr></thead>
      <tbody>{displayed.map((question) => (
        <tr key={question.id}>
          <td><span className="question-preview" title={preview(question)}>{preview(question)}</span></td>
          <td>{question.materia}</td><td>{question.tipo}</td><td>{question.dificuldade}</td><td>{question.temImagem ? 'Sim' : 'Não'}</td><td><StatusBadge status={questionDisplayStatus(question, statusMode)} /></td>
          {review && <td><Link className="small-action" to={`/admin/submissoes/${question.id}`}>Revisar</Link></td>}
          {actions && <td><QuestionActions question={question} actions={actions} disabled={disabled} /></td>}
        </tr>
      ))}</tbody>
    </table>
    {!filtered.length && <p className="empty-message">Nenhuma questão encontrada.</p>}
  </div>
  {filtered.length > pageSize && <nav className="table-pagination" aria-label="Paginação de questões">
    <span role="status">Página {page} de {pages} · {filtered.length} questões</span>
    <button type="button" disabled={page <= 1} onClick={() => setPagination({ signature, page: page - 1 })}>Anterior</button>
    <button type="button" disabled={page >= pages} onClick={() => setPagination({ signature, page: page + 1 })}>Próxima</button>
  </nav>}
  </>;
};
