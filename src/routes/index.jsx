import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Home } from '../pages/home/home'
import { MonteSuaLista } from '../pages/montalista/montalista'
import { Visualizacao } from '../pages/visualizacao/visualizacao'
import { Download } from '../pages/download/download'
import { Erro } from '../pages/erro/erro'

export const AppRoutes = () => {
    return (
        <BrowserRouter>
            <Routes>
                <Route path='/' exact element={<Home />} />
                <Route path='/montesualista' exact element={<MonteSuaLista />} />
                <Route path='/visualizacao' exact element={<Visualizacao />} />
                <Route path='/download' exact element={<Download />} />
                <Route path='/erro' exact element={<Erro />} />
            </Routes>
        </BrowserRouter>
    )
}