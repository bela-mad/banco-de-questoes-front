import './styles.css';
import logo from '../../assets/logo.png';
import { Link } from 'react-router-dom';

export const NavbarSimples = () => {
    return (
        <navbar-simples>
            <Link to={"/"}><img src = {logo} alt = 'Logo do Banco de Questões' /></Link>  
        </navbar-simples>
    )
}