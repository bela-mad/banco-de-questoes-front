export const questionGuidance = (tipo) => {
  const media = ' Você pode adicionar texto e imagens e organizar os blocos na ordem desejada.';
  const guides = {
    Discursiva: {
      enunciado: 'Informe a pergunta completa e as instruções para respondê-la.',
      resposta: 'Informe a resposta esperada, a resolução ou os critérios de correção.',
    },
    Objetiva: {
      enunciado: 'Inclua a pergunta e todas as alternativas no enunciado, identificadas por A), B), C) etc.',
      resposta: 'Informe a alternativa correta (ex.: B) e, se desejar, explique a resolução.',
    },
    'Múltipla Escolha': {
      enunciado: 'Inclua a pergunta e todas as alternativas, identificadas por A), B), C) etc. Informe no enunciado se é possível marcar mais de uma opção.',
      resposta: 'Informe a letra ou as letras das alternativas corretas (ex.: A e C) e, se desejar, uma justificativa.',
    },
    'V ou F': {
      enunciado: 'Inclua as instruções e cada afirmação precedida de (  ), deixando espaço para marcar verdadeiro ou falso.',
      resposta: 'Informe a sequência de respostas na mesma ordem das afirmações (ex.: V, F, V) e, se desejar, justifique.',
    },
  };
  const guide = guides[tipo] || {
    enunciado: 'Informe a questão completa, incluindo todas as alternativas ou afirmações, quando houver.',
    resposta: 'Informe somente o gabarito ou a resposta esperada. As opções que o estudante deve ler pertencem ao enunciado.',
  };
  return { enunciado: guide.enunciado + media, resposta: guide.resposta + ' Esse conteúdo será incluído no arquivo apenas quando o usuário solicitar o gabarito.' + media };
};

// Convert only the editing copy. Existing records are unchanged until saved.
export const simpleQuestionContent = (question) => {
  const alternativas = question.alternativas || [];
  if (!alternativas.length) return { enunciado: question.enunciado || [], resposta: question.resposta || [] };
  // Blocks moved between answers and statements cannot reuse their database IDs.
  const copy = (items) => items.map(item => { const copy = { ...item }; delete copy.id; return copy; });
  const enunciado = copy(question.enunciado || []);
  const resposta = [];
  alternativas.forEach((item, index) => {
    const label = `${String.fromCharCode(65 + index)})`;
    enunciado.push({ tipo: 'texto', texto: label }, ...copy(item.conteudo));
    if (item.correta) resposta.push({ tipo: 'texto', texto: `Alternativa ${label}` }, ...copy(item.conteudo));
  });
  resposta.push(...copy(question.resposta || []));
  return { enunciado, resposta };
};
