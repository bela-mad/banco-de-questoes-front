import './styles.css';
import { Logo } from '../logo/logo';
import { Link } from 'react-router-dom';

export const NavbarSimples = () => {
  return (
    <nav className="navbar-simples">
      <Link to={"/"}><Logo /></Link>
    </nav>
  )
}