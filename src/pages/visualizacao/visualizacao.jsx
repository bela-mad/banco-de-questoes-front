import './styles.css';
import axios from "axios";
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Footer } from "../../components/footer/footer";
import { NavbarSimples } from "../../components/navbar-simples/navbar-simples";
import { saveAs } from 'file-saver';

const API_URL = import.meta.env.VITE_API_URL;

const scrollToTop = () => {
    window.scrollTo({
        top: 0,
        behavior: 'instant'
    })
}

const sanitizarNomeArquivo = (nome) => {
    if (!nome) return 'arquivo_download';
    return String(nome).replace(/[^a-zA-Z0-9.\-_]/g, '_');
};

export const Visualizacao = () => {
    const navigate = useNavigate();
    const [questoes, setQuestoes] = useState([]);
    const [formatosSelecionados, setFormatosSelecionados] = useState([]);
    const [comGabarito, setComGabarito] = useState(false);

    useEffect(() => {
        scrollToTop();

        const questoesSalvas = localStorage.getItem('questoesFiltradas');
        const formatosSalvos = localStorage.getItem('formatosSelecionados');
        const gabarito = localStorage.getItem('comGabarito');

        // Validação: se não houver dados ou se a string for "undefined", redireciona
        if (!questoesSalvas || questoesSalvas === "undefined") {
            navigate('/monte-sua-lista');
            return;
        }

        try {
            const parsedQuestoes = JSON.parse(questoesSalvas);
            setQuestoes(parsedQuestoes);
            setFormatosSelecionados(formatosSalvos && formatosSalvos !== "undefined" ? JSON.parse(formatosSalvos) : []);
            setComGabarito(gabarito === 'true' || gabarito === true);
        } catch (error) {
            console.error("Erro ao processar JSON:", error);
            navigate('/monte-sua-lista');
        }
    }, [navigate]);

    const montarUrlApiSegura = (caminhoOuUrl) => {
        if (!caminhoOuUrl) return null;

        try {
            const base = new URL(API_URL);
            const url = new URL(caminhoOuUrl, base);

            if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
            if (url.origin !== base.origin) return null;

            return url;
        } catch {
            return null;
        }
    };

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

        if (!path.startsWith('/uploads/')) return "";
        if (path.includes('..')) return "";

        const lower = path.toLowerCase();
        if (lower.includes('%2e') || lower.includes('%2f') || lower.includes('%5c')) return "";

        const segmentoValido = '(?:[a-zA-Z0-9._-]|%[0-9A-Fa-f]{2})+';
        const regexSeguro = new RegExp(`^/uploads/(?:${segmentoValido}/)*${segmentoValido}$`);

        if (!regexSeguro.test(path)) return "";

        return `${API_URL}${path}`;
    };

    const renderConteudo = (conteudo) => {
        if (conteudo.tipo_conteudo === 'texto') {
            return <p>{conteudo.texto}</p>;
        } else if (conteudo.tipo_conteudo === 'imagem') {
            return (
                <>
                    <img
                        src={obterSrcImagemSeguro(conteudo.caminho)}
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
        const nomeDaLista = localStorage.getItem('nomeLista') || "Lista de Exercicios";

        Object.entries(urls).forEach(async ([formato, url]) => {
            try {
                const urlFinal = montarUrlApiSegura(url);
                if (!urlFinal) throw new Error('URL de download inválida');

                const response = await fetch(urlFinal.href);
                if (!response.ok) throw new Error('Erro ao buscar arquivo');

                const blob = await response.blob();
                const extensao = formato.replace('.', '');
                const nomeSeguro = sanitizarNomeArquivo(`${nomeDaLista}.${extensao}`);

                saveAs(blob, nomeSeguro);

            } catch (err) {
                console.error(`Erro ao baixar arquivo ${formato}:`, err);
            }
        });
    }

    const handleGerarLista = async () => {
        try {
            let nomeDaLista = localStorage.getItem('nomeLista') || "Lista de Exercicios";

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

                const nomeSeguro = sanitizarNomeArquivo(`${nomeDaLista}.${formato}`);

                saveAs(response.data, nomeSeguro);

                navigate('/download');
            } else {
                const response = await axios.post(`${API_URL}/gera-lista`, listaData);
                // console.log('Resposta múltiplos formatos:', response.data);
                if (response.data.downloadUrls) {
                    localStorage.setItem('downloadUrls', JSON.stringify(response.data.downloadUrls));
                    baixarArquivos();
                    navigate('/download');
                } else if (response.data && (response.data.pdf || response.data.docx)) {
                    localStorage.setItem('downloadUrls', JSON.stringify(response.data));
                    baixarArquivos();
                    navigate('/download');
                } else {
                    console.error('downloadUrls não encontrado na resposta:', response.data);
                    navigate('/download');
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
                        .map((questao, idx) => (
                            <li key={questao.id ?? idx}>
                                <span className="numero-questao">{idx + 1}.</span>
                                <div className="conteudos-questao">
                                    {[...(questao.conteudos_questoes || [])]
                                        .sort((a, b) => a.ordem - b.ordem)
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
