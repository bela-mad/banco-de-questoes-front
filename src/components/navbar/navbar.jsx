import './styles.css';
import logo from '../../assets/logo.png';
import { ButtonHome } from '../button-home/button-home';
import { HashLink as Link } from 'react-router-hash-link';
import { useEffect, useState } from 'react';

export const Navbar = () => {
    const [isSticky, setIsSticky] = useState(false);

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

    return (
        <nav className={`navbar ${isSticky ? 'sticky' : ''}`}>
            <div className="logo-container">
                <img src={logo} alt="Logo do Banco de Questões" />
            </div>
            <div className="menu">
                <Link smooth to="#sobre" scroll={scrollWithOffset}>Sobre</Link>
                <Link smooth to="#comoFunciona" scroll={scrollWithOffset}>Como funciona?</Link>
                <Link smooth to="#ajuda" scroll={scrollWithOffset}>Ajuda</Link>
            </div>
            <ButtonHome />
        </nav>
    );
};
