export const parseStoredQuestions = value => {
  const items = JSON.parse(value);
  if (!Array.isArray(items) || !items.length || items.some(item => !item || !/^[1-9]\d*$/.test(String(item.id)) || !Array.isArray(item.conteudos_questoes)
    || item.conteudos_questoes.some(block => !block || !['texto', 'imagem'].includes(block.tipo_conteudo)))) {
    throw new Error('Lista salva inválida.');
  }
  return items;
};
