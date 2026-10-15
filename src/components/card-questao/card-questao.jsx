import { ConfirmationDialog } from '../../pages/admin/components/ConfirmationDialog';
import { ImagePreview } from '../../components/ImagePreview';
import './styles.css';
import { useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL;

export const CardQuestao = ({ id, conteudos_questoes, onExcluir }) => {
  const [exibirBalao, setExibirBalao] = useState(false);

  // Função que tenta excluir a questão
  const confirmarExclusao = () => {
    onExcluir();
    setExibirBalao(false);
  };

  // Função que renderiza o conteúdo das questões
  const obterSrcImagemSeguro = (caminho) => {
    if (!caminho || typeof caminho !== 'string') return "";

    let path = caminho.trim().replace(/\\/g, '/');

    path = path.split('?')[0].split('#')[0];

    if (path.startsWith('http://') || path.startsWith('https://')) {
      try {
        path = new URL(path).pathname;
      } catch {
        return "";
      }
    }

    if (!path.startsWith('/')) path = `/${path}`;
    path = path.replace(/\/{2,}/g, '/');

    if (!path.startsWith('/imagens/questoes/')) return "";
    if (path.includes('..')) return "";

    const lower = path.toLowerCase();
    if (lower.includes('%2e') || lower.includes('%2f') || lower.includes('%5c')) return "";

    const re = /^\/imagens\/questoes\/[a-zA-Z0-9][a-zA-Z0-9._-]*\.(?:png|jpe?g|gif|webp)$/i;
    if (!re.test(path)) return "";

    return `${API_URL.replace(/\/$/, '')}${path}`;
  };

  const renderConteudo = (conteudo) => {
    if (conteudo.tipo_conteudo === 'texto') {
      return (
        <>
          <p>{conteudo.texto}</p>
          <br />
        </>
      );
    } else if (conteudo.tipo_conteudo === 'imagem') {
      return (
        <>
          <ImagePreview
            src={obterSrcImagemSeguro(conteudo.caminho)}
            alt={conteudo.descricao || 'Imagem da questão'}
            style={{ display: 'flex', flexWrap: 'wrap', maxWidth: '100%', marginTop: '8px', justifyContent: 'center' }}
          />
          <br />
        </>
      );
    }
    return null;
  };

  const toggleBalao = () => setExibirBalao(true);


  return (
    <div className="card-questao" id={id ? `questao-${id}` : undefined}>
      <div className="linha1">
        <h4 id='questoes'>Enunciado</h4>
        <button type="button" onClick={toggleBalao} aria-label="Remover questão" title="Remover questão">
          {/* Google Material Symbols: Delete (Apache-2.0). */}
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -960 960 960" width="30" height="30" fill="currentColor" aria-hidden="true" focusable="false">
            <path d="M280-120q-33 0-56.5-23.5T200-200v-520h-40v-80h200v-40h240v40h200v80h-40v520q0 33-23.5 56.5T680-120H280Zm400-600H280v520h400v-520ZM360-280h80v-360h-80v360Zm160 0h80v-360h-80v360ZM280-720v520-520Z" />
          </svg>
        </button>
      </div>

      {[...(conteudos_questoes || [])]
        .sort((a, b) => a.ordem - b.ordem)
        .map((conteudo) => (
          <div key={conteudo.id}>
            {renderConteudo(conteudo)}
          </div>
        ))}

      {exibirBalao && <ConfirmationDialog title="Remover questão da lista?" description="Ela será retirada desta lista. Você pode restaurar a lista original antes de gerar o arquivo." confirmLabel="Remover questão" onCancel={() => setExibirBalao(false)} onConfirm={confirmarExclusao} />}

    </div>
  );
};
