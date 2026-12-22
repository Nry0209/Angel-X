import {
  Home,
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
  Presentation,
} from "lucide-react";

export const startupNav = [
  { label: "Home", path: "/startup", icon: Home, end: true },
  { label: "Angel X Cohort", path: "/startup/cohort", icon: Layers },
  { label: "Curated Startups", path: "/startup/curated-startups", icon: Building2 },
  { label: "Investment", path: "/startup/investments", icon: Wallet, children: [
    { label: "Investment Overview", path: "/startup/investments", icon: Wallet, end: true },
    { label: "Documents", path: "/startup/documents", icon: FileText },
  ] },
];

export const investorNav = [
  { label: "Home", path: "/investor", icon: Home, end: true },
  { label: "Angel X Cohort", path: "/investor/startups", icon: Layers },
  { label: "Investment", path: "/investor/investments", icon: Wallet, children: [
    { label: "Investment Overview", path: "/investor/investments", icon: History, end: true },
    { label: "Documents", path: "/investor/documents", icon: FileText },
    { label: "Connection Requests", path: "/investor/connections", icon: Handshake },
  ] },
];

export const adminNav = [
  { label: "Dashboard", path: "/admin", icon: LayoutDashboard, end: true },
  { label: "Applications", path: "/admin/applications", icon: ClipboardCheck },
  { label: "Startups", path: "/admin/startups", icon: Building2 },
  { label: "Angels", path: "/admin/investors", icon: Users },
  { label: "Cohorts", path: "/admin/cohorts", icon: Layers },
  { label: "Events", path: "/admin/events", icon: CalendarDays },
  { label: "Connection Requests", path: "/admin/connections", icon: Handshake },
  { label: "Startup Evaluations", path: "/admin/evaluations", icon: ClipboardCheck },
  { label: "Pitch Submissions", path: "/admin/pitches", icon: Presentation },
  { label: "Inquiries", path: "/admin/inquiries", icon: MessageCircleQuestion },
  { label: "Investments", path: "/admin/investments", icon: Wallet },
  { label: "Investment Pipeline", path: "/admin/opportunities", icon: Handshake },
  { label: "Documents", path: "/admin/documents", icon: FileText },
  { label: "Notifications", path: "/admin/notifications", icon: MessageCircleQuestion },
  { label: "Reports", path: "/admin/reports", icon: BarChart3 },
  { label: "Admin Activity", path: "/admin/activity", icon: History },
  { label: "Settings", path: "/admin/settings", icon: Users },
];
