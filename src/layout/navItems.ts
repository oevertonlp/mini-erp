export interface NavItem {
  to: string;
  label: string;
  icon: string;
}

export const NAV_ITEMS: NavItem[] = [
  { to: "/dashboard", label: "Dashboard", icon: "📊" },
  { to: "/estoque", label: "Estoque", icon: "📦" },
  { to: "/produtos", label: "Produtos", icon: "🧾" },
  { to: "/pcp", label: "PCP", icon: "🏭" },
  { to: "/financeiro", label: "Financeiro", icon: "💰" },
];
