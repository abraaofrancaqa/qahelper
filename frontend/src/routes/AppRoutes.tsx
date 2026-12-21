import { Navigate, Route, Routes } from "react-router-dom";
import { AppLayout } from "../layouts/AppLayout";
import { ModuloPlaceholder } from "../pages/ModuloPlaceholder";
import { MODULOS } from "./modules";

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Navigate to="/inicio/dashboard" replace />} />
        {MODULOS.map((m) => (
          <Route key={m.path} path={`${m.path}/*`} element={<ModuloPlaceholder />} />
        ))}
        <Route path="*" element={<Navigate to="/inicio/dashboard" replace />} />
      </Route>
    </Routes>
  );
}
