export const EmailNotice = ({ question, loading, onResend }) => {
  const notice = question.notificacao;
  const state = notice?.estado || 'nao_enviado';
  const labels = { enviado: 'E-mail enviado', falha: 'Falha no envio', enviando: 'Envio em andamento', pendente: 'Aguardando envio', nao_enviado: 'Ainda não enviado' };
  const descriptions = {
    enviado: 'O servidor de e-mail aceitou a mensagem. Isso não confirma que o autor já a recebeu ou leu.',
    falha: 'A decisão foi salva, mas não foi possível enviar o aviso ao autor. Você pode tentar novamente.',
    enviando: 'O aviso está sendo enviado. Se o envio ficar parado por mais de dois minutos, tente novamente.',
    pendente: 'O aviso está registrado e aguarda uma tentativa de envio.',
    nao_enviado: question.status === 'pendente' ? 'O autor será avisado por e-mail após a sua decisão.' : 'Esta decisão ainda não teve um aviso por e-mail registrado. Envie-o pelo botão abaixo.',
  };
  return (
    <section className="admin-email-notice" aria-live="polite" aria-busy={loading}>
      <div className="admin-email-notice-heading">
        <h3>Aviso por e-mail</h3>
        <span className={`admin-email-state admin-email-state-${state}`}>{labels[state] || 'Aguardando envio'}</span>
      </div>
      {question.email && <p className="admin-email-recipient">Destinatário: <strong>{question.email}</strong></p>}
      <p>{descriptions[state]}</p>
      {notice?.enviadoEm && <p className="admin-email-detail">Último envio: {new Date(notice.enviadoEm).toLocaleString('pt-BR')}</p>}
      {notice?.erro && <p className="admin-email-error">{notice.erro}</p>}
      {question.status !== 'pendente' && <div className="admin-email-notice-actions">
        <button type="button" disabled={loading} onClick={onResend}>
          {loading ? 'Aguarde...' : state === 'enviado' ? 'Reenviar e-mail' : state === 'nao_enviado' ? 'Enviar aviso por e-mail' : 'Tentar novamente'}
        </button>
        {question.status === 'ajustes_solicitados' && <p className="admin-email-detail">Cada envio gera um novo link de correção e invalida o anterior.</p>}
      </div>}
    </section>
  );
};
