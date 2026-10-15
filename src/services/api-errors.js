export const normalizeApiError = async error => {
  const data = error.response?.data;
  const contentType = data?.type || error.response?.headers?.['content-type'] || '';
  if (data instanceof Blob && (contentType.includes('json') || contentType.includes('text'))) {
    try { error.response.data = JSON.parse(await data.text()); } catch { /* Resposta sem JSON: conserva a mensagem padrão. */ }
  }
  return error;
};

export const getErrorMessage = error => error.response?.data?.mensagem || error.response?.data?.erro
  || (!error.response ? 'Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.' : 'Não foi possível concluir a operação. Tente novamente.');
