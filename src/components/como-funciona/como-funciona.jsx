import './styles.css';
import simbolo1 from '../../assets/triangulo-laranja.png';
import simbolo2 from '../../assets/circulo-azul.png';
import simbolo3 from '../../assets/traco-preto.png';
import simbolo4 from '../../assets/elipse-roxa.png';

export const ComoFunciona = ({ comoFunciona }) => {
    return (
        <div className="como-funciona" id='comoFunciona'>
            <img src={simbolo1} alt="símbolo 1" className="simbolo simbolo1" />
            <img src={simbolo2} alt="símbolo 2" className="simbolo simbolo2" />
            <img src={simbolo3} alt="símbolo 3" className="simbolo simbolo3" />
            <img src={simbolo4} alt="símbolo 4" className="simbolo simbolo4" />
            <h1>Como funciona?</h1>
            <p>&emsp;&emsp;&emsp;Para montar uma lista de exercícios, basta seguir os passos a seguir:</p>
            <div className='cards'>
                <div className='card1'>Escolha os temas de estudo dentre as opções e os níveis de dificuldade das questões;</div>
                <div className='card2'>Em seguida, escolha o número de questões na sua lista e o tipo de questão;</div>
                <div className='card3'>Por último, escolha se quer a lista com ou sem o gabarito e em qual formato de arquivo você deseja baixá-la.</div>
            </div>
        </div>
    )
}
