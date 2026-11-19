import {
  LayoutDashboard,
  Layers,
  CalendarDays,
  Users,
  Building2,
  Wallet,
  FileText,
  MessageCircleQuestion,
  ClipboardCheck,
  Handshake,
  BarChart3,
  History,
} from "lucide-react";

export const startupNav = [
  { label: "Dashboard", path: "/startup", icon: LayoutDashboard, end: true },
  { label: "Angel X Cohort", path: "/startup/cohort", icon: Layers },
  { label: "Events & Sessions", path: "/startup/events", icon: CalendarDays },
  { label: "Investor Network", path: "/startup/investors", icon: Users },
  { label: "Documents", path: "/startup/documents", icon: FileText },
  { label: "Inquiries", path: "/startup/inquiries", icon: MessageCircleQuestion },
];

export const investorNav = [
  { label: "Dashboard", path: "/investor", icon: LayoutDashboard, end: true },
  { label: "Startups", path: "/investor/startups", icon: Building2 },
  { label: "Investor Network", path: "/investor/network", icon: Users },
  { label: "Events & Sessions", path: "/investor/events", icon: CalendarDays },
  { label: "Investment History", path: "/investor/investments", icon: History },
  { label: "Documents", path: "/investor/documents", icon: FileText },
  { label: "Connection Requests", path: "/investor/connections", icon: Handshake },
  { label: "Inquiries", path: "/investor/inquiries", icon: MessageCircleQuestion },
];

export const adminNav = [
  { label: "Dashboard", path: "/admin", icon: LayoutDashboard, end: true },
  { label: "Applications", path: "/admin/applications", icon: ClipboardCheck },
  { label: "Startups", path: "/admin/startups", icon: Building2 },
  { label: "Investors", path: "/admin/investors", icon: Users },
  { label: "Cohorts", path: "/admin/cohorts", icon: Layers },
  { label: "Events", path: "/admin/events", icon: CalendarDays },
  { label: "Connection Requests", path: "/admin/connections", icon: Handshake },
  { label: "Inquiries", path: "/admin/inquiries", icon: MessageCircleQuestion },
  { label: "Investments", path: "/admin/investments", icon: Wallet },
  { label: "Documents", path: "/admin/documents", icon: FileText },
  { label: "Reports", path: "/admin/reports", icon: BarChart3 },
  { label: "Admin Activity", path: "/admin/activity", icon: History },
];
