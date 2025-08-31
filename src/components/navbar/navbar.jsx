import './styles.css';
import { useEffect, useState } from 'react';
import logo from '../../assets/logoComNome.png';
import { ButtonHome } from '../button-home/button-home';
import { HashLink as Link } from 'react-router-hash-link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBars, faTimes } from '@fortawesome/free-solid-svg-icons';

export const Navbar = () => {
    const [isSticky, setIsSticky] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);

    // Função que verifica se o usuário está rolando a página (scroll)
    useEffect(() => {
        const handleScroll = () => {
            setIsSticky(window.scrollY > 10);
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Função para scroll suave com offset
    const scrollWithOffset = (el) => {
        const yCoordinate = el.getBoundingClientRect().top + window.pageYOffset;
        const yOffset = -115;
        window.scrollTo({ top: yCoordinate + yOffset, behavior: 'smooth' });
    };

    // Função para alternar o menu hambúrguer
    const toggleMenu = () => {
        setMenuOpen(!menuOpen);
    };

    // Função para fechar o menu após clicar em um link
    const closeMenu = () => {
        setMenuOpen(false);
    };

    return (
        <nav className={`navbar ${isSticky ? 'sticky' : ''}`}>
            <div className="logo-container">
                <Link smooth to="#inicio" scroll={scrollWithOffset}>
                    <img src={logo} alt="Logo do Banco de Questões" />
                </Link>
            </div>
            <div className="menu">
                <Link smooth to="#sobre" scroll={scrollWithOffset}>Sobre</Link>
                <Link smooth to="#comoFunciona" scroll={scrollWithOffset}>Como funciona?</Link>
                <Link smooth to="#ajuda" scroll={scrollWithOffset}>Ajuda</Link>
            </div>
            <div className="button-container">
                <ButtonHome />
            </div>

            {/* Menu hambúrguer para telas menores */}
            <div className="icon" onClick={toggleMenu}>
                <FontAwesomeIcon icon={menuOpen ? faTimes : faBars} />
            </div>
            {menuOpen && (
                <div className="menu-hamburguer">
                    <Link smooth to="#sobre" scroll={scrollWithOffset} onClick={closeMenu}>Sobre</Link>
                    <Link smooth to="#comoFunciona" scroll={scrollWithOffset} onClick={closeMenu}>Como funciona?</Link>
                    <Link smooth to="#ajuda" scroll={scrollWithOffset} onClick={closeMenu}>Ajuda</Link>
                    <ButtonHome />
                </div>
            )}
        </nav>
    );
};
