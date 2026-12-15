import {
  Activity,
  FileText,
  FolderKanban,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  Search,
  Settings,
  Tags,
  Users,
  Wrench,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  /** Permission required to see this item. Omit for items every signed-in user can open. */
  permission?: string;
  /** Match on the exact path, not as a prefix. */
  exact?: boolean;
}

export const NAV_ITEMS: NavItem[] = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard, exact: true },
  { label: "Blogs", href: "/admin/blogs", icon: FileText },
  { label: "Portfolio", href: "/admin/portfolio", icon: FolderKanban },
  { label: "Media Library", href: "/admin/media", icon: ImageIcon },
  { label: "Categories", href: "/admin/categories", icon: Layers },
  { label: "Tags", href: "/admin/tags", icon: Tags },
  { label: "Services", href: "/admin/services", icon: Wrench, permission: "services:manage" },
  { label: "SEO Management", href: "/admin/seo", icon: Search, permission: "seo:manage" },
  { label: "Users", href: "/admin/users", icon: Users, permission: "users:manage" },
  { label: "Activity", href: "/admin/activity", icon: Activity, permission: "activity:read" },
  { label: "Settings", href: "/admin/settings", icon: Settings, permission: "settings:manage" },
];

/** Readable labels for breadcrumb segments. */
export const SEGMENT_LABELS: Record<string, string> = {
  admin: "Admin",
  blogs: "Blogs",
  portfolio: "Portfolio",
  media: "Media Library",
  categories: "Categories",
  tags: "Tags",
  services: "Services",
  seo: "SEO Management",
  users: "Users",
  activity: "Activity",
  settings: "Settings",
  profile: "Profile",
  new: "New",
  edit: "Edit",
  preview: "Preview",
};
