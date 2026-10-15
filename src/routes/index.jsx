import { createBrowserRouter, createRoutesFromElements, RouterProvider, Outlet, Route } from 'react-router-dom'
import { Home } from '../pages/home/home'
import { MonteSuaLista } from '../pages/montalista/montalista'
import { Edicao } from '../pages/edicao/edicao'
import { Visualizacao } from '../pages/visualizacao/visualizacao'
import { Download } from '../pages/download/download'
import { Erro } from '../pages/erro/erro'
import { AdminLayout } from '../pages/admin/components/AdminLayout'
import { LoginAdmin } from '../pages/admin/login/LoginAdmin'
import { DashboardAdmin } from '../pages/admin/dashboard/DashboardAdmin'
import { SubmissionsAdmin } from '../pages/admin/submissions/SubmissionsAdmin'
import { ReviewSubmission } from '../pages/admin/submissions/ReviewSubmission'
import { EditQuestion } from '../pages/admin/questions/EditQuestion'
import { ReportsAdmin } from '../pages/admin/reports/ReportsAdmin'
import { ManageQuestions } from '../pages/admin/questions/ManageQuestions'
import { NewQuestion } from '../pages/submission/NewQuestion'
import { ScrollToTop } from '../components/ScrollToTop'

const router = createBrowserRouter(createRoutesFromElements(
  <Route element={<><ScrollToTop /><Outlet /></>}>
    <Route path='/submeter-questao' element={<NewQuestion />} />
    <Route path='/corrigir-submissao' element={<NewQuestion correction />} />
    <Route path='/admin/login' element={<LoginAdmin />} />
    <Route path='/admin' element={<AdminLayout />}>
      <Route index element={<DashboardAdmin />} />
      <Route path='submissoes' element={<SubmissionsAdmin />} />
      <Route path='submissoes/:id' element={<ReviewSubmission />} />
      <Route path='relatorios' element={<ReportsAdmin />} />
      <Route path='questoes' element={<ManageQuestions />} />
      <Route path='questoes/:id/editar' element={<EditQuestion />} />
    </Route>
    <Route path='/' exact element={<Home />} />
    <Route path='/montesualista' exact element={<MonteSuaLista />} />
    <Route path='/edicao' exact element={<Edicao />} />
    <Route path='/visualizacao' exact element={<Visualizacao />} />
    <Route path='/download' exact element={<Download />} />
    <Route path='/erro' exact element={<Erro />} />
  </Route>
));

export const AppRoutes = () => <RouterProvider router={router} />;
