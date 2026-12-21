import { Navigate, Route, Routes } from "react-router-dom";
import { AppLayout } from "../layouts/AppLayout";
import { ModuloPlaceholder } from "../pages/ModuloPlaceholder";
import { AnotacoesAvulsasPage } from "../pages/anotacoes/AnotacoesAvulsasPage";
import { AmbientesPage } from "../pages/extras/AmbientesPage";
import { MembrosPage } from "../pages/extras/MembrosPage";
import { SistemasPage } from "../pages/extras/SistemasPage";
import { VersoesPage } from "../pages/extras/VersoesPage";
import { MODULOS } from "./modules";

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Navigate to="/inicio/dashboard" replace />} />

        {/* Telas implementadas (mais específicas que o placeholder do módulo) */}
        <Route path="/extras/sistemas" element={<SistemasPage />} />
        <Route path="/extras/versoes" element={<VersoesPage />} />
        <Route path="/extras/membros" element={<MembrosPage />} />
        <Route path="/extras/ambientes" element={<AmbientesPage />} />
        <Route path="/anotacoes/avulsas" element={<AnotacoesAvulsasPage />} />

        {MODULOS.map((m) => (
          <Route key={m.path} path={`${m.path}/*`} element={<ModuloPlaceholder />} />
        ))}
        <Route path="*" element={<Navigate to="/inicio/dashboard" replace />} />
      </Route>
    </Routes>
  );
}
