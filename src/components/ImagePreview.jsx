import { useEffect, useId, useRef, useState } from 'react';

const ImageDialog = ({ src, alt, onClose }) => {
  const ref = useRef(null);
  const titleId = useId();
  useEffect(() => { const dialog = ref.current; dialog.showModal(); return () => dialog.close(); }, []);
  return <dialog className="image-dialog" ref={ref} aria-labelledby={titleId} onCancel={event => { event.preventDefault(); onClose(); }}>
    <header><h2 id={titleId}>Visualizar imagem</h2><button type="button" onClick={onClose}>Fechar</button></header>
    <img src={src} alt={alt} />
  </dialog>;
};

export const ImagePreview = ({ src, alt = 'Imagem da questão', className = '', style }) => {
  const [open, setOpen] = useState(false);
  const [failedSource, setFailedSource] = useState(null);
  const [dimensions, setDimensions] = useState(null);
  const previewStyle = dimensions?.src === src ? {
    '--preview-natural-width': `${dimensions.width}px`,
    '--preview-aspect-ratio': dimensions.width / dimensions.height,
  } : undefined;
  if (failedSource === src) return <p className="image-load-error" role="status">Não foi possível carregar a imagem. Verifique a conexão ou reabra a página para renovar o acesso.</p>;
  return <>
    <button type="button" className="image-preview-trigger" style={previewStyle} aria-label={`Ampliar: ${alt}`} title="Clique para ampliar" onClick={() => setOpen(true)}>
      <img src={src} alt={alt} loading="lazy" decoding="async" className={className} style={style} onLoad={({ currentTarget }) => {
        if (currentTarget.naturalWidth && currentTarget.naturalHeight) {
          setDimensions({ src, width: currentTarget.naturalWidth, height: currentTarget.naturalHeight });
        }
      }} onError={() => setFailedSource(src)} />
    </button>
    {open && <ImageDialog src={src} alt={alt} onClose={() => setOpen(false)} />}
  </>;
};
