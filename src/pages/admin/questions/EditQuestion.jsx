import { useCallback } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { adminApi } from '../../../services/admin-api';
import { useRequest } from '../useRequest';
import { AsyncMessage } from '../components/AsyncMessage';
import { QuestionForm } from '../components/QuestionForm';

export const EditQuestion = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const request = useRequest(useCallback(() => adminApi.question(id), [id]));

  const handleSave = async (form) => {
    await adminApi.updateQuestion(id, form);

  };

  return (
    <>
      <h1>Editar questão</h1><p className="page-description">Atualize a classificação, o enunciado e o gabarito. As alterações serão aplicadas ao acervo ao salvar.</p>
      <AsyncMessage {...request} />
      {request.error && <button type="button" onClick={request.reload}>Tentar novamente</button>}
      {request.data ? (
        <QuestionForm key={id} question={request.data} onSave={handleSave} onSaved={() => navigate('/admin/questoes', { state: { message: 'Questão atualizada com sucesso.' } })} onCancel={() => navigate('/admin/questoes')} />
      ) : <Link to="/admin/questoes">Voltar para questões</Link>}
    </>
  );
};
