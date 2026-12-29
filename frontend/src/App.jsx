import React, { useEffect, useState } from 'react';
import { MODULES } from './data/navigation';
import Sidebar from './components/Sidebar';
import TopHeader from './components/TopHeader';
import ModulePlaceholder from './components/ModulePlaceholder';
import MembrosTimePage from './pages/MembrosTimePage';
import AmbientesPage from './pages/AmbientesPage';
import SistemasPage from './pages/SistemasPage';
import VersoesPage from './pages/VersoesPage';
import DispositivosPage from './pages/DispositivosPage';
import ConfiguracoesPage from './pages/ConfiguracoesPage';
import PontosAtencaoPage from './pages/PontosAtencaoPage';
import MinhasAtividadesPage from './pages/MinhasAtividadesPage';
import AnotacoesAvulsasPage from './pages/AnotacoesAvulsasPage';
import RegistrosDailyPage from './pages/RegistrosDailyPage';
import ModulosSubmodulosPage from './pages/ModulosSubmodulosPage';
import CasosTestePage from './pages/CasosTestePage';
import CiclosTestePage from './pages/CiclosTestePage';

export default function App() {
  const [collapsed, setCollapsed] = useState(false);
  const [expandedModules, setExpandedModules] = useState({ inicio: true, extras: true });
  const [activeRoute, setActiveRoute] = useState({
    moduleId: MODULES[0].id,
    moduleLabel: MODULES[0].label,
    itemId: MODULES[0].items[0].id,
    itemLabel: MODULES[0].items[0].label,
  });
  const [filters, setFilters] = useState({
    sistema_id: 'all',
    versao_id: 'all',
    ambiente_id: 'all',
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [backendStatus, setBackendStatus] = useState('Verificando...');

  useEffect(() => {
    fetch('/api/health')
      .then((res) => res.json())
      .then((data) => setBackendStatus(data.status || 'UP'))
      .catch(() => setBackendStatus('Offline'));
  }, []);

  const handleToggleModule = (moduleId) => {
    setExpandedModules((prev) => ({
      ...prev,
      [moduleId]: !prev[moduleId],
    }));
  };

  const handleExpandAll = () => {
    const next = {};
    MODULES.forEach((m) => {
      next[m.id] = true;
    });
    setExpandedModules(next);
  };

  const handleCollapseAll = () => {
    setExpandedModules({});
  };

  const handleSelectRoute = (mod, item) => {
    setActiveRoute({
      moduleId: mod.id,
      moduleLabel: mod.label,
      itemId: item.id,
      itemLabel: item.label,
    });
    setExpandedModules((prev) => ({ ...prev, [mod.id]: true }));
  };

  const handleQuickAction = (targetItemId) => {
    for (const mod of MODULES) {
      const found = mod.items.find((item) => item.id === targetItemId);
      if (found) {
        handleSelectRoute(mod, found);
        break;
      }
    }
  };

  const handleNavigateShortcut = (targetItemId, sistemaId) => {
    if (sistemaId && sistemaId !== 'all') {
      setFilters((prev) => ({ ...prev, sistema_id: String(sistemaId) }));
    }
    handleQuickAction(targetItemId);
  };

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const renderContent = () => {
    if (activeRoute.itemId === 'membros-time') {
      return <MembrosTimePage />;
    }
    if (activeRoute.itemId === 'ambientes') {
      return <AmbientesPage />;
    }
    if (activeRoute.itemId === 'sistemas') {
      return <SistemasPage onNavigateShortcut={handleNavigateShortcut} />;
    }
    if (activeRoute.itemId === 'versoes') {
      return (
        <VersoesPage
          filters={filters}
          searchQuery={searchQuery}
          onNavigateShortcut={handleNavigateShortcut}
        />
      );
    }
    if (activeRoute.itemId === 'dispositivos') {
      return (
        <DispositivosPage
          filters={filters}
          searchQuery={searchQuery}
          onNavigateShortcut={handleNavigateShortcut}
        />
      );
    }
    if (activeRoute.itemId === 'configuracoes') {
      return (
        <ConfiguracoesPage
          filters={filters}
          searchQuery={searchQuery}
          onNavigateShortcut={handleNavigateShortcut}
        />
      );
    }
    if (activeRoute.itemId === 'pontos-atencao') {
      return <PontosAtencaoPage filters={filters} />;
    }
    if (activeRoute.itemId === 'minhas-atividades') {
      return (
        <MinhasAtividadesPage
          filters={filters}
          searchQuery={searchQuery}
          onNavigateShortcut={handleNavigateShortcut}
        />
      );
    }
    if (activeRoute.itemId === 'anotacoes-avulsas') {
      return <AnotacoesAvulsasPage filters={filters} searchQuery={searchQuery} />;
    }
    if (activeRoute.itemId === 'registros-daily') {
      return <RegistrosDailyPage filters={filters} />;
    }
    if (activeRoute.itemId === 'modulos-submodulos') {
      return <ModulosSubmodulosPage filters={filters} />;
    }
    if (activeRoute.itemId === 'casos-testes' || activeRoute.itemId === 'casos-de-teste') {
      return <CasosTestePage filters={filters} searchQuery={searchQuery} />;
    }
    if (activeRoute.itemId === 'ciclos-testes') {
      return <CiclosTestePage filters={filters} searchQuery={searchQuery} />;
    }
    return <ModulePlaceholder activeRoute={activeRoute} backendStatus={backendStatus} />;
  };

  return (
    <div className="min-h-screen bg-[#1A1A1A] text-[#F5F5F5]">
      <Sidebar
        modules={MODULES}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((prev) => !prev)}
        expandedModules={expandedModules}
        onToggleModule={handleToggleModule}
        onExpandAll={handleExpandAll}
        onCollapseAll={handleCollapseAll}
        activeRoute={activeRoute}
        onSelectRoute={handleSelectRoute}
      />

      <TopHeader
        collapsed={collapsed}
        activeRoute={activeRoute}
        filters={filters}
        onFilterChange={handleFilterChange}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onQuickAction={handleQuickAction}
      />

      <main
        className={`min-h-screen pt-16 transition-all duration-300 ${
          collapsed ? 'pl-[72px]' : 'pl-[280px]'
        }`}
      >
        <div className="p-6">{renderContent()}</div>
      </main>
    </div>
  );
}