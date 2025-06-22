import Faq from "react-faq-component";
import './styles.css';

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
      content: "No momento, os assuntos das questões envolvem a disciplina Fundamentos Matemáticos para Ciência da Computação, como Métodos de Demonstração, Indução Matemática e muitos outros.",
    },
    { // 4
      title: "Posso escolher as questões que quero na lista?",
      content: "Não, as questões são escolhidas aleatoriamente, mas é possível selecionar as que você quer excluir da lista final.",
    },
    { // 5
      title: "Posso resolver os exercícios diretamente no site?",
      content: "Não, você somente poderá gerar as listas de acordo com os assuntos escolhidos e fazer o seu download."
    },
    { // 6
      title: "Existe um limite de questões por lista?",
      content: "Sim, o limite atual é de 20 questões por lista."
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

const getResponsiveStyles = () => {
  if (window.innerWidth <= 480) {
    return {
      ...styles,
      rowTitleTextSize: 'medium',
      rowContentTextSize: '15px',
      rowContentPaddingTop: '20px',
      rowContentPaddingBottom: '20px',
      rowContentPaddingLeft: '15px',
      rowContentPaddingRight: '15px',
    };
  }
  if (window.innerWidth <= 768) {
    return {
      ...styles,
      rowTitleTextSize: 'medium',
      rowContentTextSize: '16px',
      rowContentPaddingTop: '25px',
      rowContentPaddingBottom: '25px',
    };
  }
  return styles;
};

export const Ajuda = () => {

  return (
    <div className="faq-container" id="ajuda">
      <h1>Ajuda</h1>
      <Faq
        data={data}
        styles={getResponsiveStyles()}
      />
    </div>
  );
}