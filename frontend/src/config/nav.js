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
  Presentation,
} from "lucide-react";

export const startupNav = [
  { label: "Dashboard", path: "/startup", icon: LayoutDashboard, end: true },
  { label: "Angel X Cohort", path: "/startup/cohort", icon: Layers },
  { label: "Events & Sessions", path: "/startup/events", icon: CalendarDays },
  { label: "Investments", path: "/startup/investments", icon: Wallet },
  { label: "Opportunities", path: "/startup/opportunities", icon: Handshake },
  { label: "Documents", path: "/startup/documents", icon: FileText },
  { label: "Pitch Submissions", path: "/startup/pitches", icon: Presentation },
  { label: "Inquiries", path: "/startup/inquiries", icon: MessageCircleQuestion },
  { label: "Introductions", path: "/startup/introductions", icon: Handshake },
  { label: "Application Review", path: "/startup/evaluation", icon: ClipboardCheck },
];

export const investorNav = [
  { label: "Dashboard", path: "/investor", icon: LayoutDashboard, end: true },
  { label: "TRACE Startup Network", path: "/investor/startups", icon: Building2 },
  { label: "Events & Sessions", path: "/investor/events", icon: CalendarDays },
  { label: "Investment History", path: "/investor/investments", icon: History },
  { label: "Opportunities", path: "/investor/opportunities", icon: Handshake },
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
