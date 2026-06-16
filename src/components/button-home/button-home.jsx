import { Link } from 'react-router-dom';
import './styles.css';

export const ButtonHome = () => {
    return (
        <Link to={"/montesualista"}>
            <button type='button' className='button' >
                <div className='parte-azul'>
                    <p>Monte sua lista</p>
                </div>
                <div className='parte-escura'></div>
            </button>
        </Link>
    )
}