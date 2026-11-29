import {
  LayoutDashboard,
  Users,
  FileText,
  HelpCircle,
  Inbox,
  Mail,
  Image as ImageIcon,
  Settings,
  ScrollText,
  UserCircle,
} from "lucide-react";
import { DashboardLayout, type NavItem } from "@/components/layout/dashboard-layout";
import { useTranslation } from "react-i18next";

const navItems: NavItem[] = [
  { to: "/admin", labelKey: "admin.overview", icon: LayoutDashboard, end: true },
  { to: "/admin/beekeepers", labelKey: "admin.beekeepers", icon: Users },
  { to: "/admin/cms", labelKey: "admin.cms", icon: FileText },
  { to: "/admin/faqs", labelKey: "admin.faq", icon: HelpCircle },
  { to: "/admin/messages", labelKey: "admin.messages", icon: Inbox },
  { to: "/admin/newsletter", labelKey: "admin.newsletter", icon: Mail },
  { to: "/admin/media", labelKey: "admin.media", icon: ImageIcon },
  { to: "/admin/settings", labelKey: "admin.settings", icon: Settings },
  { to: "/admin/audit", labelKey: "admin.audit", icon: ScrollText },
  { to: "/admin/profile", labelKey: "admin.profile", icon: UserCircle },
];

export function AdminLayout() {
  const { t } = useTranslation();
  return (
    <DashboardLayout
      navItems={navItems}
      brandTitleKey="admin.title"
      accentBadge={{ label: "Admin", variant: "honey" }}
    />
  );
}
