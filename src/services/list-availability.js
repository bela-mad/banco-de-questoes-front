const thematic = ['materias', 'assuntos', 'subassuntos'];
const fields = [...thematic, 'tipo_resposta', 'nivel_dificuldade', 'fonte'];
const values = (value) => (Array.isArray(value) ? value : value == null ? [] : [value]).map(String);

export function matchesListFilters(question, filters, ignored) {
  if (filters.semImagem && question.temImagem) return false;
  if (ignored !== 'theme') {
    const selected = thematic.filter(key => filters[key]?.length);
    if (selected.length && !selected.some(key => values(question[key]).some(value => filters[key].map(String).includes(value)))) return false;
  }
  return fields.filter(key => !thematic.includes(key) && key !== ignored).every(key =>
    !filters[key]?.length || values(question[key]).some(value => filters[key].map(String).includes(value)));
}

// Cada filtro considera os demais, permitindo combinar opções do mesmo grupo.
export function listAvailability(questions, filters) {
  const counts = Object.fromEntries(fields.map(key => [key, Object.create(null)]));
  let total = 0;
  for (const question of questions) {
    if (matchesListFilters(question, filters)) total++;
    for (const key of fields) {
      if (!matchesListFilters(question, filters, thematic.includes(key) ? 'theme' : key)) continue;
      for (const value of new Set(values(question[key]))) counts[key][value] = (counts[key][value] || 0) + 1;
    }
  }
  return { counts, total };
}
