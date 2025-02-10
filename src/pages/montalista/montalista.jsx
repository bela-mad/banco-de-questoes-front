import { NavbarSimples } from "../../components/navbar-simples/navbar-simples"
import { Footer } from "../../components/footer/footer"
import { useState } from "react";
import './styles.css'

export const MonteSuaLista = () => {

    const numQuestoes = 10;
    const [questoesComImagens, setQuestoesComImagens] = useState(false);
    const [materiasExpandidas, setMateriasExpandidas] = useState({});
    const [assuntosExpandidos, setAssuntosExpandidos] = useState({});
    const [materiasSelecionadas, setMateriasSelecionadas] = useState({});
    const [subassuntosSelecionados, setSubassuntosSelecionados] = useState({});
    const [selected, setSelected] = useState([]);

    const data = [
        {
            materia: "FMCC",
            assuntos: [
                {
                    nome: "Métodos de Prova",
                    subassuntos: ["Prova Direta", "Prova por Contrapositiva", "Prova por contradição/Absurdo", "Erro na Prova", "Prova por contra-exemplo"],
                },
                {
                    nome: "Indução Matemática",
                    subassuntos: ["Indução Fraca (PIM)", "Indução Forte (PIC)"],
                },
                {
                    nome: "Corretude de Algoritmos",
                    subassuntos: ["Iterativos", "Recursivos"],
                },
                {
                    nome: "Recorrência",
                    subassuntos: ["Conceitos", "Fórmula Fechada", "Recorrência", "Resolução de Recorrência"],
                },
                {
                    nome: "Grafos",
                    subassuntos: [],
                },
            ],
        },
        {
            materia: "Estrutura de Dados",
            assuntos: [
                {
                    nome: "Métodos de Prova",
                    subassuntos: ["Prova Direta", "Prova por Contrapositiva", "Prova por contradição/Absurdo", "Erro na Prova", "Prova por contra-exemplo"],
                },
                {
                    nome: "Indução Matemática",
                    subassuntos: ["Indução Fraca (PIM)", "Indução Forte (PIC)"],
                },
                {
                    nome: "Corretude de Algoritmos",
                    subassuntos: ["Iterativos", "Recursivos"],
                },
                {
                    nome: "Recorrência",
                    subassuntos: ["Conceitos", "Fórmula Fechada", "Recorrência", "Resolução de Recorrência"],
                },
                {
                    nome: "Grafos",
                    subassuntos: [],
                },
            ],
        }
    ];

    const toggleMateria = (materiaIndex) => {
        setMateriasExpandidas((prev) => ({
            ...prev,
            [materiaIndex]: !prev[materiaIndex],
        }));
    };

    const toggleAssunto = (materiaIndex, assuntoIndex) => {
        const key = `${materiaIndex}-${assuntoIndex}`;
        setAssuntosExpandidos((prev) => ({
            ...prev,
            [key]: !prev[key],
        }));
    };

    const isMateriaChecked = (materiaIndex, assuntos) => {
        return assuntos.every((assunto, assuntoIndex) =>
            isAssuntoChecked(materiaIndex, assuntoIndex, assunto.subassuntos)
        );
    };

    const toggleMateriaSelection = (materiaIndex, assuntos) => {
        const shouldSelect = !isMateriaChecked(materiaIndex, assuntos);

        const updatedStates = {};
        assuntos.forEach((assunto, assuntoIndex) => {
            const assuntoKey = `${materiaIndex}-${assuntoIndex}`;
            assunto.subassuntos.forEach((_, subIndex) => {
                const subassuntoKey = `${materiaIndex}-${assuntoIndex}-${subIndex}`;
                updatedStates[subassuntoKey] = shouldSelect;
            });
        });

        setSubassuntosSelecionados((prev) => ({
            ...prev,
            ...updatedStates,
        }));

        setMateriasSelecionadas((prev) => ({
            ...prev,
            [materiaIndex]: shouldSelect,
        }));
    };

    const isAssuntoChecked = (materiaIndex, assuntoIndex, subassuntos) => {
        const totalSubassuntos = subassuntos.length;
        const selectedCount = subassuntos.filter((_, subIndex) =>
            subassuntosSelecionados[`${materiaIndex}-${assuntoIndex}-${subIndex}`]
        ).length;

        return totalSubassuntos === selectedCount;
    };

    const toggleSubassunto = (materiaIndex, assuntoIndex, subassuntoIndex) => {
        const key = `${materiaIndex}-${assuntoIndex}-${subassuntoIndex}`;
        setSubassuntosSelecionados((prev) => ({
            ...prev,
            [key]: !prev[key],
        }));
    };

    const handleAssuntoCheckboxClick = (materiaIndex, assuntoIndex, subassuntos) => {
        const shouldSelect = !isAssuntoChecked(materiaIndex, assuntoIndex, subassuntos);
        const updates = {};

        // Marca ou desmarca todos os subassuntos
        subassuntos.forEach((_, subIndex) => {
            const key = `${materiaIndex}-${assuntoIndex}-${subIndex}`;
            updates[key] = shouldSelect;
        });

        setSubassuntosSelecionados((prev) => ({
            ...prev,
            ...updates,
        }));

        // Mantém o assunto expandido ao clicar no checkbox
        const assuntoKey = `${materiaIndex}-${assuntoIndex}`;
        setAssuntosExpandidos((prev) => ({
            ...prev,
            [assuntoKey]: true, // Garante que ele fique expandido
        }));
    };

    const handleButtonClick = (format) => {
        setSelected((prevSelected) =>
            prevSelected.includes(format)
                ? prevSelected.filter((item) => item !== format) // Remove se já estiver selecionado
                : [...prevSelected, format] // Adiciona ao estado
        );
    };

    const handleCheckboxChange = (e) => {
        setQuestoesComImagens(e.target.checked);
    };

    return (
        <div className="monte-lista">
            <NavbarSimples />
            <div className="conteudo-geral">
                <h1>Monte sua Lista</h1>
                <div className="num-questoes"> {numQuestoes} questões encontradas</div>
                <form>
                    <label>Nome da lista</label>
                    <input type="text"></input>
                    <div className="assuntos">
                        <label>Assuntos</label>
                        <div id="conteudo">
                            {data.map((materia, materiaIndex) => (
                                <div key={materiaIndex}>
                                    <div
                                        onClick={() => toggleMateria(materiaIndex)}
                                        className="materia-header"
                                    >
                                        <input
                                            type="checkbox"
                                            checked={isMateriaChecked(materiaIndex, materia.assuntos)}
                                            onChange={() =>
                                                toggleMateriaSelection(materiaIndex, materia.assuntos)
                                            }
                                        />
                                        {materia.materia}
                                    </div>
                                    {materiasExpandidas[materiaIndex] && (
                                        <div style={{ paddingLeft: "20px" }}>
                                            {materia.assuntos.map((assunto, assuntoIndex) => (
                                                <div key={assuntoIndex}>
                                                    <div
                                                        onClick={() =>
                                                            toggleAssunto(materiaIndex, assuntoIndex)
                                                        }
                                                        className="assunto-header"
                                                    >
                                                        <input
                                                            type="checkbox"
                                                            checked={isAssuntoChecked(
                                                                materiaIndex,
                                                                assuntoIndex,
                                                                assunto.subassuntos
                                                            )}
                                                            onChange={() =>
                                                                handleAssuntoCheckboxClick(
                                                                    materiaIndex,
                                                                    assuntoIndex,
                                                                    assunto.subassuntos
                                                                )
                                                            }
                                                        />

                                                        {assunto.nome}
                                                    </div>
                                                    {assuntosExpandidos[`${materiaIndex}-${assuntoIndex}`] && (
                                                        <div style={{ paddingLeft: "20px" }}>
                                                            {assunto.subassuntos.map(
                                                                (subassunto, subassuntoIndex) => (
                                                                    <div key={subassuntoIndex}>
                                                                        <input
                                                                            type="checkbox"
                                                                            checked={
                                                                                subassuntosSelecionados[
                                                                                `${materiaIndex}-${assuntoIndex}-${subassuntoIndex}`
                                                                                ] || false
                                                                            }
                                                                            onChange={() =>
                                                                                toggleSubassunto(
                                                                                    materiaIndex,
                                                                                    assuntoIndex,
                                                                                    subassuntoIndex
                                                                                )
                                                                            }
                                                                        />
                                                                        {subassunto}
                                                                    </div>
                                                                )
                                                            )}
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="nivel-dificuldade">
                        <label>Nível de Dificuldade</label>
                        <div id="conteudo">
                            <ul>
                                <li><input type="checkbox" />Fácil</li>
                                <li><input type="checkbox" />Médio</li>
                                <li><input type="checkbox" />Difícil</li>
                            </ul>
                        </div>
                    </div>
                    <div className="tipo-questao">
                        <label>Tipo de Questão</label>
                        <div id="conteudo">
                            <ul>
                                <li><input type="checkbox" />Discursiva</li>
                                <li><input type="checkbox" />Objetiva</li>
                                <li><input type="checkbox" />Múltipla Escolha</li>
                                <li><input type="checkbox" />V ou F (verdadeiro ou falso)</li>
                            </ul>
                        </div>
                    </div>
                    <div className="config-adicional">
                        <div className="config-num">
                            <label>Quantidade de questões</label>
                            <input type="number" min="1" max="20"></input>
                        </div>
                        <ul id="opcoes">
                            <li>
                                <input type="checkbox" /> Gerar lista com gabarito
                            </li>
                            <li>
                                <input
                                    type="checkbox"
                                    onChange={handleCheckboxChange}
                                    checked={questoesComImagens}
                                />{" "}
                                Questões com imagens
                                {questoesComImagens && (
                                    <p className="warning">
                                        (não há garantia de que apareçam questões com imagens, pois são
                                        escolhidas aleatoriamente)
                                    </p>
                                )}
                            </li>
                        </ul>
                    </div>
                    <div className="formato-lista">
                        <p>Escolha o formato em que a lista será gerada</p>
                        <button
                            type="button"
                            className={`button ${selected.includes('.pdf') ? 'selected' : ''}`}
                            onClick={() => handleButtonClick('.pdf')}
                        >
                            .pdf
                        </button>
                        <button
                            type="button"
                            className={`button ${selected.includes('.docx') ? 'selected' : ''}`}
                            onClick={() => handleButtonClick('.docx')}
                        >
                            .docx
                        </button>
                    </div>
                    <button type="submit">Conferir questões</button>
                </form>
            </div>
            <Footer />
        </div>
    )
}