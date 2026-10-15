export const CONTENT_LIMITS = { blocks: 100, text: 60000, description: 255, imageBytes: 5 * 1024 * 1024 };
export const hasCompleteContent = items => Array.isArray(items) && items.length > 0 && items.length <= CONTENT_LIMITS.blocks && items.every(item => (
  item.tipo === 'imagem' ? Boolean(item.url?.trim()) : Boolean(item.texto?.trim()) && item.texto.length <= CONTENT_LIMITS.text
));

export const contentErrors = form => {
  const errors = {};
  for (const [field, label] of [['enunciado', 'enunciado'], ['resposta', 'gabarito']]) {
    if (!hasCompleteContent(form[field])) errors[field] = `Adicione texto ou imagem ao ${label} e preencha ou remova os blocos vazios.`;
  }
  if (!form.fonte?.trim()) errors.fonte = 'Informe a fonte da questão.';
  return errors;
};

export const validateQuestionForm = (form, publicForm = false) => {
  const errors = contentErrors(form);
  for (const [key, newKey, label, optional] of [
    ['materiaId', 'novaMateria', 'a matéria', false], ['assuntoId', 'novoAssunto', 'o assunto', false], ['subassuntoId', 'novoSubassunto', 'o subassunto', true],
  ]) {
    const value = form[key];
    if (value === 'nova' && publicForm) {
      const name = form[newKey]?.trim() || '';
      if (name.length < 2 || name.length > 255) errors[key] = 'Informe um nome entre 2 e 255 caracteres.';
    } else if ((!value && !optional) || (value && !/^[1-9]\d*$/.test(String(value)))) errors[key] = `Selecione ${label}.`;
  }
  if (!['Discursiva', 'Objetiva', 'Múltipla Escolha', 'V ou F'].includes(form.tipo)) errors.tipo = 'Selecione o tipo da questão.';
  if (!['Fácil', 'Médio', 'Difícil'].includes(form.dificuldade)) errors.dificuldade = 'Selecione a dificuldade.';
  if (form.fonte?.length > 255) errors.fonte = 'A fonte deve ter até 255 caracteres.';
  if (publicForm) {
    if (!form.nome?.trim() || form.nome.length > 255) errors.nome = 'Informe seu nome, com até 255 caracteres.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email?.trim() || '') || form.email.length > 255) errors.email = 'Informe um e-mail válido para receber o retorno.';
  }
  return errors;
};
