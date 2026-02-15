import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// Importação das Páginas
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Machines from './pages/Machines';
import MachineDetails from './pages/MachineDetails';
import WorkOrders from './pages/WorkOrders';
import MaintenancePlans from './pages/MaintenancePlans';
import Inventory from './pages/Inventory';
import Reports from './pages/Reports';
import CreateRequest from './pages/CreateRequest';
import Users from './pages/Users'; // <--- NOVA PÁGINA DE EQUIPE

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Rota de Login */}
        <Route path="/login" element={<Login />} />
        
        {/* Redirecionamento da Raiz para o Dashboard */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        
        {/* --- ROTAS DO SISTEMA (GESTOR / TÉCNICO) --- */}
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/users" element={<Users />} /> {/* ROTA PARA CADASTRAR TÉCNICOS */}
        <Route path="/machines" element={<Machines />} />
        <Route path="/machines/:id" element={<MachineDetails />} />
        <Route path="/work-orders" element={<WorkOrders />} />
        <Route path="/maintenance-plans" element={<MaintenancePlans />} />
        <Route path="/inventory" element={<Inventory />} />
        <Route path="/reports" element={<Reports />} />

        {/* --- ROTAS DO OPERADOR (MOBILE) --- */}
        <Route path="/create-request" element={<CreateRequest />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;