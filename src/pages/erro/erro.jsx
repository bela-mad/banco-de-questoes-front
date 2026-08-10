import { NavbarSimples } from "../../components/navbar-simples/navbar-simples"
import imagem from "../../assets/mulher-preocupada.png"
import { Footer } from "../../components/footer/footer"
import { Link } from 'react-router-dom';
import { useEffect } from "react";
import './styles.css'

const scrollToTop = () => {
    window.scrollTo({
        top: 0,
        behavior: 'instant'
    })
}

export const Erro = () => {
    useEffect(() => {
        scrollToTop();
    }, []);

    return (
        <div className="erro">
            <NavbarSimples />
            <div className="conteudo-erro">
                <div className="imagem-erro">
                    <img src={imagem} alt="Pessoa preocupada diante de um erro no sistema" />
                </div>
                <div className="texto-erro">
                    <h1>Opa, houve um erro!</h1>
                    <p>Encontramos um erro na solicitação que você fez, volte ao início e tente gerar a lista novamente.</p>
                    <Link to={"/"}><button type="button">Voltar para o início</button></Link>
                </div>
            </div>
            <Footer />
        </div>
    )
}
