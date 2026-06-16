import './styles.css';
import lixeira from '../../assets/lixeira.png';
import { useState, useRef, useEffect } from 'react';

const API_URL = import.meta.env.VITE_API_URL;

export const CardQuestao = ({ id, conteudos_questoes, onExcluir }) => {
    const [exibirBalao, setExibirBalao] = useState(false);
    const [balaoPosicao, setBalaoPosicao] = useState({ top: 0, left: 0 });
    const [aviso, setAviso] = useState(false);
    const buttonRef = useRef(null);

    // Função que exibe (ou não) o balão para excluir uma questão da lista
    // const toggleBalao = () => {
    //     // Verifica se o botão já foi renderizado (evita undefined)
    //     if (buttonRef.current) {
    //         // Retorna um objeto com a posição desse botão lixeira
    //         const rect = buttonRef.current.getBoundingClientRect();
    //         // Aplica a posição do balão de acordo com top e left de rect, com
    //         // o scroll da página (mantém a posição certa) e valores de ajuste
    //         setBalaoPosicao({
    //             top: rect.top + window.scrollY + 5,
    //             left: rect.left + window.scrollX - 150,
    //         });
    //     }
    //     // Troca a exibição do balão de acordo com o último estado dele
    //     setExibirBalao(!exibirBalao);
    // };

    // Função que tenta excluir a questão
    const confirmarExclusao = () => {
        // Se permitir, o balão é fechado
        if (onExcluir()) {
            setExibirBalao(false);
            // Se não for possível (só resta 1 questão), o balão 
            // também é fechado, mas é exibido um aviso
        } else {
            setAviso(true);
            setExibirBalao(false);
        }
    };

    // Função que renderiza o conteúdo das questões
    const obterSrcImagemSeguro = (caminho) => {
        if (!caminho || typeof caminho !== 'string') return "";

        let path = caminho.trim().replace(/\\/g, '/');

        path = path.split('?')[0].split('#')[0];

        if (path.startsWith('http://') || path.startsWith('https://')) {
            try {
                path = new URL(path).pathname;
            } catch {
                return "";
            }
        }

        if (!path.startsWith('/')) path = `/${path}`;
        path = path.replace(/\/{2,}/g, '/');

        if (!path.startsWith('/uploads/')) return "";
        if (path.includes('..')) return "";

        const lower = path.toLowerCase();
        if (lower.includes('%2e') || lower.includes('%2f') || lower.includes('%5c')) return "";

        const seg = '(?:[a-zA-Z0-9._-]|%[0-9A-Fa-f]{2})+';
        const re = new RegExp(`^/uploads/(?:${seg}/)*${seg}$`);
        if (!re.test(path)) return "";

        return `${API_URL}${path}`;
    };

    const renderConteudo = (conteudo) => {
        if (conteudo.tipo_conteudo === 'texto') {
            return (
                <>
                    <p>{conteudo.texto}</p>
                    <br />
                </>
            );
        } else if (conteudo.tipo_conteudo === 'imagem') {
            return (
                <>
                    <img
                        src={obterSrcImagemSeguro(conteudo.caminho)}
                        alt={conteudo.descricao || 'Imagem da questão'}
                        style={{ display: 'flex', flexWrap: 'wrap', maxWidth: '100%', marginTop: '8px', justifyContent: 'center' }}
                    />
                    <br />
                </>
            );
        }
        return null;
    };

    const toggleBalao = () => {
        if (buttonRef.current) {
            const rect = buttonRef.current.getBoundingClientRect();
            setBalaoPosicao({
                top: rect.top + window.scrollY + 5,
                left: rect.left + window.scrollX - 150,
            });
        }

        // Alterna a exibição do balão
        setExibirBalao(!exibirBalao);
    };

    useEffect(() => {
        if (exibirBalao) {
            const atualizarPosicao = () => {
                if (buttonRef.current) {
                    const rect = buttonRef.current.getBoundingClientRect();
                    setBalaoPosicao({
                        top: rect.top + window.scrollY + 5,
                        left: rect.left + window.scrollX - 150,
                    });
                }
            };

            // já calcula ao abrir
            atualizarPosicao();

            // adiciona listeners
            window.addEventListener("resize", atualizarPosicao);
            window.addEventListener("scroll", atualizarPosicao);

            // remove listeners ao fechar
            return () => {
                window.removeEventListener("resize", atualizarPosicao);
                window.removeEventListener("scroll", atualizarPosicao);
            };
        }
    }, [exibirBalao]);

    return (
        <div className="card-questao" id={id ? `questao-${id}` : undefined}>
            <div className="linha1">
                <h4 id='questoes'>Enunciado</h4>
                <button type="button" ref={buttonRef} onClick={toggleBalao}>
                    <img src={lixeira} alt="Excluir questão" />
                </button>
            </div>

            {[...(conteudos_questoes || [])]
                .sort((a, b) => a.ordem - b.ordem)
                .map((conteudo) => (
                    <div key={conteudo.id}>
                        {renderConteudo(conteudo)}
                    </div>
                ))}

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
