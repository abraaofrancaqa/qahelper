import {
  LayoutDashboard,
  FlaskConical,
  Bug,
  CheckSquare,
  NotebookPen,
  FileText,
  BarChart3,
  Database,
  Webhook,
  Settings,
} from 'lucide-react';

export const MODULES = [
  {
    id: 'inicio',
    label: 'Início',
    icon: LayoutDashboard,
    items: [
      { id: 'dashboard', label: 'Dashboard' },
    ],
  },
  {
    id: 'testes',
    label: 'Testes',
    icon: FlaskConical,
    items: [
      { id: 'modulos-submodulos', label: 'Módulos e Submódulos' },
      { id: 'casos-testes', label: 'Casos de Testes' },
      { id: 'ciclos-testes', label: 'Ciclos de Testes' },
      { id: 'execucao-testes', label: 'Execução de Testes' },
      { id: 'checklists-regressao', label: 'Checklists & Suítes de Regressão' },
    ],
  },
  {
    id: 'bugs',
    label: 'Bugs',
    icon: Bug,
    items: [
      { id: 'bugs-listagem-kanban', label: 'Listagem & Kanban de Bugs' },
      { id: 'bugs-evidencias', label: 'Evidências & Logs vinculados' },
    ],
  },
  {
    id: 'atividades',
    label: 'Atividades',
    icon: CheckSquare,
    items: [
      { id: 'minhas-atividades', label: 'Minhas Atividades' },
      { id: 'pontos-atencao', label: 'Pontos de atenção' },
    ],
  },
  {
    id: 'anotacoes',
    label: 'Anotações',
    icon: NotebookPen,
    items: [
      { id: 'registros-daily', label: 'Registros de Daily' },
      { id: 'anotacoes-avulsas', label: 'Anotações Avulsas' },
    ],
  },
  {
    id: 'documentos',
    label: 'Documentos',
    icon: FileText,
    items: [
      { id: 'proposta-feature', label: 'Proposta de nova Feature' },
      { id: 'termo-liberacao-feature', label: 'Termo de Liberação Feature' },
      { id: 'termo-reporte-bug', label: 'Termo de Reporte Bug' },
      { id: 'termo-validacao-bug', label: 'Termo de Validação Bug' },
    ],
  },
  {
    id: 'relatorios',
    label: 'Relatórios',
    icon: BarChart3,
    items: [
      { id: 'relatorio-execucao', label: 'Relatório de Execução de Testes' },
      { id: 'relatorio-liberacao', label: 'Relatório de Liberação de Versão' },
    ],
  },
  {
    id: 'massa-dados',
    label: 'Massa de Dados',
    icon: Database,
    items: [
      { id: 'usuarios-credenciais', label: 'Usuários e Credenciais por Ambiente' },
      { id: 'payloads-sandbox', label: 'Coleção de Payloads & Cenários Sandbox' },
    ],
  },
  {
    id: 'integracoes',
    label: 'Integrações e Automação',
    icon: Webhook,
    items: [
      { id: 'integracao-api', label: 'Integração via API' },
      { id: 'apis-sistema', label: 'APIs do Sistema' },
    ],
  },
  {
    id: 'extras',
    label: 'Extras',
    icon: Settings,
    items: [
      { id: 'sistemas', label: 'Sistemas' },
      { id: 'ambientes', label: 'Ambientes' },
      { id: 'versoes', label: 'Versões' },
      { id: 'membros-time', label: 'Membros do Time' },
      { id: 'dispositivos', label: 'Dispositivos' },
      { id: 'configuracoes', label: 'Configurações' },
    ],
  },
];
