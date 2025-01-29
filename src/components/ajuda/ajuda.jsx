import React, { useEffect, useState } from "react";
import Faq from "react-faq-component";
import './styles.css';

const data = {
  rows: [
    {
      title: "O banco de questões é gratuito?",
      content: "Sim, você pode gerar as listas gratuitamente e com a quantidade de questões desejada.",
    },
    {
      title: "Preciso me cadastrar para gerar as listas?",
      content: "Não, você pode utilizar o banco de questões sem que nenhuma informação pessoal fique salva.",
    },
    {
      title: "Quais os temas disponíveis para as questões?",
      content: "Os temas abordam os assuntos de Fundamentos Matemáticos para Ciência da Computação, como Métodos de Demonstração, Indução Matemática e muitos outros.",
    },
    {
      title: "Posso resolver apenas questões que ainda não resolvi?",
      content: "Não, pois elas são geradas aleatoriamente e nenhuma informação pessoal fica salva, mas é possível selecionar as que você quer que estejam na lista final.",
    },
    {
      title: "Posso resolver os exercícios diretamente no site?",
      content: "Não, você deve gerar as listas, selecionar as questões desejadas e baixá-las no formato escolhido, não sendo possível a sua resolução online."
    }
  ],
};

const styles = {
  rowTitleColor: 'black',
  rowTitleTextSize: 'large',
  rowContentColor: 'black',
  rowContentTextSize: '17px',
  rowContentPaddingTop: '30px',
  rowContentPaddingBottom: '30px',
  rowContentPaddingLeft: '20px',
  rowContentPaddingRight: '20px',
  arrowColor: "black",
  transitionDuration: "1s",
  timingFunc: "ease"
};

const config = {
  // animate: true,
  // arrowIcon: "V",
  // tabFocus: true
};

export const Ajuda = () => {

  return (
    <div className="faq-container">
      <h1>Ajuda</h1>
      <Faq
        data={data}
        styles={styles}
        config={config}
      />
    </div>
  );
}