import { ListRecovery } from '../../components/ListRecovery';
import { parseStoredQuestions } from '../../services/list-storage';
import { ConfirmationDialog } from '../admin/components/ConfirmationDialog';
import { NavbarSimples } from "../../components/navbar-simples/navbar-simples";
import { CardQuestao } from "../../components/card-questao/card-questao";
import { Footer } from "../../components/footer/footer";
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './styles.css';

const scrollToTop = () => {
  window.scrollTo({
    top: 0,
    behavior: 'instant'
  })
}

export const Edicao = () => {
  const navigate = useNavigate();
  const [cardsInfo, setCardsInfo] = useState([]);
  const [exibirToast, setExibirToast] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const questoesOriginaisRef = useRef(null);

  useEffect(() => {
    scrollToTop();
    // Recuperar questões do sessionStorage
    try {
      const questoesSalvas = sessionStorage.getItem('questoesFiltradas');
      setCardsInfo(parseStoredQuestions(questoesSalvas));
      const backupSalvo = sessionStorage.getItem('questoesBackup');
      try { questoesOriginaisRef.current = JSON.stringify(parseStoredQuestions(backupSalvo)); }
      catch { questoesOriginaisRef.current = questoesSalvas; }
    } catch { setStorageError(true); }
  }, []);

  useEffect(() => {
    if (!exibirToast) return undefined;

    const timeoutId = window.setTimeout(() => setExibirToast(false), 4000);
    return () => window.clearTimeout(timeoutId);
  }, [exibirToast]);

  // Função que exclui uma questão da lista
  const handleExcluirQuestao = (id) => {
    // Impede exclusão se houver apenas uma questão (lista deve ter ao menos uma questão)
    if (cardsInfo.length <= 1) {
      setExibirToast(true);
      return false;
    }
    try {
      const novasQuestoes = cardsInfo.filter((card) => card.id !== id);
      setCardsInfo(novasQuestoes);
      sessionStorage.setItem('questoesFiltradas', JSON.stringify(novasQuestoes));
      sessionStorage.removeItem('ultimaListaGerada');
      sessionStorage.removeItem('downloadUrls');
      return true;
    } catch (error) {
      console.error("Erro ao excluir questão:", error);
      return false;
    }
  };

  // Função que descarta as alterações feitas na lista
  const descartarAlteracoes = () => {
    const backup = questoesOriginaisRef.current || sessionStorage.getItem('questoesBackup');
    if (backup) {
      try {
        const items = parseStoredQuestions(backup);
        sessionStorage.setItem('questoesFiltradas', JSON.stringify(items));
        sessionStorage.removeItem('ultimaListaGerada');
        sessionStorage.removeItem('downloadUrls');
        setCardsInfo(items);
      }
      catch { setStorageError(true); }
    }
  }

  if (storageError) return <ListRecovery />;
  if (!cardsInfo.length) return null;
  return (
    <div className="edicao">
      <NavbarSimples />
      {exibirToast && (
        <div className="toast-aviso" role="alert" aria-live="assertive">
          <span>A lista deve conter pelo menos uma questão!</span>
          <button type="button" aria-label="Fechar aviso" onClick={() => setExibirToast(false)}>×</button>
        </div>
      )}
      <header className="edicao-header">
        <h1>Edite sua lista de questões</h1>
        <p>Confira as questões selecionadas e remova as que não deseja incluir antes de gerar o arquivo. Se mudar de ideia, use “Descartar alterações” para restaurar a lista original.</p>
      </header>
      {resetOpen && <ConfirmationDialog title="Restaurar a lista original?" description="As questões removidas voltarão à lista." confirmLabel="Restaurar lista" onCancel={() => setResetOpen(false)} onConfirm={() => { descartarAlteracoes(); setResetOpen(false); }} />}
      <ul className="lista-questoes">
        {cardsInfo
          .map((cardInfo, idx) => (
            <li key={cardInfo.id ?? idx}>
              <CardQuestao
                id={cardInfo.id}
                conteudos_questoes={cardInfo.conteudos_questoes}
                onExcluir={() => handleExcluirQuestao(cardInfo.id)}
              />
            </li>
          ))}
      </ul>
      <div className="botoes-edicao">
        <button
          type='button'
          id='descartar'
          onClick={() => setResetOpen(true)}
        >
          Descartar Alterações
        </button>
        <button
          type='button'
          id='visualizar'
          onClick={() => navigate('/visualizacao')}
        >
          Visualizar lista
        </button>
      </div>
      <Footer />
    </div>
  );
};
