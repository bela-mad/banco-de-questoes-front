import { NavbarSimples } from "../../components/navbar-simples"
import {imagem} from "../erro/mulher-preocupada.png"

export const Erro = () => {
    return (
        <div>
            <NavbarSimples />
            <div className="imagem">
                <img src="{imagem}" />
            </div>
            <div className="texto">
                <h1>Opa, houve um erro!</h1>
                <p>oooEncontramos um erro na solicitação que você fez, volte ao início e tente gerar a lista novamente.</p>
            </div>
        </div>
    )
}