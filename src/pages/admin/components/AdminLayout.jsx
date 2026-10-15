import { useEffect, useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBars, faTimes } from '@fortawesome/free-solid-svg-icons';
import { NavLink, Navigate, Outlet } from 'react-router-dom';
import { Logo } from '../../../components/logo/logo';
import { Footer } from '../../../components/footer/footer';
import { adminApi } from '../../../services/admin-api';
import { getErrorMessage } from '../../../services/api';
import './styles.css';
import { AdminLoading } from './AdminLoading';

export const AdminLayout = () => {
  const [access, setAccess] = useState('checking');
  const [error, setError] = useState('');
  const [isSaindo, setIsSaindo] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef(null);
  const menuButtonRef = useRef(null);

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1051px)');
    const closeMenu = () => setMenuOpen(false);
    desktop.addEventListener('change', closeMenu);
    return () => desktop.removeEventListener('change', closeMenu);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const closeOutside = (event) => {
      if (!headerRef.current?.contains(event.target)) setMenuOpen(false);
    };
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [menuOpen]);

  useEffect(() => {
    let ativo = true;
    const encerrarSessao = () => setAccess('denied');
    window.addEventListener('admin-session-expired', encerrarSessao);

    adminApi.session()
      .then(() => { if (ativo) setAccess('allowed'); })
      .catch((err) => {
        if (!ativo) return;
        if (err.response?.status === 401) {
          setAccess('denied');
        } else {
          setError(!err.response ? 'Não foi possível conectar ao servidor. Verifique sua conexão ou tente novamente em instantes.' : getErrorMessage(err));
          setAccess('error');
        }
      });

    return () => {
      ativo = false;
      window.removeEventListener('admin-session-expired', encerrarSessao);
    };
  }, [attempt]);

  const handleLogout = async () => {
    if (isSaindo) return;
    setIsSaindo(true);
    setError('');
    try {
      await adminApi.logout();
      setAccess('denied');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsSaindo(false);
    }
  };

  if (access === 'checking') return <div className="admin-page"><main className="admin-main"><AdminLoading /></main></div>;
  if (access === 'denied') return <Navigate to="/admin/login" replace />;
  if (access === 'error') return (
    <div className="admin-page admin-unavailable">
      <main className="admin-unavailable-card">
        <Logo />
        <div role="alert">
          <h1>Não foi possível abrir o painel</h1>
          <p>{error}</p>
        </div>
        <button type="button" onClick={() => { setError(''); setAccess('checking'); setAttempt(current => current + 1); }}>Tentar novamente</button>
        <NavLink to="/">Voltar para o início</NavLink>
      </main>
    </div>
  );

  return (
    <div className="admin-page">
      <header ref={headerRef} className="admin-header">
        <NavLink className="admin-brand" to="/admin" onClick={() => setMenuOpen(false)}>
          <Logo />
        </NavLink>
        <button ref={menuButtonRef} type="button" className="admin-menu-toggle" aria-label={menuOpen ? 'Fechar menu administrativo' : 'Abrir menu administrativo'} aria-expanded={menuOpen} aria-controls="admin-navigation" onClick={() => setMenuOpen(open => !open)}>
          <FontAwesomeIcon icon={menuOpen ? faTimes : faBars} />
        </button>
        <div id="admin-navigation" className={`admin-navigation${menuOpen ? ' is-open' : ''}`} onBlur={(event) => {
          if (!headerRef.current?.contains(event.relatedTarget)) setMenuOpen(false);
        }}>
          <nav aria-label="Navegação administrativa">
            <NavLink end to="/admin" onClick={() => setMenuOpen(false)}>Dashboard</NavLink>
            <NavLink to="/admin/submissoes" onClick={() => setMenuOpen(false)}>Submissões</NavLink>
            <NavLink to="/admin/questoes" onClick={() => setMenuOpen(false)}>Gerenciar banco</NavLink>
            <NavLink to="/admin/relatorios" onClick={() => setMenuOpen(false)}>Gerar relatório</NavLink>
          </nav>
          <button type="button" className="logout-button" disabled={isSaindo} onClick={handleLogout}>
            {isSaindo ? 'Saindo...' : 'Sair'}
          </button>
        </div>
      </header>
      <main className="admin-main">
        {error && <p className="form-error" role="alert">{error}</p>}
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};
