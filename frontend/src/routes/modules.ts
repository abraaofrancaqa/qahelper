import {
  AlertTriangle, BarChart3, Braces, ClipboardCheck, Columns3, FileCheck2, FilePlus2,
  FileSearch, FileWarning, FolderTree, Globe, KeyRound, LayoutDashboard, ListChecks,
  ListTodo, NotebookPen, Paperclip, Play, Plug, Repeat, Rocket, Server, Settings, Smartphone,
  StickyNote, Tag, Users, Webhook, type LucideIcon,
} from "lucide-react";

export interface ItemNav {
  slug: string;
  titulo: string;
  icon: LucideIcon;
}

export interface ModuloNav {
  path: string;
  titulo: string;
  itens: ItemNav[];
}

export const MODULOS: ModuloNav[] = [
  { path: "/inicio", titulo: "Início", itens: [
    { slug: "dashboard", titulo: "Dashboard", icon: LayoutDashboard },
  ]},
  { path: "/testes", titulo: "Testes", itens: [
    { slug: "modulos", titulo: "Módulos e Submódulos", icon: FolderTree },
    { slug: "casos", titulo: "Casos de Teste", icon: ListChecks },
    { slug: "ciclos", titulo: "Ciclos de Testes", icon: Repeat },
    { slug: "execucao", titulo: "Execução de Testes", icon: Play },
    { slug: "suites", titulo: "Checklists & Suites", icon: ClipboardCheck },
  ]},
  { path: "/bugs", titulo: "Bugs", itens: [
    { slug: "listagem", titulo: "Listagem & Kanban", icon: Columns3 },
    { slug: "evidencias", titulo: "Evidências & Logs", icon: Paperclip },
  ]},
  { path: "/atividades", titulo: "Atividades", itens: [
    { slug: "minhas", titulo: "Minhas Atividades", icon: ListTodo },
    { slug: "pontos-de-atencao", titulo: "Pontos de Atenção", icon: AlertTriangle },
  ]},
  { path: "/anotacoes", titulo: "Anotações", itens: [
    { slug: "daily", titulo: "Registros de Daily", icon: NotebookPen },
    { slug: "avulsas", titulo: "Anotações Avulsas", icon: StickyNote },
  ]},
  { path: "/documentos", titulo: "Documentos", itens: [
    { slug: "proposta-feature", titulo: "Proposta de nova Feature", icon: FilePlus2 },
    { slug: "termo-liberacao", titulo: "Termo de Liberação Feature", icon: FileCheck2 },
    { slug: "termo-reporte-bug", titulo: "Termo de Reporte Bug", icon: FileWarning },
    { slug: "termo-validacao-bug", titulo: "Termo de Validação Bug", icon: FileSearch },
  ]},
  { path: "/relatorios", titulo: "Relatórios", itens: [
    { slug: "execucao", titulo: "Execução de Testes", icon: BarChart3 },
    { slug: "liberacao", titulo: "Liberação de Versão", icon: Rocket },
  ]},
  { path: "/massa-de-dados", titulo: "Massa de Dados", itens: [
    { slug: "credenciais", titulo: "Usuários e Credenciais", icon: KeyRound },
    { slug: "payloads", titulo: "Payloads & Cenários", icon: Braces },
  ]},
  { path: "/integracoes", titulo: "Integrações e Automação", itens: [
    { slug: "integracao-api", titulo: "Integração via API", icon: Plug },
    { slug: "apis", titulo: "APIs do Sistema", icon: Webhook },
  ]},
  { path: "/extras", titulo: "Extras", itens: [
    { slug: "sistemas", titulo: "Sistemas", icon: Server },
    { slug: "ambientes", titulo: "Ambientes", icon: Globe },
    { slug: "versoes", titulo: "Versões", icon: Tag },
    { slug: "membros", titulo: "Membros do Time", icon: Users },
    { slug: "dispositivos", titulo: "Dispositivos", icon: Smartphone },
    { slug: "configuracoes", titulo: "Configurações", icon: Settings },
  ]},
];
