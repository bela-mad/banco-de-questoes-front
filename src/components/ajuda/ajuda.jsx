import Faq from "react-faq-component";
import './styles.css';
import { useEffect, useState } from "react";

const data = {
  rows: [
    { // 1
      title: "O banco de questões é gratuito?",
      content: "Sim, você pode gerar as listas gratuitamente e com a quantidade de questões desejada.",
    },
    { // 2
      title: "Preciso me cadastrar para gerar as listas?",
      content: "Não, você pode utilizar o banco de questões sem que nenhuma informação pessoal fique salva.",
    },
    { // 3
      title: "Quais os assuntos disponíveis para as questões?",
      content: "Os assuntos disponíveis fazem parte de diversas disciplinas do curso de Ciência da Computação da Universidade Estadual de Santa Cruz.",
    },
    { // 4
      title: "Posso escolher as questões que quero na lista?",
      content: "Não, as questões são escolhidas aleatoriamente, mas é possível selecionar as que você quer excluir da lista final.",
    },
    { // 5
      title: "Posso resolver os exercícios diretamente no site?",
      content: "Não, você só poderá gerar as listas de acordo com os assuntos escolhidos e fazer o seu download."
    },
    { // 6
      title: "Existe um limite de questões por lista?",
      content: "Você pode selecionar até o total de questões disponíveis nos filtros escolhidos. Listas maiores, principalmente com imagens e gabarito, podem levar mais tempo para serem geradas."
    },
    { // 7
      title: "O site salva as listas que eu crio?",
      content: "Não. O site não armazena as listas criadas. Certifique-se de baixar sua lista ao final do processo."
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

export const Ajuda = () => {

  const [responsive, setResponsive] = useState(styles);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 768) {
        setResponsive({ ...styles });
      }
      else if (window.innerWidth <= 768 && window.innerWidth > 468) {
        setResponsive({
          ...styles,
          rowTitleTextSize: 'medium',
          rowContentTextSize: '16px',
          rowContentPaddingTop: '25px',
          rowContentPaddingBottom: '25px',
        });
      }
      else {
        setResponsive({
          ...styles,
          rowTitleTextSize: 'medium',
          rowContentTextSize: '15px',
          rowContentPaddingTop: '25px',
          rowContentPaddingBottom: '25px'
        });
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <div className="faq-container" id="ajuda">
      <h1>Ajuda</h1>
      <Faq
        data={data}
        styles={responsive}
      />
    </div>
  );
}
