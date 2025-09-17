import React, { useState, createContext, useContext } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import * as XLSX from 'xlsx';

// Context de Autenticação
const AuthContext = createContext();

const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Dados simulados
const dashboardData = {
  kpis: {
    propostas: 24,
    conversao: 68,
    prospects: 156,
    receita: 2.4
  },
  oportunidadesPorStatus: [
    { name: 'Em Andamento', value: 45, color: '#8884d8' },
    { name: 'Fechadas', value: 30, color: '#82ca9d' },
    { name: 'Perdidas', value: 25, color: '#ffc658' }
  ],
  efetividadePropostas: [
    { mes: 'Jan', valor: 65 },
    { mes: 'Fev', valor: 70 },
    { mes: 'Mar', valor: 80 },
    { mes: 'Abr', valor: 60 },
    { mes: 'Mai', valor: 75 },
    { mes: 'Jun', valor: 78 }
  ],
  oportunidadesRecentes: [
    {
      cliente: 'TechStart Inovação Ltda',
      gatilho: 'Expansão para novos mercados internacionais',
      area: 'Tributário',
      status: 'Identificada',
      valor: 80000,
      socio: 'Dra. Maria Santos'
    },
    {
      cliente: 'Farmacêutica Nacional Ltda',
      gatilho: 'Lançamento de 3 novos medicamentos',
      area: 'Regulatório',
      status: 'Identificada',
      valor: 120000,
      socio: 'Dr. João Silva'
    },
    {
      cliente: 'Global Investments LLC',
      gatilho: 'Planejando investir em 5 startups brasileiras',
      area: 'Societário',
      status: 'Identificada',
      valor: 300000,
      socio: 'Dr. Carlos Lima'
    }
  ]
};

const propostasData = [
  {
    id: 1,
    cliente: 'TechStart Inovação Ltda',
    area: 'Tributário',
    valor: 80000,
    dataEnvio: '15/06/2024',
    status: 'Aguardando',
    socio: 'Dra. Maria Santos'
  },
  {
    id: 2,
    cliente: 'Farmacêutica Nacional Ltda',
    area: 'Regulatório',
    valor: 120000,
    dataEnvio: '10/06/2024',
    status: 'Aprovada',
    socio: 'Dr. João Silva'
  },
  {
    id: 3,
    cliente: 'Global Investments LLC',
    area: 'Societário',
    valor: 300000,
    dataEnvio: '05/06/2024',
    status: 'Rejeitada',
    socio: 'Dr. Carlos Lima'
  },
  {
    id: 4,
    cliente: 'Indústria Brasileira S.A.',
    area: 'Trabalhista',
    valor: 200000,
    dataEnvio: '12/06/2024',
    status: 'Em Negociação',
    socio: 'Dr. Carlos Lima'
  }
];

const prospectsData = [
  {
    id: 1,
    empresa: 'StartupTech Brasil',
    contato: 'Ana Silva',
    email: 'ana@startuptech.com.br',
    telefone: '(11) 99999-1234',
    segmento: 'Tecnologia',
    status: 'Qualificado',
    valorPotencial: 150000,
    proximaAcao: 'Reunião agendada 25/06/2024'
  },
  {
    id: 2,
    empresa: 'Construtora Moderna Ltda',
    contato: 'Roberto Santos',
    email: 'roberto@moderna.com.br',
    telefone: '(11) 99999-5678',
    segmento: 'Construção Civil',
    status: 'Primeiro Contato',
    valorPotencial: 250000,
    proximaAcao: 'Ligação de follow-up 22/06/2024'
  },
  {
    id: 3,
    empresa: 'E-commerce Plus',
    contato: 'Mariana Costa',
    email: 'mariana@ecommerceplus.com',
    telefone: '(11) 99999-9012',
    segmento: 'Varejo Digital',
    status: 'Proposta Enviada',
    valorPotencial: 80000,
    proximaAcao: 'Aguardar resposta 28/06/2024'
  }
];

const reunioesData = [
  {
    id: 1,
    cliente: 'TechStart Inovação Ltda',
    tipo: 'Captação',
    dataHora: '20/06/2024 14:00',
    local: 'Escritório',
    participantes: 'Dra. Maria Santos, Dr. João Silva',
    status: 'Agendada'
  },
  {
    id: 2,
    cliente: 'StartupTech Brasil',
    tipo: 'Follow-up',
    dataHora: '25/06/2024 10:00',
    local: 'Online',
    participantes: 'Dr. Carlos Lima',
    status: 'Agendada'
  },
  {
    id: 3,
    cliente: 'Construtora Moderna Ltda',
    tipo: 'Apresentação',
    dataHora: '18/06/2024 16:00',
    local: 'Cliente',
    participantes: 'Dra. Maria Santos, Dr. João Silva',
    status: 'Realizada'
  }
];

const clientesData = [
  {
    id: 1,
    nome: 'TechStart Inovação Ltda',
    segmento: 'Tecnologia',
    nacionalidade: 'Brasil',
    receita: 'R$ 50M',
    funcionarios: 250,
    socioResponsavel: 'Dra. Maria Santos',
    areasAtendidas: ['Tributário', 'Trabalhista'],
    ultimoContato: '15/06/2024',
    status: 'Ativo'
  },
  {
    id: 2,
    nome: 'Farmacêutica Nacional Ltda',
    segmento: 'Farmacêutico',
    nacionalidade: 'Brasil',
    receita: 'R$ 120M',
    funcionarios: 800,
    socioResponsavel: 'Dr. João Silva',
    areasAtendidas: ['Regulatório', 'Societário'],
    ultimoContato: '10/06/2024',
    status: 'Ativo'
  },
  {
    id: 3,
    nome: 'Global Investments LLC',
    segmento: 'Investimentos',
    nacionalidade: 'EUA',
    receita: 'US$ 500M',
    funcionarios: 150,
    socioResponsavel: 'Dr. Carlos Lima',
    areasAtendidas: ['Societário', 'Tributário'],
    ultimoContato: '05/06/2024',
    status: 'Ativo'
  },
  {
    id: 4,
    nome: 'Construtora Moderna Ltda',
    segmento: 'Construção Civil',
    nacionalidade: 'Brasil',
    receita: 'R$ 80M',
    funcionarios: 400,
    socioResponsavel: 'Dra. Maria Santos',
    areasAtendidas: ['Trabalhista', 'Ambiental'],
    ultimoContato: '18/06/2024',
    status: 'Ativo'
  },
  {
    id: 5,
    nome: 'E-commerce Plus',
    segmento: 'Varejo Digital',
    nacionalidade: 'Brasil',
    receita: 'R$ 30M',
    funcionarios: 120,
    socioResponsavel: 'Dr. Carlos Lima',
    areasAtendidas: ['Tributário', 'Propriedade Intelectual'],
    ultimoContato: '28/06/2024',
    status: 'Prospect'
  }
];

const crossSellingData = [
  {
    cliente: 'TechStart Inovação Ltda',
    areaAtual: 'Tributário',
    oportunidades: [
      { area: 'Trabalhista', potencial: 'Alto', valor: 80000, prazo: '3 meses' },
      { area: 'Propriedade Intelectual', potencial: 'Médio', valor: 50000, prazo: '6 meses' },
      { area: 'Societário', potencial: 'Baixo', valor: 30000, prazo: '12 meses' }
    ]
  },
  {
    cliente: 'Farmacêutica Nacional Ltda',
    areaAtual: 'Regulatório',
    oportunidades: [
      { area: 'Tributário', potencial: 'Alto', valor: 120000, prazo: '2 meses' },
      { area: 'Trabalhista', potencial: 'Médio', valor: 70000, prazo: '4 meses' },
      { area: 'Ambiental', potencial: 'Alto', valor: 90000, prazo: '3 meses' }
    ]
  },
  {
    cliente: 'Global Investments LLC',
    areaAtual: 'Societário',
    oportunidades: [
      { area: 'Tributário', potencial: 'Alto', valor: 200000, prazo: '1 mês' },
      { area: 'Regulatório', potencial: 'Médio', valor: 100000, prazo: '5 meses' },
      { area: 'Trabalhista', potencial: 'Baixo', valor: 40000, prazo: '8 meses' }
    ]
  }
];

const radarOportunidadesData = [
  {
    id: 1,
    empresa: 'MegaCorp Brasil',
    setor: 'Tecnologia',
    gatilho: 'IPO planejado para 2025',
    area: 'Societário',
    valorEstimado: 500000,
    probabilidade: 'Alta',
    prazo: '6 meses',
    fonte: 'Mídia especializada',
    status: 'Monitorando'
  },
  {
    id: 2,
    empresa: 'Pharma Innovation',
    setor: 'Farmacêutico',
    gatilho: 'Aprovação de novo medicamento pela ANVISA',
    area: 'Regulatório',
    valorEstimado: 300000,
    probabilidade: 'Média',
    prazo: '3 meses',
    fonte: 'Contato interno',
    status: 'Qualificando'
  },
  {
    id: 3,
    empresa: 'Green Energy Corp',
    setor: 'Energia',
    gatilho: 'Expansão para energia solar',
    area: 'Ambiental',
    valorEstimado: 400000,
    probabilidade: 'Alta',
    prazo: '4 meses',
    fonte: 'Rede de contatos',
    status: 'Contato inicial'
  },
  {
    id: 4,
    empresa: 'RetailTech Solutions',
    setor: 'Varejo',
    gatilho: 'Fusão com concorrente',
    area: 'Societário',
    valorEstimado: 250000,
    probabilidade: 'Média',
    prazo: '8 meses',
    fonte: 'Análise de mercado',
    status: 'Monitorando'
  }
];

// Componente de Login
const Login = () => {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (email && senha) {
      login({ email, nome: 'Admin' });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <div className="bg-blue-600 text-white rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
              <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 00-1 1v6a1 1 0 001 1h2a1 1 0 001-1v-6a1 1 0 00-1-1h-2z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Manucci Advogados</h1>
          <p className="text-gray-600">Plataforma Cross Selling - Business Development</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>
          <div>
            <input
              type="password"
              placeholder="Senha"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>
          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            Entrar
          </button>
        </form>

        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <p className="text-sm text-blue-800 font-medium">Acesso de demonstração:</p>
          <p className="text-sm text-blue-600">Email: qualquer email válido</p>
          <p className="text-sm text-blue-600">Senha: qualquer senha</p>
        </div>
      </div>
    </div>
  );
};

// Componente principal da aplicação
const App = () => {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('');

  const login = (userData) => {
    setUser(userData);
  };

  const logout = () => {
    setUser(null);
    setActiveTab('dashboard');
  };

  const exportToExcel = (data, filename) => {
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Dados');
    XLSX.writeFile(wb, `${filename}.xlsx`);
  };

  const openModal = (type) => {
    setModalType(type);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setModalType('');
  };

  if (!user) {
    return (
      <AuthContext.Provider value={{ login }}>
        <Login />
      </AuthContext.Provider>
    );
  }

  const renderDashboard = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center">
          <svg className="w-6 h-6 mr-2" fill="currentColor" viewBox="0 0 20 20">
            <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 00-1 1v6a1 1 0 001 1h2a1 1 0 001-1v-6a1 1 0 00-1-1h-2z" />
          </svg>
          Dashboard
        </h1>
        <button className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors flex items-center">
          <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
          </svg>
          Atualizar
        </button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="text-sm font-medium text-gray-500">Propostas Enviadas</h3>
          <p className="text-3xl font-bold text-blue-600">{dashboardData.kpis.propostas}</p>
          <p className="text-sm text-green-600">+12% vs mês anterior</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="text-sm font-medium text-gray-500">Taxa de Conversão</h3>
          <p className="text-3xl font-bold text-green-600">{dashboardData.kpis.conversao}%</p>
          <p className="text-sm text-green-600">+5% vs mês anterior</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="text-sm font-medium text-gray-500">Prospects Ativos</h3>
          <p className="text-3xl font-bold text-purple-600">{dashboardData.kpis.prospects}</p>
          <p className="text-sm text-green-600">+8 novos esta semana</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="text-sm font-medium text-gray-500">Receita Potencial</h3>
          <p className="text-3xl font-bold text-orange-600">R$ {dashboardData.kpis.receita}M</p>
          <p className="text-sm text-gray-500">Pipeline atual</p>
        </div>
      </div>

      {/* Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="text-lg font-semibold mb-4 flex items-center">
            <svg className="w-5 h-5 mr-2 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
              <path d="M2 10a8 8 0 018-8v8h8a8 8 0 11-16 0z" />
              <path d="M12 2.252A8.014 8.014 0 0117.748 8H12V2.252z" />
            </svg>
            Oportunidades por Status
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={dashboardData.oportunidadesPorStatus}
                cx="50%"
                cy="50%"
                outerRadius={80}
                dataKey="value"
              >
                {dashboardData.oportunidadesPorStatus.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="text-lg font-semibold mb-4 flex items-center">
            <svg className="w-5 h-5 mr-2 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
              <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
            </svg>
            Efetividade de Propostas
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={dashboardData.efetividadePropostas}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="mes" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="valor" stroke="#8884d8" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Oportunidades Recentes */}
      <div className="bg-white rounded-lg shadow-sm border">
        <div className="p-6 border-b">
          <h3 className="text-lg font-semibold flex items-center">
            <svg className="w-5 h-5 mr-2 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M3.293 9.707a1 1 0 010-1.414l6-6a1 1 0 011.414 0l6 6a1 1 0 01-1.414 1.414L11 5.414V17a1 1 0 11-2 0V5.414L4.707 9.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
            </svg>
            Oportunidades Recentes
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cliente</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Gatilho</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Área Cross-Sell</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Valor Estimado</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {dashboardData.oportunidadesRecentes.map((oportunidade, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div>
                      <div className="font-medium text-gray-900">{oportunidade.cliente}</div>
                      <div className="text-sm text-gray-500">Tecnologia</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">{oportunidade.gatilho}</td>
                  <td className="px-6 py-4">
                    <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                      {oportunidade.area}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                      {oportunidade.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">
                    R$ {oportunidade.valor.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 text-sm font-medium space-x-2">
                    <button className="bg-green-500 text-white px-3 py-1 rounded text-xs hover:bg-green-600">
                      📱
                    </button>
                    <button className="bg-blue-500 text-white px-3 py-1 rounded text-xs hover:bg-blue-600">
                      📧
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderPropostas = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center">
          <svg className="w-6 h-6 mr-2" fill="currentColor" viewBox="0 0 20 20">
            <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
            <path fillRule="evenodd" d="M4 5a2 2 0 012-2v1a1 1 0 102 0V3a2 2 0 012 2v6a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 3a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd" />
          </svg>
          Propostas Comerciais
        </h1>
        <div className="flex space-x-2">
          <button
            onClick={() => exportToExcel(propostasData, 'propostas-comerciais')}
            className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors flex items-center"
          >
            <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
            Exportar Excel
          </button>
          <button
            onClick={() => openModal('proposta')}
            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center"
          >
            <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
            </svg>
            Nova Proposta
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border">
        <div className="p-4 border-b">
          <div className="flex space-x-4">
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm">Lista de Propostas</button>
            <button className="px-4 py-2 bg-orange-600 text-white rounded-lg text-sm">Relatórios</button>
          </div>
        </div>

        <div className="p-6">
          <h3 className="text-lg font-semibold mb-4">Propostas Enviadas</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cliente</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Área</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Valor</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Data Envio</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Sócio</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {propostasData.map((proposta) => (
                  <tr key={proposta.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium text-gray-900">{proposta.cliente}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{proposta.area}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">R$ {proposta.valor.toLocaleString()}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{proposta.dataEnvio}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        proposta.status === 'Aprovada' ? 'bg-green-100 text-green-800' :
                        proposta.status === 'Rejeitada' ? 'bg-red-100 text-red-800' :
                        proposta.status === 'Em Negociação' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-blue-100 text-blue-800'
                      }`}>
                        {proposta.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">{proposta.socio}</td>
                    <td className="px-6 py-4 text-sm font-medium space-x-2">
                      <button className="bg-blue-500 text-white px-2 py-1 rounded text-xs hover:bg-blue-600">👁</button>
                      <button className="bg-green-500 text-white px-2 py-1 rounded text-xs hover:bg-green-600">✏️</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );

  const renderProspects = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center">
          <svg className="w-6 h-6 mr-2" fill="currentColor" viewBox="0 0 20 20">
            <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3z" />
          </svg>
          Prospects
        </h1>
        <div className="flex space-x-2">
          <button
            onClick={() => exportToExcel(prospectsData, 'prospects')}
            className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors flex items-center"
          >
            <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
            Exportar Excel
          </button>
          <button
            onClick={() => openModal('prospect')}
            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center"
          >
            <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
            </svg>
            Novo Prospect
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border">
        <div className="p-6">
          <h3 className="text-lg font-semibold mb-4">Lista de Prospects</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Empresa</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Contato</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Segmento</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Valor Potencial</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Próxima Ação</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {prospectsData.map((prospect) => (
                  <tr key={prospect.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div>
                        <div className="font-medium text-gray-900">{prospect.empresa}</div>
                        <div className="text-sm text-gray-500">Indicação</div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <div className="font-medium text-gray-900">{prospect.contato}</div>
                        <div className="text-sm text-gray-500">{prospect.email}</div>
                        <div className="text-sm text-gray-500">{prospect.telefone}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">{prospect.segmento}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        prospect.status === 'Qualificado' ? 'bg-green-100 text-green-800' :
                        prospect.status === 'Proposta Enviada' ? 'bg-purple-100 text-purple-800' :
                        'bg-blue-100 text-blue-800'
                      }`}>
                        {prospect.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-green-600">
                      R$ {prospect.valorPotencial.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">{prospect.proximaAcao}</td>
                    <td className="px-6 py-4 text-sm font-medium space-x-2">
                      <button className="bg-blue-500 text-white px-2 py-1 rounded text-xs hover:bg-blue-600">📞</button>
                      <button className="bg-green-500 text-white px-2 py-1 rounded text-xs hover:bg-green-600">📧</button>
                      <button className="bg-purple-500 text-white px-2 py-1 rounded text-xs hover:bg-purple-600">📝</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );

  const renderReunioes = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center">
          <svg className="w-6 h-6 mr-2" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
          </svg>
          Reuniões de Captação
        </h1>
        <div className="flex space-x-2">
          <button
            onClick={() => exportToExcel(reunioesData, 'reunioes-captacao')}
            className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors flex items-center"
          >
            <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
            Exportar Excel
          </button>
          <button
            onClick={() => openModal('reuniao')}
            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center"
          >
            <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
            </svg>
            Nova Reunião
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border">
        <div className="p-6">
          <h3 className="text-lg font-semibold mb-4">Agenda de Reuniões</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cliente</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tipo</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Data/Hora</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Local</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Participantes</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {reunioesData.map((reuniao) => (
                  <tr key={reuniao.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium text-gray-900">{reuniao.cliente}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{reuniao.tipo}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{reuniao.dataHora}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{reuniao.local}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{reuniao.participantes}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        reuniao.status === 'Realizada' ? 'bg-green-100 text-green-800' :
                        'bg-blue-100 text-blue-800'
                      }`}>
                        {reuniao.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm font-medium space-x-2">
                      <button className="bg-blue-500 text-white px-2 py-1 rounded text-xs hover:bg-blue-600">📅</button>
                      <button className="bg-green-500 text-white px-2 py-1 rounded text-xs hover:bg-green-600">📝</button>
                      <button className="bg-purple-500 text-white px-2 py-1 rounded text-xs hover:bg-purple-600">🔗</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );

  const renderClientes = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center">
          <svg className="w-6 h-6 mr-2" fill="currentColor" viewBox="0 0 20 20">
            <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" />
          </svg>
          Clientes
        </h1>
        <div className="flex space-x-2">
          <button
            onClick={() => exportToExcel(clientesData, 'clientes')}
            className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors flex items-center"
          >
            <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
            Exportar Excel
          </button>
          <button
            onClick={() => openModal('cliente')}
            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center"
          >
            <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
            </svg>
            Novo Cliente
          </button>
        </div>
      </div>

      {/* Filtros */}
      <div className="bg-white p-4 rounded-lg shadow-sm border">
        <div className="flex flex-wrap gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Segmento</label>
            <select className="border border-gray-300 rounded-lg px-3 py-2 text-sm">
              <option>Todos</option>
              <option>Tecnologia</option>
              <option>Farmacêutico</option>
              <option>Investimentos</option>
              <option>Construção Civil</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nacionalidade</label>
            <select className="border border-gray-300 rounded-lg px-3 py-2 text-sm">
              <option>Todos</option>
              <option>Brasil</option>
              <option>EUA</option>
              <option>Europa</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Buscar</label>
            <input
              type="text"
              placeholder="Nome do cliente..."
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border">
        <div className="p-6">
          <h3 className="text-lg font-semibold mb-4">Lista de Clientes</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cliente</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Segmento</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Receita</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Funcionários</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Sócio Responsável</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Áreas Atendidas</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {clientesData.map((cliente) => (
                  <tr key={cliente.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div>
                        <div className="font-medium text-gray-900">{cliente.nome}</div>
                        <div className="text-sm text-gray-500">{cliente.nacionalidade}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">{cliente.segmento}</td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{cliente.receita}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{cliente.funcionarios}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{cliente.socioResponsavel}</td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1">
                        {cliente.areasAtendidas.map((area, index) => (
                          <span key={index} className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                            {area}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        cliente.status === 'Ativo' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {cliente.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm font-medium space-x-2">
                      <button className="bg-blue-500 text-white px-2 py-1 rounded text-xs hover:bg-blue-600">👁</button>
                      <button className="bg-green-500 text-white px-2 py-1 rounded text-xs hover:bg-green-600">✏️</button>
                      <button className="bg-purple-500 text-white px-2 py-1 rounded text-xs hover:bg-purple-600">📊</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );

  const renderCrossSelling = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center">
          <svg className="w-6 h-6 mr-2" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 00-1 1v6a1 1 0 001 1h2a1 1 0 001-1v-6a1 1 0 00-1-1h-2z" clipRule="evenodd" />
          </svg>
          Matriz Cross Selling
        </h1>
        <div className="flex space-x-2">
          <button
            onClick={() => exportToExcel(crossSellingData.flatMap(c => c.oportunidades.map(o => ({...o, cliente: c.cliente, areaAtual: c.areaAtual}))), 'cross-selling')}
            className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors flex items-center"
          >
            <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
            Exportar Excel
          </button>
          <button
            onClick={() => openModal('crossselling')}
            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center"
          >
            <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
            </svg>
            Nova Oportunidade
          </button>
        </div>
      </div>

      {/* Filtros */}
      <div className="bg-white p-4 rounded-lg shadow-sm border">
        <div className="flex flex-wrap gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Área</label>
            <select className="border border-gray-300 rounded-lg px-3 py-2 text-sm">
              <option>Todas</option>
              <option>Tributário</option>
              <option>Trabalhista</option>
              <option>Societário</option>
              <option>Regulatório</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Segmento</label>
            <select className="border border-gray-300 rounded-lg px-3 py-2 text-sm">
              <option>Todos</option>
              <option>Tecnologia</option>
              <option>Farmacêutico</option>
              <option>Investimentos</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Potencial</label>
            <select className="border border-gray-300 rounded-lg px-3 py-2 text-sm">
              <option>Todos</option>
              <option>Alto</option>
              <option>Médio</option>
              <option>Baixo</option>
            </select>
          </div>
        </div>
      </div>

      {/* Legenda */}
      <div className="bg-white p-4 rounded-lg shadow-sm border">
        <h3 className="text-sm font-medium text-gray-700 mb-2">Legenda de Potencial:</h3>
        <div className="flex space-x-4">
          <div className="flex items-center">
            <div className="w-4 h-4 bg-green-500 rounded mr-2"></div>
            <span className="text-sm text-gray-600">Alto Potencial</span>
          </div>
          <div className="flex items-center">
            <div className="w-4 h-4 bg-yellow-500 rounded mr-2"></div>
            <span className="text-sm text-gray-600">Médio Potencial</span>
          </div>
          <div className="flex items-center">
            <div className="w-4 h-4 bg-red-500 rounded mr-2"></div>
            <span className="text-sm text-gray-600">Baixo Potencial</span>
          </div>
        </div>
      </div>

      {/* Matriz */}
      <div className="space-y-6">
        {crossSellingData.map((cliente, index) => (
          <div key={index} className="bg-white rounded-lg shadow-sm border">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{cliente.cliente}</h3>
                  <p className="text-sm text-gray-600">Área Atual: <span className="font-medium">{cliente.areaAtual}</span></p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600">Total de Oportunidades</p>
                  <p className="text-2xl font-bold text-blue-600">{cliente.oportunidades.length}</p>
                </div>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Área</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Potencial</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Valor Estimado</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Prazo</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {cliente.oportunidades.map((oportunidade, oIndex) => (
                      <tr key={oIndex} className="hover:bg-gray-50">
                        <td className="px-4 py-3 font-medium text-gray-900">{oportunidade.area}</td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            oportunidade.potencial === 'Alto' ? 'bg-green-100 text-green-800' :
                            oportunidade.potencial === 'Médio' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {oportunidade.potencial}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-medium text-gray-900">R$ {oportunidade.valor.toLocaleString()}</td>
                        <td className="px-4 py-3 text-sm text-gray-900">{oportunidade.prazo}</td>
                        <td className="px-4 py-3 text-sm font-medium space-x-2">
                          <button className="bg-blue-500 text-white px-2 py-1 rounded text-xs hover:bg-blue-600">📞</button>
                          <button className="bg-green-500 text-white px-2 py-1 rounded text-xs hover:bg-green-600">📧</button>
                          <button className="bg-purple-500 text-white px-2 py-1 rounded text-xs hover:bg-purple-600">📝</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderRadarOportunidades = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center">
          <svg className="w-6 h-6 mr-2" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M12.395 2.553a1 1 0 00-1.45-.385c-.345.23-.614.558-.822.88-.214.33-.403.713-.57 1.116-.334.804-.614 1.768-.84 2.734a31.365 31.365 0 00-.613 3.58 2.64 2.64 0 01-.945-1.067c-.328-.68-.398-1.534-.398-2.654A1 1 0 005.05 6.05 6.981 6.981 0 003 11a7 7 0 1011.95-4.95c-.592-.591-.98-.985-1.348-1.467-.363-.476-.724-1.063-1.207-2.03zM12.12 15.12A3 3 0 017 13s.879.5 2.5.5c0-1 .5-4 1.25-4.5.5 1 .786 1.293 1.371 1.879A2.99 2.99 0 0113 13a2.99 2.99 0 01-.879 2.121z" clipRule="evenodd" />
          </svg>
          Radar de Oportunidades
        </h1>
        <div className="flex space-x-2">
          <button
            onClick={() => exportToExcel(radarOportunidadesData, 'radar-oportunidades')}
            className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors flex items-center"
          >
            <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
            Exportar Excel
          </button>
          <button
            onClick={() => openModal('radar')}
            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center"
          >
            <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
            </svg>
            Nova Oportunidade
          </button>
        </div>
      </div>

      {/* Filtros */}
      <div className="bg-white p-4 rounded-lg shadow-sm border">
        <div className="flex flex-wrap gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Setor</label>
            <select className="border border-gray-300 rounded-lg px-3 py-2 text-sm">
              <option>Todos</option>
              <option>Tecnologia</option>
              <option>Farmacêutico</option>
              <option>Energia</option>
              <option>Varejo</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Probabilidade</label>
            <select className="border border-gray-300 rounded-lg px-3 py-2 text-sm">
              <option>Todas</option>
              <option>Alta</option>
              <option>Média</option>
              <option>Baixa</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select className="border border-gray-300 rounded-lg px-3 py-2 text-sm">
              <option>Todos</option>
              <option>Monitorando</option>
              <option>Qualificando</option>
              <option>Contato inicial</option>
            </select>
          </div>
        </div>
      </div>

      {/* Resumo */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow-sm border">
          <h3 className="text-sm font-medium text-gray-500">Total de Oportunidades</h3>
          <p className="text-2xl font-bold text-blue-600">{radarOportunidadesData.length}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border">
          <h3 className="text-sm font-medium text-gray-500">Valor Total Estimado</h3>
          <p className="text-2xl font-bold text-green-600">
            R$ {radarOportunidadesData.reduce((sum, op) => sum + op.valorEstimado, 0).toLocaleString()}
          </p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border">
          <h3 className="text-sm font-medium text-gray-500">Alta Probabilidade</h3>
          <p className="text-2xl font-bold text-orange-600">
            {radarOportunidadesData.filter(op => op.probabilidade === 'Alta').length}
          </p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border">
          <h3 className="text-sm font-medium text-gray-500">Prazo Médio</h3>
          <p className="text-2xl font-bold text-purple-600">5.2 meses</p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border">
        <div className="p-6">
          <h3 className="text-lg font-semibold mb-4">Oportunidades Identificadas</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Empresa</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Setor</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Gatilho</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Área</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Valor Estimado</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Probabilidade</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Prazo</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {radarOportunidadesData.map((oportunidade) => (
                  <tr key={oportunidade.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div>
                        <div className="font-medium text-gray-900">{oportunidade.empresa}</div>
                        <div className="text-sm text-gray-500">Fonte: {oportunidade.fonte}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">{oportunidade.setor}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{oportunidade.gatilho}</td>
                    <td className="px-6 py-4">
                      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                        {oportunidade.area}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                      R$ {oportunidade.valorEstimado.toLocaleString()}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        oportunidade.probabilidade === 'Alta' ? 'bg-green-100 text-green-800' :
                        oportunidade.probabilidade === 'Média' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {oportunidade.probabilidade}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">{oportunidade.prazo}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        oportunidade.status === 'Contato inicial' ? 'bg-green-100 text-green-800' :
                        oportunidade.status === 'Qualificando' ? 'bg-blue-100 text-blue-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {oportunidade.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm font-medium space-x-2">
                      <button className="bg-blue-500 text-white px-2 py-1 rounded text-xs hover:bg-blue-600">👁</button>
                      <button className="bg-green-500 text-white px-2 py-1 rounded text-xs hover:bg-green-600">📞</button>
                      <button className="bg-purple-500 text-white px-2 py-1 rounded text-xs hover:bg-purple-600">📝</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );

  const renderOportunidades = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center">
          <svg className="w-6 h-6 mr-2" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M3.293 9.707a1 1 0 010-1.414l6-6a1 1 0 011.414 0l6 6a1 1 0 01-1.414 1.414L11 5.414V17a1 1 0 11-2 0V5.414L4.707 9.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
          </svg>
          Oportunidades
        </h1>
        <button
          onClick={() => openModal('oportunidade')}
          className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center"
        >
          <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
          </svg>
          Nova Oportunidade
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-sm border">
        <div className="p-6">
          <h3 className="text-lg font-semibold mb-4">Lista de Oportunidades</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cliente</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Área</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Valor</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Sócio</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {dashboardData.oportunidadesRecentes.map((oportunidade, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium text-gray-900">{oportunidade.cliente}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{oportunidade.area}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">R$ {oportunidade.valor.toLocaleString()}</td>
                    <td className="px-6 py-4">
                      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                        {oportunidade.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">{oportunidade.socio}</td>
                    <td className="px-6 py-4 text-sm font-medium space-x-2">
                      <button className="bg-green-500 text-white px-2 py-1 rounded text-xs hover:bg-green-600">📱</button>
                      <button className="bg-blue-500 text-white px-2 py-1 rounded text-xs hover:bg-blue-600">📧</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );

  const renderSocios = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center">
          <svg className="w-6 h-6 mr-2" fill="currentColor" viewBox="0 0 20 20">
            <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3z" />
          </svg>
          Sócios
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[
          { nome: 'Dra. Maria Santos', area: 'Tributário', clientes: 45, receita: 'R$ 2.1M', email: 'maria@manucci.com.br' },
          { nome: 'Dr. João Silva', area: 'Regulatório', clientes: 38, receita: 'R$ 1.8M', email: 'joao@manucci.com.br' },
          { nome: 'Dr. Carlos Lima', area: 'Societário', clientes: 52, receita: 'R$ 2.5M', email: 'carlos@manucci.com.br' }
        ].map((socio, index) => (
          <div key={index} className="bg-white rounded-lg shadow-sm border p-6">
            <div className="text-center">
              <div className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl text-white font-bold">{socio.nome.split(' ')[1][0]}</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900">{socio.nome}</h3>
              <p className="text-sm text-gray-600 mb-4">{socio.area}</p>
              
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Clientes:</span>
                  <span className="font-medium">{socio.clientes}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Receita:</span>
                  <span className="font-medium text-green-600">{socio.receita}</span>
                </div>
              </div>
              
              <div className="mt-4 pt-4 border-t">
                <a href={`mailto:${socio.email}`} className="text-blue-600 hover:text-blue-800 text-sm">
                  {socio.email}
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderRelatorios = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center">
          <svg className="w-6 h-6 mr-2" fill="currentColor" viewBox="0 0 20 20">
            <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
          </svg>
          Relatórios
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="text-lg font-semibold mb-4">Propostas por Status</h3>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span>Aprovadas:</span>
              <span className="font-medium text-green-600">1 (25%)</span>
            </div>
            <div className="flex justify-between">
              <span>Aguardando:</span>
              <span className="font-medium text-blue-600">1 (25%)</span>
            </div>
            <div className="flex justify-between">
              <span>Em Negociação:</span>
              <span className="font-medium text-yellow-600">1 (25%)</span>
            </div>
            <div className="flex justify-between">
              <span>Rejeitadas:</span>
              <span className="font-medium text-red-600">1 (25%)</span>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="text-lg font-semibold mb-4">Performance por Sócio</h3>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span>Dra. Maria Santos:</span>
              <span className="font-medium">R$ 2.1M</span>
            </div>
            <div className="flex justify-between">
              <span>Dr. Carlos Lima:</span>
              <span className="font-medium">R$ 2.5M</span>
            </div>
            <div className="flex justify-between">
              <span>Dr. João Silva:</span>
              <span className="font-medium">R$ 1.8M</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderModal = () => {
    if (!showModal) return null;

    const modalContent = {
      proposta: {
        title: 'Nova Proposta Comercial',
        subtitle: 'Cadastre uma nova proposta comercial no sistema.',
        fields: [
          { label: 'Cliente', type: 'text', placeholder: 'Nome do cliente' },
          { label: 'Área Jurídica', type: 'select', options: ['Tributário', 'Trabalhista', 'Societário', 'Regulatório', 'Propriedade Intelectual'] },
          { label: 'Valor (R$)', type: 'number', placeholder: '0,00' },
          { label: 'Sócio Responsável', type: 'select', options: ['Dr. João Silva', 'Dra. Maria Santos', 'Dr. Carlos Lima'] },
          { label: 'Prazo de Resposta', type: 'date' },
          { label: 'Descrição', type: 'textarea', placeholder: 'Descreva os detalhes da proposta...' }
        ]
      },
      prospect: {
        title: 'Novo Prospect',
        subtitle: 'Cadastre um novo prospect no sistema.',
        fields: [
          { label: 'Empresa', type: 'text', placeholder: 'Nome da empresa' },
          { label: 'Contato', type: 'text', placeholder: 'Nome do contato' },
          { label: 'Email', type: 'email', placeholder: 'email@empresa.com' },
          { label: 'Telefone', type: 'tel', placeholder: '(11) 99999-9999' },
          { label: 'Segmento', type: 'select', options: ['Tecnologia', 'Farmacêutico', 'Construção Civil', 'Varejo Digital', 'Investimentos'] },
          { label: 'Valor Potencial (R$)', type: 'number', placeholder: '0,00' }
        ]
      },
      reuniao: {
        title: 'Nova Reunião',
        subtitle: 'Agende uma nova reunião de captação.',
        fields: [
          { label: 'Cliente/Prospect', type: 'text', placeholder: 'Nome do cliente ou prospect' },
          { label: 'Tipo', type: 'select', options: ['Captação', 'Follow-up', 'Apresentação'] },
          { label: 'Data', type: 'date' },
          { label: 'Horário', type: 'time' },
          { label: 'Local', type: 'select', options: ['Escritório', 'Cliente', 'Online'] },
          { label: 'Participantes', type: 'text', placeholder: 'Sócios participantes' }
        ]
      },
      cliente: {
        title: 'Novo Cliente',
        subtitle: 'Cadastre um novo cliente no sistema.',
        fields: [
          { label: 'Nome da Empresa', type: 'text', placeholder: 'Razão social' },
          { label: 'Segmento', type: 'select', options: ['Tecnologia', 'Farmacêutico', 'Construção Civil', 'Varejo Digital', 'Investimentos'] },
          { label: 'Nacionalidade', type: 'select', options: ['Brasil', 'EUA', 'Europa', 'Outros'] },
          { label: 'Receita Anual', type: 'text', placeholder: 'R$ 0,00' },
          { label: 'Número de Funcionários', type: 'number', placeholder: '0' },
          { label: 'Sócio Responsável', type: 'select', options: ['Dr. João Silva', 'Dra. Maria Santos', 'Dr. Carlos Lima'] }
        ]
      },
      crossselling: {
        title: 'Nova Oportunidade Cross Selling',
        subtitle: 'Identifique uma nova oportunidade de cross selling.',
        fields: [
          { label: 'Cliente', type: 'select', options: ['TechStart Inovação Ltda', 'Farmacêutica Nacional Ltda', 'Global Investments LLC'] },
          { label: 'Área Atual', type: 'text', placeholder: 'Área atual de atendimento', readonly: true },
          { label: 'Nova Área', type: 'select', options: ['Tributário', 'Trabalhista', 'Societário', 'Regulatório', 'Propriedade Intelectual'] },
          { label: 'Potencial', type: 'select', options: ['Alto', 'Médio', 'Baixo'] },
          { label: 'Valor Estimado (R$)', type: 'number', placeholder: '0,00' },
          { label: 'Prazo Estimado', type: 'text', placeholder: 'Ex: 3 meses' }
        ]
      },
      radar: {
        title: 'Nova Oportunidade - Radar',
        subtitle: 'Cadastre uma nova oportunidade identificada no radar.',
        fields: [
          { label: 'Empresa', type: 'text', placeholder: 'Nome da empresa' },
          { label: 'Setor', type: 'select', options: ['Tecnologia', 'Farmacêutico', 'Energia', 'Varejo', 'Construção'] },
          { label: 'Gatilho', type: 'text', placeholder: 'Evento que gerou a oportunidade' },
          { label: 'Área Jurídica', type: 'select', options: ['Tributário', 'Trabalhista', 'Societário', 'Regulatório', 'Ambiental'] },
          { label: 'Valor Estimado (R$)', type: 'number', placeholder: '0,00' },
          { label: 'Probabilidade', type: 'select', options: ['Alta', 'Média', 'Baixa'] },
          { label: 'Fonte', type: 'select', options: ['Mídia especializada', 'Contato interno', 'Rede de contatos', 'Análise de mercado'] }
        ]
      },
      oportunidade: {
        title: 'Nova Oportunidade',
        subtitle: 'Cadastre uma nova oportunidade de negócio.',
        fields: [
          { label: 'Cliente', type: 'text', placeholder: 'Nome do cliente' },
          { label: 'Área', type: 'select', options: ['Tributário', 'Trabalhista', 'Societário', 'Regulatório', 'Propriedade Intelectual'] },
          { label: 'Valor (R$)', type: 'number', placeholder: '0,00' },
          { label: 'Status', type: 'select', options: ['Identificada', 'Em Andamento', 'Proposta Enviada'] },
          { label: 'Sócio Responsável', type: 'select', options: ['Dr. João Silva', 'Dra. Maria Santos', 'Dr. Carlos Lima'] },
          { label: 'Descrição', type: 'textarea', placeholder: 'Descreva a oportunidade...' }
        ]
      }
    };

    const content = modalContent[modalType];

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">{content.title}</h3>
              <p className="text-sm text-gray-600">{content.subtitle}</p>
            </div>
            <button
              onClick={closeModal}
              className="text-gray-400 hover:text-gray-600"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <form className="space-y-4">
            {content.fields.map((field, index) => (
              <div key={index}>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {field.label}
                </label>
                {field.type === 'select' ? (
                  <select className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
                    <option>Selecione {field.label.toLowerCase()}</option>
                    {field.options.map((option, optIndex) => (
                      <option key={optIndex} value={option}>{option}</option>
                    ))}
                  </select>
                ) : field.type === 'textarea' ? (
                  <textarea
                    placeholder={field.placeholder}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                    rows={3}
                  />
                ) : (
                  <input
                    type={field.type}
                    placeholder={field.placeholder}
                    readOnly={field.readonly}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                  />
                )}
              </div>
            ))}

            <div className="flex space-x-3 pt-4">
              <button
                type="button"
                onClick={closeModal}
                className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-400 transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                onClick={(e) => {
                  e.preventDefault();
                  alert(`${content.title} salva com sucesso!`);
                  closeModal();
                }}
                className="flex-1 bg-purple-600 text-white py-2 px-4 rounded-lg hover:bg-purple-700 transition-colors"
              >
                Salvar {modalType === 'proposta' ? 'Proposta' : modalType === 'prospect' ? 'Prospect' : modalType === 'reuniao' ? 'Reunião' : modalType === 'cliente' ? 'Cliente' : modalType === 'crossselling' ? 'Oportunidade' : modalType === 'radar' ? 'Oportunidade' : 'Oportunidade'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return renderDashboard();
      case 'propostas': return renderPropostas();
      case 'prospects': return renderProspects();
      case 'reunioes': return renderReunioes();
      case 'oportunidades': return renderOportunidades();
      case 'clientes': return renderClientes();
      case 'matriz': return renderCrossSelling();
      case 'radar': return renderRadarOportunidades();
      case 'socios': return renderSocios();
      case 'relatorios': return renderRelatorios();
      default: return renderDashboard();
    }
  };

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <div className="w-64 bg-white shadow-lg">
        <div className="p-6 border-b">
          <div className="flex items-center">
            <div className="bg-blue-600 text-white rounded-full w-10 h-10 flex items-center justify-center mr-3">
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 00-1 1v6a1 1 0 001 1h2a1 1 0 001-1v-6a1 1 0 00-1-1h-2z" />
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">Manucci Advogados</h1>
              <p className="text-sm text-gray-600">Business Development</p>
            </div>
          </div>
        </div>

        <nav className="p-4 space-y-2">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: '📊', badge: '3' },
            { id: 'propostas', label: 'Propostas Comerciais', icon: '📋', badge: '12' },
            { id: 'prospects', label: 'Prospects', icon: '👥', badge: '8' },
            { id: 'reunioes', label: 'Reuniões', icon: '📅', badge: '5' },
            { id: 'oportunidades', label: 'Oportunidades', icon: '🎯', badge: '4' },
            { id: 'clientes', label: 'Clientes', icon: '🏢', badge: '5' },
            { id: 'matriz', label: 'Matriz Cross Selling', icon: '🔄', badge: '6' },
            { id: 'radar', label: 'Radar de Oportunidades', icon: '📡', badge: '7' },
            { id: 'socios', label: 'Sócios', icon: '👨‍💼', badge: '8' },
            { id: 'relatorios', label: 'Relatórios', icon: '📈', badge: '9' }
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-lg text-left transition-colors ${
                activeTab === item.id
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <div className="flex items-center">
                <span className="mr-3">{item.icon}</span>
                <span className="text-sm font-medium">{item.label}</span>
              </div>
              <span className={`text-xs px-2 py-1 rounded-full ${
                activeTab === item.id
                  ? 'bg-white text-blue-600'
                  : 'bg-gray-200 text-gray-600'
              }`}>
                {item.badge}
              </span>
            </button>
          ))}
        </nav>

        <div className="absolute bottom-0 w-64 p-4 border-t">
          <div className="flex items-center mb-3">
            <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center mr-3">
              <span className="text-sm font-medium">👤</span>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">Usuário</p>
              <p className="text-xs text-gray-600">Admin</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="w-full bg-red-600 text-white py-2 px-4 rounded-lg hover:bg-red-700 transition-colors text-sm"
          >
            Sair
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        <div className="p-8">
          {renderContent()}
        </div>
      </div>

      {/* Modal */}
      {renderModal()}
    </div>
  );
};

export default App;
