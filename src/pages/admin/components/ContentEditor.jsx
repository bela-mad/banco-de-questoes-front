import { useEffect, useId, useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faGripVertical, faTrashCan } from '@fortawesome/free-solid-svg-icons';
import { submissionApi } from '../../../services/submission-api';
import { api, getErrorMessage } from '../../../services/api';
import { ConfirmationDialog } from './ConfirmationDialog';
import { ImagePreview } from '../../../components/ImagePreview';
import { CONTENT_LIMITS } from '../../../services/question-validation';
const emptyContent = () => ({ id: crypto.randomUUID(), tipo: 'texto', texto: '' });

export const ContentEditor = ({ title, description, contents, onChange, onUploadStart, onUploadEnd, error }) => {
  const descriptionId = useId();
  const errorId = useId();
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [pendingPreview, setPendingPreview] = useState('');
  const [previews, setPreviews] = useState({});
  const previewUrls = useRef([]);
  const blocksRef = useRef(null);
  const dragRef = useRef(null);
  const [drag, setDrag] = useState(null);
  const [announcement, setAnnouncement] = useState('');
  const [deleteId, setDeleteId] = useState(null);
  const removeContent = (id) => {
    onChange((current) => current.filter((item) => item.id !== id));
    const preview = previews[id];
    if (preview) {
      URL.revokeObjectURL(preview);
      previewUrls.current = previewUrls.current.filter((url) => url !== preview);
      setPreviews((current) => { const next = { ...current }; delete next[id]; return next; });
    }
    setAnnouncement('Parte excluída.');
  };
  const startDrag = (event, id) => {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { id, y: event.clientY, active: false, beforeId: null };
  };
  const moveDrag = (event) => {
    const current = dragRef.current;
    if (!current || (!current.active && Math.abs(event.clientY - current.y) < 6)) return;
    const blocks = [...blocksRef.current.querySelectorAll('[data-content-id]')]
      .filter((block) => block.dataset.contentId !== current.id);
    const target = blocks.find((block) => {
      const rect = block.getBoundingClientRect();
      return event.clientY < rect.top + rect.height / 2;
    });
    current.active = true;
    current.beforeId = target?.dataset.contentId || null;
    setDrag({ id: current.id, beforeId: current.beforeId });
    if (event.clientY < 80) window.scrollBy(0, -18);
    else if (event.clientY > window.innerHeight - 80) window.scrollBy(0, 18);
  };
  const endDrag = (event) => {
    const current = dragRef.current;
    if (current?.active && event.type === 'pointerup') {
      onChange((items) => {
        const item = items.find((entry) => entry.id === current.id);
        if (!item) return items;
        const next = items.filter((entry) => entry.id !== current.id);
        const target = next.findIndex((entry) => entry.id === current.beforeId);
        next.splice(target < 0 ? next.length : target, 0, item);
        return next;
      });
      setAnnouncement('Ordem das partes atualizada.');
    }
    dragRef.current = null;
    setDrag(null);
  };
  const moveWithKeyboard = (event, id) => {
    if (!['ArrowUp', 'ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    const direction = event.key === 'ArrowUp' ? -1 : 1;
    onChange((items) => {
      const index = items.findIndex((item) => item.id === id);
      const target = index + direction;
      if (index < 0 || target < 0 || target >= items.length) return items;
      const next = [...items];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
    setAnnouncement('Use as setas para ajustar a posição da parte.');
  };
  useEffect(() => () => previewUrls.current.forEach((url) => URL.revokeObjectURL(url)), []);
  const addImage = async (event) => {
    const input = event.target;
    const file = input.files[0]; if (!file || uploading) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) {
      setUploadError('Selecione uma imagem PNG, JPEG ou WebP de até 5 MB.');
      input.value = '';
      return;
    }
    if (contents.length >= CONTENT_LIMITS.blocks) { setUploadError('Limite de 100 blocos por seção. Remova um bloco antes de adicionar outro.'); input.value = ''; return; }
    const preview = URL.createObjectURL(file);
    onUploadStart();
    previewUrls.current.push(preview);
    setPendingPreview(preview);
    setUploadError('');
    setUploading(true);
    try {
      const image = await submissionApi.upload(file);
      if (!image?.url) throw new Error('Resposta de upload inválida');
      const id = crypto.randomUUID();
      setPreviews((current) => ({ ...current, [id]: preview }));
      onChange((current) => [...current, { ...image, id, tipo: 'imagem' }]);
    } catch (error) {
      setUploadError(getErrorMessage(error));
      URL.revokeObjectURL(preview);
      previewUrls.current = previewUrls.current.filter((url) => url !== preview);
    } finally { setPendingPreview(''); setUploading(false); onUploadEnd(); input.value = ''; }
  };
  return (
    <fieldset className="content-editor" aria-describedby={`${descriptionId}${error ? ` ${errorId}` : ''}`} aria-invalid={Boolean(error)}>
      {deleteId && <ConfirmationDialog title="Excluir este bloco?" description="O texto ou a imagem será removido do formulário. Deseja continuar?" confirmLabel="Excluir bloco" onCancel={() => setDeleteId(null)} onConfirm={() => { removeContent(deleteId); setDeleteId(null); }} />}
      <legend>{title} <span className="required-mark" aria-label="obrigatório">*</span></legend>
      <p id={descriptionId} className="content-editor-description">{description}</p><p className="content-limits">Até 100 blocos por seção e 60.000 caracteres por texto. Imagens PNG, JPEG ou WebP de até 5 MB; clique na prévia para ampliar.</p>{error && <p id={errorId} className="field-error" role="alert">{error}</p>}
      {contents.length > 0 && <p className="content-order-help">Segure a alça e arraste para mudar a ordem. Pelo teclado, use as setas para cima e para baixo na alça.</p>}
      <span className="content-announcement" role="status">{announcement}</span>
      <div className="submission-content-blocks" ref={blocksRef}>
        {contents.map((content, index) => <div key={content.id} data-content-id={content.id} className={`submission-content-block${drag?.id === content.id ? ' is-dragging' : ''}${drag?.beforeId === content.id ? ' drop-before' : ''}`}>
          <div className="content-block-toolbar">
            <button type="button" className="content-drag-handle" aria-label={`Mover ${content.tipo === 'texto' ? 'texto' : 'imagem'} ${index + 1} de ${title}`} onPointerDown={(event) => startDrag(event, content.id)} onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={endDrag} onKeyDown={(event) => moveWithKeyboard(event, content.id)}>
              <FontAwesomeIcon icon={faGripVertical} />
            </button>
            <button type="button" className="content-delete-button" title="Excluir bloco" aria-label={`Excluir ${content.tipo === 'texto' ? 'texto' : 'imagem'} ${index + 1} de ${title}`} onClick={() => setDeleteId(content.id)}><FontAwesomeIcon icon={faTrashCan} /></button>
          </div>
          {content.tipo === 'texto'
            ? <textarea aria-label={`${title} - texto ${index + 1}`} rows="4" maxLength={CONTENT_LIMITS.text} value={content.texto} onChange={(e) => { const texto = e.target.value; onChange((current) => current.map((item) => item.id === content.id ? { ...item, texto } : item)); }} />
            : <div className="image-preview">
              <ImagePreview src={previews[content.id] || new URL(content.url, new URL(api.defaults.baseURL || '/', window.location.origin)).href} alt={content.descricao || 'Imagem adicionada'} />
              <label>Descrição da imagem<input maxLength={CONTENT_LIMITS.description} placeholder="Descreva o que aparece na imagem" value={content.descricao || ''} onChange={(e) => { const descricao = e.target.value; onChange((current) => current.map((item) => item.id === content.id ? { ...item, descricao } : item)); }} /></label>
            </div>}
        </div>)}
        {drag && drag.beforeId === null && <div className="content-drop-end" aria-hidden="true" />}
        {pendingPreview && <div className="image-preview"><img src={pendingPreview} alt="Prévia da imagem selecionada" /><p role="status">Enviando imagem...</p></div>}
      </div>
      {uploadError && <p className="form-error" role="alert">{uploadError}</p>}
      <div className="submission-content-actions">
        <button type="button" disabled={contents.length >= CONTENT_LIMITS.blocks} onClick={() => onChange((current) => [...current, emptyContent()])}>+ Adicionar texto</button>
        <label className="upload-button">{uploading ? 'Enviando...' : '+ Adicionar imagem'}<input type="file" accept="image/png,image/jpeg,image/webp" disabled={uploading || contents.length >= CONTENT_LIMITS.blocks} onChange={addImage} /></label>
      </div>
    </fieldset>
  );
};

