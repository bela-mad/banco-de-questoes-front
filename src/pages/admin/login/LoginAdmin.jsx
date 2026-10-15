import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Logo } from '../../../components/logo/logo';
import { adminApi } from '../../../services/admin-api';
import { getErrorMessage } from '../../../services/api';
import '../components/styles.css';
import './styles.css';

export const LoginAdmin = () => {
  const [form, setForm] = useState({ email: '', senha: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const submit = async (event) => {
    event.preventDefault();
    if (loading) return;
    setError('');
    setLoading(true);
    try {
      await adminApi.login(form);
      navigate('/admin');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-page admin-login-page">
      <main className="login-main">
        <section className="login-card" aria-labelledby="login-title">
          <Link className="login-brand" to="/"><Logo /></Link>
          <header className="login-heading">
            <h2 id="login-title">Entrar no painel</h2>
            <span>Área administrativa</span>
          </header>
          <form onSubmit={submit} aria-busy={loading}>
            {error && <p className="form-error" role="alert">{error}</p>}
            <label>
              E-mail
              <input required type="email" autoComplete="username" placeholder="Seu e-mail" disabled={loading} value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
            </label>
            <label>
              Senha
              <input required type="password" autoComplete="current-password" placeholder="Sua senha" disabled={loading} value={form.senha} onChange={(event) => setForm({ ...form, senha: event.target.value })} />
            </label>
            <button disabled={loading} type="submit">{loading ? 'Entrando...' : 'Entrar'}</button>
          </form>
          <Link className="login-back" to="/">Voltar para o início</Link>
        </section>
      </main>
    </div>
  );
};
