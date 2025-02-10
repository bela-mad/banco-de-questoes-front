import React, { useState } from 'react';
import './styles.css';
import { NavbarSimples } from "../../components/navbar-simples/navbar-simples";
import { Footer } from "../../components/footer/footer";
import { CardQuestao } from "../../components/card-questao/card-questao";

export const Visualizacao = () => {
    const [cardsInfo, setCardsInfo] = useState([
        {
            id: 1,
            enunciado: "(Questão 37 do Enade) Dado um grafo G e um vértice de origem, qual é o algoritmo de busca que descobre todos os vértices a uma distância K do vértice de origem, antes de descobrir qualquer vértice a uma distância K+1?",
            alternativas: ["a. Pré-ordem.", "b. Largura.", "c. Pós-ordem.", "d. Profundidade.", "e. Simétrica."],
        },
        {
            id: 2,
            enunciado: "Seja uma região formada por vegetarianos e canibais. Inicialmente, dois vegetarianos e dois canibais estão na margem esquerda (ME) de um rio. Existe um barco (B) que pode transportar no máximo duas pessoas e sempre atravessa o rio com pelo menos uma pessoa. O objetivo é achar uma forma de transportar os dois vegetarianos e os dois canibais para a margem direita (MD) do rio. Em nenhum momento, o número de canibais numa margem do rio pode ser maior que o número de vegetarianos, caso contrário, . . . Problema: é possível atravessar, em segurança, os vegetarianos e canibais para a outra margem do rio? Modele o problema com grafos.",
        },
        {
            id: 3,
            enunciado: "Prove por contradição que para inteiros x e y, se x e y forem ímpares então x.y também é ímpar.",
        },
    ]);

    const handleExcluirQuestao = (id) => {
        if (cardsInfo.length <= 1) {
            return false; // Impede exclusão
        }
        setCardsInfo(cardsInfo.filter((card) => card.id !== id));
        return true;
    };

    return (
        <div className="visualizacao">
            <NavbarSimples />
            <h1>Questões</h1>
            <p id="aviso">Atenção! Nessa etapa, você só poderá excluir as questões e não adicionar novas, então tenha certeza de que realmente não quer mais as questões.</p>
            <div className='questoes'>
                <ul>
                    {cardsInfo.map((cardInfo) => (
                        <CardQuestao
                            key={cardInfo.id}
                            id={cardInfo.id}
                            enunciado={cardInfo.enunciado}
                            imagem={cardInfo.imagem}
                            alternativas={cardInfo.alternativas}
                            onExcluir={() => handleExcluirQuestao(cardInfo.id)}
                        />
                    ))}
                </ul>
            </div>
            <button type='submit' id='button-visu'>Gerar lista</button>
            <Footer />
        </div>
    );
};
