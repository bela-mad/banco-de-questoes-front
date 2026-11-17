import { NavbarSimples } from "../../components/navbar-simples/navbar-simples"
import imagem from "../../assets/jovens-no-computador.png"
import { Footer } from "../../components/footer/footer"
import { Link } from 'react-router-dom';
import { ListRecovery } from '../../components/ListRecovery';
import { parseStoredQuestions } from '../../services/list-storage';
import { useEffect, useState } from "react";
import { saveAs } from 'file-saver';
import axios from 'axios';
import './styles.css'

const API_URL = import.meta.env.VITE_API_URL;

const scrollToTop = () => {
  window.scrollTo({
    top: 0,
    behavior: 'instant'
  })
}

export const Download = () => {
  const [storageError, setStorageError] = useState(false);

  const [errorPopUp, setErrorPopUp] = useState(false);
  const [temDownloadsSalvos, setTemDownloadsSalvos] = useState(false);
  const [isBaixando, setIsBaixando] = useState(false);

  const sanitizarNomeArquivo = (nome) => {
    if (!nome) return 'arquivo_download';
    return String(nome).replace(/[^a-zA-Z0-9.\-_]/g, '_');
  };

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

  async function baixarArquivosPorUrl(urls) {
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

  async function baixarArquivos() {
    if (isBaixando) return;

    setErrorPopUp(false);
    setIsBaixando(true);

    try {
      const listaSalva = JSON.parse(sessionStorage.getItem('ultimaListaGerada') || 'null');

      if (listaSalva?.formatos?.length === 1) {
        const formato = listaSalva.formatos[0];
        const response = await axios.post(
          `${API_URL}/gera-lista`,
          listaSalva,
          { responseType: 'blob' }
        );
        const nomeSeguro = sanitizarNomeArquivo(`${listaSalva.nomeLista || 'Lista de Exercicios'}.${formato}`);
        saveAs(response.data, nomeSeguro);
        return;
      }

      if (listaSalva?.formatos?.length > 1) {
        const response = await axios.post(`${API_URL}/gera-lista`, listaSalva);
        const urlsGeradas = response.data?.downloadUrls || response.data;

        if (!urlsGeradas || Object.keys(urlsGeradas).length === 0) {
          throw new Error('Links de download não encontrados');
        }

        sessionStorage.setItem('downloadUrls', JSON.stringify(urlsGeradas));
        await baixarArquivosPorUrl(urlsGeradas);
        return;
      }

      const urls = JSON.parse(sessionStorage.getItem('downloadUrls') || '{}');
      if (Object.keys(urls).length === 0) throw new Error('Download não encontrado');
      await baixarArquivosPorUrl(urls);
    } catch (err) {
      console.error('Erro ao baixar os arquivos novamente:', err);
      setErrorPopUp(true);
    } finally {
      setIsBaixando(false);
    }
  }

  useEffect(() => {
    scrollToTop();
    try {
      const listaSalva = JSON.parse(sessionStorage.getItem('ultimaListaGerada') || 'null');
      const questoes = parseStoredQuestions(sessionStorage.getItem('questoesFiltradas'));
      if (!Array.isArray(listaSalva?.formatos) || !listaSalva.formatos.length
        || listaSalva.formatos.some(formato => !['pdf', 'docx'].includes(formato))
        || !Array.isArray(listaSalva.questoes) || listaSalva.questoes.length !== questoes.length
        || listaSalva.questoes.some((id, index) => String(id) !== String(questoes[index].id))) {
        throw new Error('Nenhuma geração concluída para esta lista.');
      }
      setTemDownloadsSalvos(true);
    } catch { setStorageError(true); }
  }, []);

  if (storageError) return <ListRecovery />;
  if (!temDownloadsSalvos) return null;

  return (
    <div className="download">
      <NavbarSimples />

      {errorPopUp && (
        <div className="erroOverlay" role="presentation">
          <div className="erroPopUp" role="alertdialog" aria-labelledby="erroMensagem" aria-modal="true">
            <p id="erroMensagem">Não foi possível baixar novamente este arquivo. Volte para montar a lista e gere o arquivo outra vez.</p>
            <button id="closeErrorButton" type="button" onClick={() => setErrorPopUp(false)}>Fechar</button>
          </div>
        </div>
      )}

      <h1>Obrigado por utilizar nossa plataforma!</h1>
      <div className="conteudo-download">
        <div className="imagem-download">
          <img src={imagem} alt="Estudantes usando computador e materiais de estudo" />
        </div>
        <p> O download da sua lista está sendo feito e em breve você poderá estudar através
          de um material personalizado. {temDownloadsSalvos
            ? 'Caso o download não tenha sido feito, clique no botão abaixo e repita a ação. '
            : 'Caso o download não tenha sido feito, volte para montar a lista e gere o arquivo novamente. '}
          Nos ajude a melhorar cada vez mais a ferramenta,
          responda à nossa <a href="https://forms.gle/wntbGBzSwarp9Cw56" target="_blank" rel="noreferrer">
            pesquisa de satisfação</a>. Bons estudos! </p>
      </div>
      <div className="botoes-download">
        <button type="button" id="button1" onClick={baixarArquivos} disabled={!temDownloadsSalvos || isBaixando}>
          {isBaixando ? 'Preparando download...' : 'Baixar novamente'}
        </button>
        <Link to={"/"} onClick={scrollToTop}><button type="button" id="button2">Volte para o início</button></Link>
      </div>
      <Footer />
    </div>
  )
}
