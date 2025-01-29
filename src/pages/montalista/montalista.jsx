import { NavbarSimples } from "../../components/navbar-simples/navbar-simples"
import imagem from "../../assets/mulher-preocupada.png"

export const MonteSuaLista = () => {
    return (
        <div>
            <NavbarSimples />
            <div className="imagem">
                <img src={ imagem } />
            </div>
            <div className="texto">
                <h1>Opa, houve um erro!</h1>
                <p>oooEncontramos um erro na solicitação que você fez, volte ao início e tente gerar a lista novamente.</p>
            </div>
        </div>
    )
}