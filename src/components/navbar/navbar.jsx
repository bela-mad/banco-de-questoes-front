import './styles.css';
import logo from '../../assets/logo.png';
import { ButtonHome } from '../button-home/button-home';
import { HashLink as Link } from 'react-router-hash-link';

export const Navbar = () => {

    const handleScroll = (id) => {
        const element = document.getElementById(id);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
        }
    };

    return (
        <nav className="navbar">
            <div className="logo-container">
                <img src={logo} alt="Logo do Banco de Questões" />
            </div>
            <div className="menu">
                <Link smooth to="#sobre">Sobre</Link>
                <Link smooth to="#comoFunciona">Como funciona?</Link>
                <Link smooth to="#ajuda">Ajuda</Link>
            </div>
            <ButtonHome />
        </nav>
    );
};
