import './styles.css';
import Estudantes from "../../assets/estudantes-anotando.png"

export const Inicio = () => {
    return (
        <div id="inicio" className="inicio">
            <div className="conteudo">
                <div className="texto">
                    <h1>Banco de Questões<br />para Computação</h1>
                    <p>Elabore listas de exercícios com vários temas para te auxiliar nos estudos. Filtre os exercícios por categoria e nível de dificuldade, escolha o formato do arquivo e pronto! </p>
                </div>
                <div className="imagem">
                    <img src={Estudantes} alt="Estudantes fazendo anotações e usando o computador" />
                </div>
            </div>
        </div>
    )
}