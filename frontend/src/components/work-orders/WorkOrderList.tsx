import React from 'react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

// Tipagem baseada no schema
type WorkOrder = {
  id: string;
  orderNumber: string;
  title: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: string;
  assetName?: string;
  openedAt: string;
};

const PriorityBadge = ({ priority }: { priority: string }) => {
  const colors = {
    low: 'bg-blue-100 text-blue-800',
    medium: 'bg-yellow-100 text-yellow-800', // Accent color
    high: 'bg-orange-100 text-orange-800',
    urgent: 'bg-red-100 text-red-800' // Cor de Erro/Urgência
  };
  return (
    <span className={`px-2 py-1 rounded-full text-xs font-bold ${colors[priority as keyof typeof colors]}`}>
      {priority.toUpperCase()}
    </span>
  );
};

const StatusBadge = ({ status }: { status: string }) => {
  // Cores baseadas na paleta
  const styles = status === 'requested' 
    ? 'bg-purple-100 text-purple-800 border-purple-200' // Pendente
    : status === 'completed'
    ? 'bg-green-100 text-green-800 border-green-200' // Sucesso
    : 'bg-gray-100 text-gray-800 border-gray-200'; // Neutro

  return (
    <span className={`px-2 py-1 border rounded-md text-xs font-medium ${styles}`}>
      {status === 'requested' ? 'SOLICITAÇÃO' : status.replace('_', ' ').toUpperCase()}
    </span>
  );
};

export const WorkOrderList = ({ orders }: { orders: WorkOrder[] }) => {
  return (
    <div className="bg-white shadow rounded-lg overflow-hidden">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">OS #</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Equipamento</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Problema</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Prioridade</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Abertura</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {orders.map((os) => (
            <tr key={os.id} className="hover:bg-gray-50 cursor-pointer transition-colors duration-150">
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                {os.orderNumber}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {os.assetName || 'N/A'}
              </td>
              <td className="px-6 py-4 text-sm text-gray-900">
                {os.title}
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <PriorityBadge priority={os.priority} />
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <StatusBadge status={os.status} />
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {format(new Date(os.openedAt), "dd/MM/yyyy HH:mm", { locale: ptBR })}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};