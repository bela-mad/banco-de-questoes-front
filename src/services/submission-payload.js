// Os IDs dos blocos públicos existem apenas para edição e ordenação na tela.
export const prepareSubmission = (form) => {
  const contents = (blocks) => blocks.map((block) => block.tipo === 'imagem'
    ? { tipo: 'imagem', url: block.url, descricao: block.descricao || '' }
    : { tipo: 'texto', texto: block.texto });
  return {
    ...form,
    materiaId: form.materiaId === 'nova' ? null : form.materiaId,
    assuntoId: form.assuntoId === 'nova' ? null : form.assuntoId,
    subassuntoId: form.subassuntoId === 'nova' ? null : form.subassuntoId,
    novaMateria: form.materiaId === 'nova' ? form.novaMateria?.trim() : undefined,
    novoAssunto: form.assuntoId === 'nova' ? form.novoAssunto?.trim() : undefined,
    novoSubassunto: form.subassuntoId === 'nova' ? form.novoSubassunto?.trim() : undefined,
    enunciado: contents(form.enunciado), resposta: contents(form.resposta)
  };
};
