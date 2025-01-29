import './styles.css';

export const ComoFunciona = () => {
    return (
        <div className="como-funciona">
            <h1>Como funciona?</h1>
            <p>&emsp;&emsp;&emsp;Para montar uma lista de exercícios, basta seguir os passos a seguir:</p>
            <div className='cards'>
                <div className='card1'>Escolha os temas de estudo dentre as opções e os níveis de dificuldade das questões.</div>
                <div className='card2'>Em seguida, escolha o número de questões na sua lista e o tipo de questão.</div>
                <div className='card3'>Por último, escolha se quer a lista com ou sem o gabarito e em qual formato de arquivo você deseja baixá-la</div>
            </div>
        </div>
    )
}