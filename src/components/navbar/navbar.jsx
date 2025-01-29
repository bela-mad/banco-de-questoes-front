import './styles.css';
import logo from '../../assets/logo.png';
import { ButtonHome } from '../button-home/button-home';
import { HashLink as Link } from 'react-router-hash-link';

export const Navbar = () => {
    return (
        <navbar>
            <div className='logo-container'>
                <img src={logo} alt='Logo do Banco de Questões' />
            </div>
            <div className='menu'>
                <p>Sobre</p>
                <p>Como funciona?</p>
                <p>Ajuda</p>
            </div>
            <ButtonHome />
        </navbar>
    )
}