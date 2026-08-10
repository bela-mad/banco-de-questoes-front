import './styles.css';
import logoUesc from '../../assets/logo-uesc.png';
import { HashLink as Link } from 'react-router-hash-link';

const scrollWithNavbarOffset = (elemento) => {
    const posicao = elemento.getBoundingClientRect().top + window.pageYOffset;
    window.scrollTo({ top: posicao - 115, behavior: 'smooth' });
};

export const Footer = () => {
    return (
        <footer>
            <div className='realizacao'>
                <p>Realização</p>
                <img src={logoUesc} alt='Logo da UESC' />
            </div>
            <div className='outros'>
                <div className='lista'>
                    <Link smooth to="/#sobre" scroll={scrollWithNavbarOffset}>Sobre</Link>
                    <Link smooth to="/#comoFunciona" scroll={scrollWithNavbarOffset}>Como funciona?</Link>
                    <Link smooth to="/#ajuda" scroll={scrollWithNavbarOffset}>Ajuda</Link>
                </div>
                <hr />
                <div className='info'>
                    <p>© 2024 Banco de Questões, UESC</p>
                    <p id='dev'>Desenvolvido por Isabela Madureira Argolo, orientada por Marta Magda Dornelles</p>
                </div>
            </div>
        </footer>
    );
};
