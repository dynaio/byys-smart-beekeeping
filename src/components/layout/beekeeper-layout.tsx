import {
  LayoutDashboard,
  Map,
  Boxes,
  Activity,
  Bell,
  FileBarChart,
  UserCircle,
  Settings,
} from "lucide-react";
import { DashboardLayout, type NavItem } from "@/components/layout/dashboard-layout";
import { useTranslation } from "react-i18next";

const navItems: NavItem[] = [
  { to: "/beekeeper", labelKey: "beekeeper.overview", icon: LayoutDashboard, end: true },
  { to: "/beekeeper/apiaries", labelKey: "beekeeper.apiaries", icon: Map },
  { to: "/beekeeper/hives", labelKey: "beekeeper.hives", icon: Boxes },
  { to: "/beekeeper/monitoring", labelKey: "beekeeper.monitoring", icon: Activity },
  { to: "/beekeeper/alerts", labelKey: "beekeeper.alerts", icon: Bell },
  { to: "/beekeeper/reports", labelKey: "beekeeper.reports", icon: FileBarChart },
  { to: "/beekeeper/profile", labelKey: "beekeeper.profile", icon: UserCircle },
  { to: "/beekeeper/settings", labelKey: "beekeeper.settings", icon: Settings },
];

export function BeekeeperLayout() {
  const { t } = useTranslation();
  return (
    <DashboardLayout
      navItems={navItems}
      brandTitleKey="beekeeper.title"
      accentBadge={{ label: "Beekeeper", variant: "default" }}
    />
  );
}
