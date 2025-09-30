import './styles.css';
import axios from "axios";
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Footer } from "../../components/footer/footer";
import { NavbarSimples } from "../../components/navbar-simples/navbar-simples";

const API_URL = import.meta.env.VITE_API_URL

const scrollToTop = () => {
    window.scrollTo({
        top: 0,
        behavior: 'instant'
    })
}

export const Visualizacao = () => {
    const navigate = useNavigate();
    const [questoes, setQuestoes] = useState([]);
    const [nomeLista, setNomeLista] = useState("");
    const [formatosSelecionados, setFormatosSelecionados] = useState([]);
    const [downloadUrl, setDownloadUrl] = useState(null);
    const [comGabarito, setComGabarito] = useState(false);

    useEffect(() => {
        scrollToTop();
        // Recuperar questões do localStorage
        const questoesSalvas = localStorage.getItem('questoesFiltradas');
        const formatosSalvos = localStorage.getItem('formatosSelecionados');
        const gabarito = localStorage.getItem('comGabarito');
        const respostas = localStorage.getItem('respostas');

        console.log(questoesSalvas);
        console.log(formatosSalvos);
        console.log(respostas);
        console.log(gabarito);

        if (questoesSalvas) {
            setQuestoes(JSON.parse(questoesSalvas));
            setFormatosSelecionados(formatosSalvos ? JSON.parse(formatosSalvos) : []);
            setComGabarito(gabarito);
        }
    }, []);

    const renderConteudo = (conteudo) => {
        if (conteudo.tipo_conteudo === 'texto') {
            return (
                <>
                    <p>{conteudo.texto}</p>
                </>
            );
        } else if (conteudo.tipo_conteudo === 'imagem') {
            return (
                <>
                    <img
                        src={`${API_URL}/${conteudo.caminho}`}
                        alt={conteudo.descricao || 'Imagem da questão'}
                        style={{ maxWidth: '100%', marginTop: '8px' }}
                    />
                    <br />
                </>
            );
        }
        return null;
    };

    function baixarArquivos() {
        const urls = JSON.parse(localStorage.getItem('downloadUrls') || '{}');

        Object.entries(urls).forEach(async ([formato, url]) => {
            try {
                const response = await fetch(API_URL + url);
                if (!response.ok) throw new Error('Erro ao buscar arquivo');

                const blob = await response.blob();
                const downloadUrl = URL.createObjectURL(blob);
                const link = document.createElement("a");
                link.style.display = 'none';
                link.href = downloadUrl;
                link.download = `${url.split('/').pop()}`;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                URL.revokeObjectURL(downloadUrl);
            } catch (err) {
                console.error(`Erro ao baixar arquivo ${formato}:`, err);
            }
        });
    }

    const handleGerarLista = async () => {
        try {
            setDownloadUrl(null);
            let nomeDaLista = nomeLista || localStorage.getItem('nomeLista') || "Lista de Exercicios";

            const listaData = {
                nomeLista: nomeDaLista,
                questoes: questoes,
                comGabarito: comGabarito,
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
                const link = document.createElement('a');
                link.href = url;
                link.setAttribute('download', `${nomeDaLista}.${formato}`);
                document.body.appendChild(link);
                link.click();
                link.remove();
                window.URL.revokeObjectURL(url);
                navigate('/download');
            } else {
                const response = await axios.post(`${API_URL}/gera-lista`, listaData);
                if (response.data.downloadUrls) {
                    localStorage.setItem('downloadUrls', JSON.stringify(response.data.downloadUrls));
                    baixarArquivos();
                    navigate('/download');
                } else {
                    if (response.data && (response.data.pdf || response.data.docx)) {
                        localStorage.setItem('downloadUrls', JSON.stringify(response.data));
                        baixarArquivos();
                        navigate('/download');
                    } else {
                        console.error('downloadUrls não encontrado na resposta:', response.data);
                        navigate('/download');
                    }
                }
            }
        } catch (error) {
            console.error('Erro ao gerar lista:', error);
        }
    };

    return (
        <div className="visualizacao">
            <NavbarSimples />
            <h1>Lista de Questões</h1>
            <div className='questoes'>
                <ul>
                    {questoes
                        .sort((a, b) => a.id - b.id)
                        .map((questao, idx) => (
                            <li key={questao.id ?? idx}>
                                <span className="numero-questao">{idx + 1}.</span>
                                <div className="conteudos-questao">
                                    {questao.conteudos_questoes
                                        ?.sort((a, b) => a.ordem - b.ordem)
                                        .map((conteudo, cidx) => (
                                            <div key={conteudo.id ?? cidx}>
                                                {renderConteudo(conteudo)}
                                            </div>
                                        ))}
                                </div>
                            </li>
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
