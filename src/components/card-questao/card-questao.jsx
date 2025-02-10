import React, { useState, useRef } from 'react';
import './styles.css';
import lixeira from '../../assets/lixeira.png';

export const CardQuestao = ({ id, enunciado, imagem, alternativas, onExcluir }) => {
    const [exibirBalao, setExibirBalao] = useState(false);
    const [balaoPosicao, setBalaoPosicao] = useState({ top: 0, left: 0 });
    const [aviso, setAviso] = useState(false); // Estado para controlar o aviso
    const buttonRef = useRef(null);

    const toggleBalao = () => {
        if (buttonRef.current) {
            const rect = buttonRef.current.getBoundingClientRect();
            setBalaoPosicao({
                top: rect.top + window.scrollY + 5, // Ajuste vertical
                left: rect.left + window.scrollX - 150, // Ajuste horizontal
            });
        }
        setExibirBalao(!exibirBalao);
    };

    const confirmarExclusao = () => {
        if (onExcluir()) {
            setExibirBalao(false);
        } else {
            setAviso(true);
            setExibirBalao(false);
        }
    };

    let labelAlternativa;
    let mapAlternativas;
    if (alternativas) {
        labelAlternativa = <h4>Alternativas</h4>;
        mapAlternativas = alternativas.map((alternativa, index) => (
            <p key={index}>{alternativa}</p>
        ));
    }

    return (
        <div className="card-questao">
            <div className='linha1'>
                <h3>Questão {id}</h3>
                <button type="button" ref={buttonRef} onClick={toggleBalao}>
                    <img src={lixeira} alt="Excluir questão" />
                </button>
            </div>
            <h4>Enunciado</h4>
            <p>{enunciado}</p>
            {imagem && <img src={imagem} alt="Imagem da questão" />}

            {labelAlternativa}
            {mapAlternativas}

            {exibirBalao && (
                <div
                    className="balao-confirmacao"
                    style={{ position: 'absolute', top: balaoPosicao.top, left: balaoPosicao.left }}
                >
                    <p>Tem certeza?</p>
                    <div className="botoes-confirmacao">
                        <button onClick={confirmarExclusao}>Sim</button>
                        <button onClick={() => setExibirBalao(false)}>Não</button>
                    </div>
                </div>
            )}

            {aviso && (
                <div className="aviso">
                    <p>A lista deve conter pelo menos uma questão!</p>
                    <button onClick={() => setAviso(false)}>OK</button>
                </div>
            )}
        </div>
    );
};
