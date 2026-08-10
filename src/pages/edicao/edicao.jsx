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
    const questoesOriginaisRef = useRef(null);

    useEffect(() => {
        scrollToTop();
        // Recuperar questões do localStorage
        const questoesSalvas = localStorage.getItem('questoesFiltradas');

        if (questoesSalvas) {
            setCardsInfo(JSON.parse(questoesSalvas));

            const backupSalvo = localStorage.getItem('questoesBackup');
            questoesOriginaisRef.current = backupSalvo || questoesSalvas;
        }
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
            localStorage.setItem('questoesFiltradas', JSON.stringify(novasQuestoes));
            return true;
        } catch (error) {
            console.error("Erro ao excluir questão:", error);
            return false;
        }
    };

    // Função que descarta as alterações feitas na lista
    const descartarAlteracoes = () => {
        const backup = questoesOriginaisRef.current || localStorage.getItem('questoesBackup');
        if (backup) {
            localStorage.setItem('questoesFiltradas', backup);
            setCardsInfo(JSON.parse(backup));
        }
    }

    return (
        <div className="edicao">
            <NavbarSimples />
            {exibirToast && (
                <div className="toast-aviso" role="alert" aria-live="assertive">
                    <span>A lista deve conter pelo menos uma questão!</span>
                    <button type="button" aria-label="Fechar aviso" onClick={() => setExibirToast(false)}>×</button>
                </div>
            )}
            <h1>Questões</h1>
            <p id="aviso">Atenção! Nessa etapa, você só poderá excluir as questões e não adicionar novas, então tenha certeza de que realmente não quer mais as questões.</p>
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
                    onClick={descartarAlteracoes}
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
