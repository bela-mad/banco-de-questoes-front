import './styles.css';
import logo from '../../assets/logoComNome.png';
import { Link } from 'react-router-dom';

export const NavbarSimples = () => {
    return (
        <nav>
            <Link to={"/"}><img src={logo} alt='Logo do Banco de Questões' /></Link>
        </nav>
    )
}