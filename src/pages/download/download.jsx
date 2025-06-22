import { NavbarSimples } from "../../components/navbar-simples/navbar-simples"
import imagem from "../../assets/jovens-no-computador.png"
import { Footer } from "../../components/footer/footer"
import { Link } from 'react-router-dom';
import './styles.css'

export const Download = () => {
    return (
        <div className="download">
            <NavbarSimples />
            <h1>Obrigado por utilizar nossa plataforma!</h1>
            <div className="conteudo-download">
                <div className="imagem-download">
                    <img src={imagem} />
                </div>
                <div className="texto-download">
                    <p>&emsp;&emsp;&emsp;
                        O download da sua lista está sendo feito e em breve você poderá estudar através
                        de um material personalizado. Caso o download não tenha sido feito, clique no
                        botão abaixo e repita a ação. Nos ajude a melhorar cada vez mais a ferramenta,
                        responda à nossa <a href="https://forms.gle/wntbGBzSwarp9Cw56" target="_blank">
                            pesquisa de satisfação</a>. Bons estudos!</p>
                </div>
            </div>
            <div className="botoes">
                <button type="button" id="button1">Faça o download novamente</button>
                <Link to={"/"}><button type="button" id="button2">Volte para o início</button></Link>
            </div>
            <Footer />
        </div>
    )
}