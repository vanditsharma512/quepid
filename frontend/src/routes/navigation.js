import {
  LayoutDashboard, Ticket, CalendarDays, Bell, History, User, Settings, ListOrdered, UserPlus, Boxes,
  Building, Network, Layers, SlidersHorizontal, Users, QrCode, BarChart3, ShieldCheck, Tags, PlusCircle,
} from 'lucide-react'

export const NAV = {
  customer: {
    label: 'Customer',
    base: '/app',
    primaryAction: { label: 'Join a queue', to: '/app/join', icon: PlusCircle },
    items: [
      { to: '/app', label: 'Overview', icon: LayoutDashboard, end: true },
      { to: '/app/tokens', label: 'My Active Tokens', icon: Ticket },
      { to: '/app/appointments', label: 'Appointments', icon: CalendarDays },
      { to: '/app/notifications', label: 'Notifications', icon: Bell },
      { to: '/app/history', label: 'Visit History', icon: History },
      { to: '/app/profile', label: 'Profile', icon: User },
      { to: '/app/settings', label: 'Settings', icon: Settings },
    ],
  },
  staff: {
    label: 'Staff',
    base: '/staff',
    items: [
      { to: '/staff', label: 'Overview', icon: LayoutDashboard, end: true },
      { to: '/staff/queue', label: 'Live Queue', icon: ListOrdered },
      { to: '/staff/walk-in', label: 'Walk-in Registration', icon: UserPlus },
      { to: '/staff/appointments', label: 'Appointments', icon: CalendarDays },
      { to: '/staff/resources', label: 'Resources', icon: Boxes },
      { to: '/staff/history', label: 'Service History', icon: History },
      { to: '/staff/settings', label: 'Settings', icon: Settings },
    ],
  },
  admin: {
    label: 'Organization admin',
    base: '/admin',
    items: [
      { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
      { to: '/admin/branches', label: 'Branch Management', icon: Building },
      { to: '/admin/departments', label: 'Departments', icon: Network },
      { to: '/admin/services', label: 'Services', icon: Layers },
      { to: '/admin/queues', label: 'Queue Configuration', icon: SlidersHorizontal },
      { to: '/admin/resources', label: 'Resource Management', icon: Boxes },
      { to: '/admin/staff', label: 'Staff Management', icon: Users },
      { to: '/admin/appointments', label: 'Appointments', icon: CalendarDays },
      { to: '/admin/qr', label: 'QR Codes', icon: QrCode },
      { to: '/admin/notifications', label: 'Notifications', icon: Bell },
      { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
      { to: '/admin/settings', label: 'Settings', icon: Settings },
    ],
  },
  superadmin: {
    label: 'Platform',
    base: '/platform',
    items: [
      { to: '/platform', label: 'Overview', icon: LayoutDashboard, end: true },
      { to: '/platform/organizations', label: 'Organization Approvals', icon: ShieldCheck },
      { to: '/platform/categories', label: 'Categories', icon: Tags },
    ],
  },
}
