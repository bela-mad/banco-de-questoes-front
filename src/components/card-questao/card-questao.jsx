import './styles.css';
import { useState, useRef } from 'react';
import lixeira from '../../assets/lixeira.png';

const API_URL = "http://localhost:3000";

export const CardQuestao = ({ id, conteudos_questoes, respostas, onExcluir, exibirGabarito = false }) => {
    const [exibirBalao, setExibirBalao] = useState(false);
    const [balaoPosicao, setBalaoPosicao] = useState({ top: 0, left: 0 });
    const [aviso, setAviso] = useState(false);
    const buttonRef = useRef(null);

    const toggleBalao = () => {
        if (buttonRef.current) {
            const rect = buttonRef.current.getBoundingClientRect();
            setBalaoPosicao({
                top: rect.top + window.scrollY + 5,
                left: rect.left + window.scrollX - 150,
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

    const renderConteudo = (conteudo) => {
        if (conteudo.tipo_conteudo === 'texto') {
            return <p key={conteudo.id}>{conteudo.texto}</p>;
        } else if (conteudo.tipo_conteudo === 'imagem') {
            return (
                <img
                    key={conteudo.id}
                    src={`${API_URL}/imagens/${conteudo.caminho}`}
                    alt={conteudo.descricao || 'Imagem da questão'}
                    style={{ maxWidth: '100%', marginTop: '8px' }}
                />
            );
        }
        return null;
    };

    return (
        <div className="card-questao">
            <div className="linha1">
                <h4>Enunciado</h4>
                <button type="button" ref={buttonRef} onClick={toggleBalao}>
                    <img src={lixeira} alt="Excluir questão" />
                </button>
            </div>

            {conteudos_questoes?.sort((a, b) => a.ordem - b.ordem).map(renderConteudo)}

            {respostas?.length > 0 && (
                <>
                    <h4>Respostas</h4>
                    {respostas.map((resposta, index) => (
                        <div
                            key={index}
                            className={`resposta ${exibirGabarito && resposta.respostas_questoes?.correta ? 'correta' : ''}`}
                        >
                            {resposta.conteudos_respostas?.map(renderConteudo)}
                        </div>
                    ))}
                </>
            )}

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
