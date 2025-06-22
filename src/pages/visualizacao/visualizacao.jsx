import { NavbarSimples } from "../../components/navbar-simples/navbar-simples";
import { CardQuestao } from "../../components/card-questao/card-questao";
import { Footer } from "../../components/footer/footer";
import { useEffect, useState } from 'react';
import axios from "axios";
import { useNavigate } from 'react-router-dom';
import './styles.css';

const API_URL = "http://localhost:3000";

export const Visualizacao = () => {
    const navigate = useNavigate();
    const [cardsInfo, setCardsInfo] = useState([]);
    const [nomeLista, setNomeLista] = useState("");
    const [formatosSelecionados, setFormatosSelecionados] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [downloadUrl, setDownloadUrl] = useState(null);

    useEffect(() => {
        // Recuperar questões do localStorage
        const questoesSalvas = localStorage.getItem('questoesFiltradas');
        const nomeSalvo = localStorage.getItem('nomeLista');
        const formatosSalvos = localStorage.getItem('formatosSelecionados');

        if (questoesSalvas) {
            setCardsInfo(JSON.parse(questoesSalvas));
            setNomeLista(nomeSalvo || "Lista de Exercícios");
            setFormatosSelecionados(formatosSalvos ? JSON.parse(formatosSalvos) : []);
            setLoading(false);
        } else {
            // Se não houver questões no localStorage, buscar todas as questões
            fetchQuestoes();
        }
    }, []);

    async function fetchQuestoes() {
        try {
            setLoading(true);
            const response = await axios.get(`${API_URL}/questoes`);
            setCardsInfo(response.data);
            setLoading(false);
        } catch (error) {
            console.error("Erro ao buscar questões:", error);
            setError("Falha ao carregar questões. Por favor, tente novamente.");
            setLoading(false);
        }
    }

    const handleExcluirQuestao = async (id) => {
        // Impede exclusão se houver apenas uma questão (lista deve ter ao menos uma questão)
        if (cardsInfo.length <= 1) {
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

    const handleGerarLista = async () => {
        try {
            setDownloadUrl(null); // Limpa o link anterior
            const listaData = {
                nome: nomeLista,
                questoes: cardsInfo.map(card => card.id),
                formatos: formatosSelecionados.map(f => f.replace('.', ''))
            };

            if (listaData.formatos.length === 1) {
                const formato = listaData.formatos[0];
                const response = await axios.post(
                    `${API_URL}/gera-lista`,
                    listaData,
                    { responseType: 'blob' }
                );
                const url = window.URL.createObjectURL(new Blob([response.data]));
                setDownloadUrl(url); // Salva a URL para exibir o link manualmente
                // Download automático
                const link = document.createElement('a');
                link.href = url;
                link.setAttribute('download', `lista_questoes.${formato}`);
                document.body.appendChild(link);
                link.click();
                link.remove();
            } else {
                const response = await axios.post(`${API_URL}/gera-lista`, listaData);
                if (response.data.downloadUrls) {
                    localStorage.setItem('downloadUrls', JSON.stringify(response.data.downloadUrls));
                    navigate('/download');
                } else {
                    console.warn('downloadUrls não encontrado na resposta:', response.data);
                }
            }
        } catch (error) {
            console.error('Erro ao gerar lista:', error);
            setError('Falha ao gerar lista. Por favor, tente novamente.');
        }
    };

    return (
        <div className="visualizacao">
            <NavbarSimples />
            <h1>Questões</h1>
            <p id="aviso">Atenção! Nessa etapa, você só poderá excluir as questões e não adicionar novas, então tenha certeza de que realmente não quer mais as questões.</p>
            <div className='questoes'>
                <ul>
                    {cardsInfo
                        .sort((a, b) => a.id - b.id)
                        .map((cardInfo, index) => (
                            <CardQuestao
                                key={cardInfo.id}
                                numero={index + 1}
                                id={cardInfo.id}
                                conteudos_questoes={cardInfo.conteudos_questoes}
                                respostas={cardInfo.respostas}
                                exibirGabarito={true}
                                onExcluir={() => handleExcluirQuestao(cardInfo.id)}
                            />
                        ))}
                </ul>
            </div>
            <button
                type='button'
                id='button-visu'
                onClick={handleGerarLista}
            >
                Gerar lista
            </button>
            <Footer />
        </div>
    );
};
