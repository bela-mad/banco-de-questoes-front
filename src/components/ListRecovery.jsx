import { Link } from 'react-router-dom';
import { NavbarSimples } from './navbar-simples/navbar-simples';
import { Footer } from './footer/footer';
import './list-recovery.css';

export const ListRecovery = () => (
  <div className="list-recovery-page">
    <NavbarSimples />
    <main className="list-recovery-content">
      <section className="list-recovery" aria-labelledby="list-recovery-title">
        <h1 id="list-recovery-title">Lista indisponível</h1>
        <p>Não foi possível recuperar a lista salva neste navegador. Monte uma nova lista para continuar.</p>
        <Link to="/montesualista">Montar uma nova lista</Link>
      </section>
    </main>
    <Footer />
  </div>
);
