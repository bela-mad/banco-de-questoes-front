import { NavbarSimples } from "../../components/navbar-simples/navbar-simples"
import imagem from "../../assets/jovens-no-computador.png"
import { Footer } from "../../components/footer/footer"
import { Link } from 'react-router-dom';
import { useEffect, useState } from "react";
import { saveAs } from 'file-saver';
import './styles.css'

const API_URL = import.meta.env.VITE_API_URL;

const scrollToTop = () => {
    window.scrollTo({
        top: 0,
        behavior: 'instant'
    })
}

export const Download = () => {

    const [errorPopUp, setErrorPopUp] = useState(false);

    const sanitizarNomeArquivo = (nome) => {
        if (!nome) return 'arquivo_download';
        return String(nome).replace(/[^a-zA-Z0-9.\-_]/g, '_');
    };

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

    function baixarArquivos() {
        const urls = JSON.parse(localStorage.getItem('downloadUrls') || '{}');

        Object.entries(urls).forEach(async ([formato, url]) => {
            try {
                const urlFinal = montarUrlApiSegura(url);
                if (!urlFinal) throw new Error('URL de download inválida');

                const response = await fetch(urlFinal.href);
                if (!response.ok) throw new Error('Erro ao buscar arquivo');

                const blob = await response.blob();

                const nomeExtraido = urlFinal.pathname.split('/').pop();
                const nomeSeguro = sanitizarNomeArquivo(nomeExtraido);

                saveAs(blob, nomeSeguro);
            } catch (err) {
                console.error(`Erro ao baixar arquivo ${formato}:`, err);
                setErrorPopUp(true);
            }
        });
    }

    useEffect(() => {
        scrollToTop();
    }, []);

    return (
        <div className="download">
            <NavbarSimples />

            {errorPopUp && (
                <div className="erroOverlay">
                    <div className="erroPopUp">
                        <p id="erroMensagem">Ocorreu um problema ao gerar o(s) arquivo(s)! Volte para o início e tente gerar a lista novamente...</p>
                        <button id="closeErrorButton" onClick={() => setErrorPopUp(false)}>Fechar</button>
                    </div>
                </div>
            )}

            <h1>Obrigado por utilizar nossa plataforma!</h1>
            <div className="conteudo-download">
                <div className="imagem-download">
                    <img src={imagem} />
                </div>
                <p> O download da sua lista está sendo feito e em breve você poderá estudar através
                    de um material personalizado. Caso o download não tenha sido feito, clique no
                    botão abaixo e repita a ação. Nos ajude a melhorar cada vez mais a ferramenta,
                    responda à nossa <a href="https://forms.gle/wntbGBzSwarp9Cw56" target="_blank">
                        pesquisa de satisfação</a>. Bons estudos! </p>
            </div>
            <div className="botoes-download">
                <button type="button" id="button1" onClick={baixarArquivos}>Faça o download novamente</button>
                <Link to={"/"}><button type="button" id="button2">Volte para o início</button></Link>
            </div>
            <Footer />
        </div>
    )
}