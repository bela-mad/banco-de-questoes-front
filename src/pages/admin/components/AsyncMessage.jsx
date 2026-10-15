import { AdminLoading } from './AdminLoading';

export const AsyncMessage = ({ loading, error }) => {
  if (loading) return <AdminLoading />;
  if (error) return <p className="form-error" role="alert">{error}</p>;
  return null;
};
