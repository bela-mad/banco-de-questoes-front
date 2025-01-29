import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Home } from '../pages/home/home'

export const AppRoutes = () => {
    return (
        <BrowserRouter>
            <Routes>
                <Route path='/' exact element={<Home />} />                
            </Routes>
        </BrowserRouter>
    )
}