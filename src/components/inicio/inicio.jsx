import { Navbar } from "../../components/navbar"
import Estudantes from "../../assets/estudantes-anotando.png"
import './styles.css';

export const Inicio = () => {
    return (
        <div className="inicio">
            <Navbar />
            <div className="conteudo">
                <div className="texto">
                    <h1>Banco de Questões <br /> &emsp;&emsp; para Computação</h1>
                    <p>&emsp;&emsp;&emsp;Elabore listas de exercícios com vários temas para te auxiliar nos estudos. Filtre os exercícios por categoria e nível de dificuldade, escolha o formato do arquivo e pronto! </p>
                </div>
                <div className="imagem">
                    <img src={Estudantes} alt="Estudantes fazendo anotações e usando o computador" />
                </div>
            </div>
        </div>
    )
}