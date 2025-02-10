import './styles.css';
import onda from '../../assets/onda-roxa.png'

export const Sobre = ({ sobre }) => {
    return (
        <div className="sobre" id='sobre'>
            <h1>Sobre</h1>
            <p>&emsp;&emsp;&emsp;O Banco de Questões para Computação é um website que tem por objetivo gerar questões com respostas para alguns temas categorizados, envolvendo a área da computação como um todo. Ele permite que o usuário possa criar listas de exercícios ou testes com questões selecionadas de modo aleatório do banco de questões.</p>
            <p>&emsp;&emsp;&emsp;O banco de questões é o resultado de um projeto de ensino da Gerência Acadêmica (GERAC) da Pró-reitoria de Graduação (PROGRAD) da Universidade Estadual de Santa Cruz (UESC) e visa auxiliar o ensino e o aprendizado da matemática aplicada à computação.</p>
            <img src={onda} alt='Forma abstrata de onda roxa para dividir conteúdo do site' />
        </div>
    )
}