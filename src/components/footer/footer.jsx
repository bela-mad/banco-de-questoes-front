import './styles.css';
import logoUesc from '../../assets/logo-uesc.png';
import { HashLink as Link } from 'react-router-hash-link';

export const Footer = () => {
    return (
        <footer>
            <div className='realizacao'>
                <p>Realização</p>
                <img src={logoUesc} alt='Logo da UESC' />
            </div>
            <div className='outros'>
                <div className='lista'>
                    <Link smooth to="/#sobre">Sobre</Link>
                    <Link smooth to="/#comoFunciona">Como funciona?</Link>
                    <Link smooth to="/#ajuda">Ajuda</Link>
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