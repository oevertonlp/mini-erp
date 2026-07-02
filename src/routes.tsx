import { Navigate, Route, Routes } from "react-router-dom";
import { RequireAuth } from "@/auth/RequireAuth";
import { LoginPage } from "@/auth/LoginPage";
import { SignupPage } from "@/auth/SignupPage";
import { CompleteSignupPage } from "@/auth/CompleteSignupPage";
import { AppShell } from "@/layout/AppShell";
import { DashboardPage } from "@/features/dashboard/DashboardPage";
import { EstoquePage } from "@/features/estoque/EstoquePage";
import { ProdutosPage } from "@/features/produtos/ProdutosPage";
import { ProductFormPage } from "@/features/produtos/ProductFormPage";
import { PCPPage } from "@/features/pcp/PCPPage";
import { FinanceiroPage } from "@/features/financeiro/FinanceiroPage";

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/cadastro" element={<SignupPage />} />
      <Route path="/completar-cadastro" element={<CompleteSignupPage />} />

      <Route element={<RequireAuth />}>
        <Route element={<AppShell />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/estoque" element={<EstoquePage />} />
          <Route path="/produtos" element={<ProdutosPage />} />
          <Route path="/produtos/novo" element={<ProductFormPage />} />
          <Route path="/produtos/:produtoId" element={<ProductFormPage />} />
          <Route path="/pcp" element={<PCPPage />} />
          <Route path="/financeiro" element={<FinanceiroPage />} />
        </Route>
      </Route>

      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
