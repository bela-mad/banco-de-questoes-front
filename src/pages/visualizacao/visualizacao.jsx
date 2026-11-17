import { parseStoredQuestions } from '../../services/list-storage';
import { ListRecovery } from '../../components/ListRecovery';
import { ImagePreview } from '../../components/ImagePreview';
import './styles.css';
import axios from "axios";
import { useEffect, useRef, useState } from 'react';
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
  const [storageError, setStorageError] = useState(false);
  const [formatosSelecionados, setFormatosSelecionados] = useState([]);
  const [comGabarito, setComGabarito] = useState(false);
  const [isGerando, setIsGerando] = useState(false);
  const [mensagemErro, setMensagemErro] = useState("");
  const [mostrarAvisoGeracao, setMostrarAvisoGeracao] = useState(false);
  const avisoGeracaoRef = useRef(null);

  useEffect(() => {
    if (!mostrarAvisoGeracao) return;
    const dialog = avisoGeracaoRef.current;
    dialog.showModal();
    return () => { if (dialog.open) dialog.close(); };
  }, [mostrarAvisoGeracao]);

  useEffect(() => {
    scrollToTop();

    try {
      const questoesSalvas = sessionStorage.getItem('questoesFiltradas');
      const formatosSalvos = sessionStorage.getItem('formatosSelecionados');
      const gabarito = sessionStorage.getItem('comGabarito');

      const parsedQuestoes = parseStoredQuestions(questoesSalvas);
      setQuestoes(parsedQuestoes);
      const formats = formatosSalvos && formatosSalvos !== 'undefined' ? JSON.parse(formatosSalvos) : [];
      if (!Array.isArray(formats) || !formats.length || formats.some(value => !['.pdf', '.docx', 'pdf', 'docx'].includes(value))) throw new Error('Formatos inválidos.');
      setFormatosSelecionados(formats);
      setComGabarito(gabarito === 'true' || gabarito === true);
    } catch (error) {
      console.error("Erro ao processar JSON:", error);
      setStorageError(true);
    }
  }, []);

  const montarUrlApiSegura = (caminhoOuUrl) => {
    if (!caminhoOuUrl) return null;

    try {
      const base = new URL(`${API_URL.replace(/\/$/, '')}/`, window.location.origin);
      const valor = String(caminhoOuUrl).trim();
      const url = /^https?:\/\//i.test(valor)
        ? new URL(valor)
        : new URL(valor.replace(/^\/+/, ''), base);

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

    if (!path.startsWith('/imagens/questoes/')) return "";
    if (path.includes('..')) return "";

    const lower = path.toLowerCase();
    if (lower.includes('%2e') || lower.includes('%2f') || lower.includes('%5c')) return "";

    const regexSeguro = /^\/imagens\/questoes\/[a-zA-Z0-9][a-zA-Z0-9._-]*\.(?:png|jpe?g|gif|webp)$/i;

    if (!regexSeguro.test(path)) return "";

    return `${API_URL.replace(/\/$/, '')}${path}`;
  };

  const renderConteudo = (conteudo) => {
    if (conteudo.tipo_conteudo === 'texto') {
      return <p>{conteudo.texto}</p>;
    } else if (conteudo.tipo_conteudo === 'imagem') {
      return (
        <>
          <ImagePreview
            src={obterSrcImagemSeguro(conteudo.caminho)}
            alt={conteudo.descricao || 'Imagem da questão'}
          />
          <br />
        </>
      );
    }
    return null;
  };

  async function baixarArquivos(urlsParam) {
    const urls = urlsParam || JSON.parse(sessionStorage.getItem('downloadUrls') || '{}');
    const nomeDaLista = sessionStorage.getItem('nomeLista') || "Lista de Exercicios";

    await Promise.all(Object.entries(urls).map(async ([formato, url]) => {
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
        throw err;
      }
    }));
  }

  const handleGerarLista = async (confirmado = false) => {
    if (isGerando) return;
    if (questoes.length >= 50 && confirmado !== true) {
      setMostrarAvisoGeracao(true);
      return;
    }
    setMensagemErro("");
    setIsGerando(true);

    try {
      let nomeDaLista = sessionStorage.getItem('nomeLista') || "Lista de Exercicios";

      if (!questoes.length || !formatosSelecionados.length) {
        setMensagemErro("Não há questões ou formatos suficientes para gerar a lista. Volte para montar a lista e tente novamente.");
        return;
      }

      const listaData = {
        nomeLista: nomeDaLista,
        questoes: questoes.map(questao => questao.id),
        comGabarito: comGabarito,
        formatos: formatosSelecionados.map(f => f.replace('.', ''))
      };

      sessionStorage.removeItem('ultimaListaGerada');
      sessionStorage.removeItem('downloadUrls');

      if (listaData.formatos.length === 1) {
        const formato = listaData.formatos[0];
        const response = await axios.post(
          `${API_URL}/gera-lista`,
          listaData,
          { responseType: 'blob' }
        );

        const nomeSeguro = sanitizarNomeArquivo(`${nomeDaLista}.${formato}`);

        saveAs(response.data, nomeSeguro);
        sessionStorage.removeItem('downloadUrls');

        sessionStorage.setItem('ultimaListaGerada', JSON.stringify(listaData));
        navigate('/download');
      } else {
        const response = await axios.post(`${API_URL}/gera-lista`, listaData);
        // console.log('Resposta múltiplos formatos:', response.data);
        if (response.data.downloadUrls) {
          sessionStorage.setItem('downloadUrls', JSON.stringify(response.data.downloadUrls));
          await baixarArquivos(response.data.downloadUrls);
          sessionStorage.setItem('ultimaListaGerada', JSON.stringify(listaData));
          navigate('/download');
        } else if (response.data && (response.data.pdf || response.data.docx)) {
          sessionStorage.setItem('downloadUrls', JSON.stringify(response.data));
          await baixarArquivos(response.data);
          sessionStorage.setItem('ultimaListaGerada', JSON.stringify(listaData));
          navigate('/download');
        } else {
          console.error('downloadUrls não encontrado na resposta:', response.data);
          setMensagemErro("Não foi possível receber os links de download. Tente gerar a lista novamente.");
        }
      }
    } catch (error) {
      console.error('Erro ao gerar lista:', error);
      let detalhe = error.response?.data;
      if (detalhe instanceof Blob) {
        try { detalhe = JSON.parse(await detalhe.text()); } catch { detalhe = null; }
      }
      setMensagemErro(detalhe?.error || detalhe?.mensagem || "Não foi possível gerar a lista. Verifique sua conexão e tente novamente.");
    } finally {
      setIsGerando(false);
    }
  };

  if (storageError) return <ListRecovery />;
  if (!questoes.length || !formatosSelecionados.length) return null;

  return (
    <div className="visualizacao">
      <NavbarSimples />
      <header className="visualizacao-header">
        <h1>Prévia da lista de questões</h1>
        <p>Confira o conteúdo e a ordem das questões antes de baixar sua lista. Quando estiver tudo certo, clique em “Gerar lista” para receber os arquivos nos formatos escolhidos.</p>
      </header>
      {mensagemErro && <p className="mensagem-erro" role="alert">{mensagemErro}</p>}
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
      {mostrarAvisoGeracao && (
        <dialog ref={avisoGeracaoRef} className="generation-notice-dialog" aria-labelledby="generation-notice-title" aria-describedby="generation-notice-description" aria-busy={isGerando} onCancel={event => { event.preventDefault(); if (!isGerando) setMostrarAvisoGeracao(false); }}>
          <h2 id="generation-notice-title">Uma lista maior precisa de mais tempo</h2>
          <p id="generation-notice-description">Você selecionou {questoes.length} questões, a geração da lista pode levar mais tempo. Mantenha esta página aberta enquanto preparamos o arquivo.</p>
          {mensagemErro && <p role="alert">{mensagemErro}</p>}
          <div className="generation-notice-actions">
            <button type="button" disabled={isGerando} onClick={() => setMostrarAvisoGeracao(false)}>Voltar</button>
            <button type="button" disabled={isGerando} className="generation-notice-confirm" onClick={() => handleGerarLista(true)}>{isGerando ? 'Gerando lista…' : 'Gerar lista'}</button>
          </div>
        </dialog>
      )}
      <button
        type='button'
        id='button-visu'
        onClick={() => handleGerarLista()}
        disabled={isGerando}
        aria-busy={isGerando}
      >
        {isGerando ? 'Gerando lista...' : 'Gerar lista'}
      </button>
      <Footer />
    </div>
  );
};
