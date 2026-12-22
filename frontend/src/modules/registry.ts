export interface ModuleDef {
  id: string
  name: string
  description: string
  icon: string
  route: string
  keywords: string[]
}

export const MODULES: ModuleDef[] = [
  { id: 'overview', name: 'Overview', description: 'Personal dashboard and recent activity.', icon: 'info', route: '/overview', keywords: ['dashboard', 'activity', 'home'] },
  { id: 'finance', name: 'Finance', description: 'Expenses, budgets, lending, borrowing and savings.', icon: 'download', route: '/finance', keywords: ['money', 'budget', 'expense', 'savings'] },
  { id: 'goals', name: 'Goals', description: 'Habits, milestones and progress tracking.', icon: 'check', route: '/goals', keywords: ['habit', 'milestone', 'progress'] },
  { id: 'monitoring', name: 'Monitoring', description: 'Websites, subscriptions, renewals and deadlines.', icon: 'clock', route: '/monitoring', keywords: ['reminder', 'deadline', 'subscription', 'website'] },
  { id: 'assets', name: 'Assets', description: 'Personal inventory, warranties, rentals and borrowed items.', icon: 'folder', route: '/assets', keywords: ['inventory', 'warranty', 'rental'] },
  { id: 'lifestyle', name: 'Lifestyle', description: 'Household management and everyday utilities.', icon: 'device-desktop', route: '/lifestyle', keywords: ['household', 'chores', 'utilities'] },
  { id: 'developer', name: 'Developer', description: 'Technical and networking utilities.', icon: 'settings', route: '/developer', keywords: ['network', 'base64', 'hash', 'json'] },
  { id: 'tools', name: 'Tools', description: 'Converters, calculators, generators and miscellaneous utilities.', icon: 'search', route: '/tools', keywords: ['converter', 'calculator', 'generator'] },
  { id: 'documents', name: 'Documents', description: 'Document organisation and file utilities.', icon: 'file', route: '/documents', keywords: ['docs', 'organise', 'files'] },
  { id: 'sharing', name: 'Sharing', description: 'High-speed, private, cross-platform device-to-device communication.', icon: 'send', route: '/sharing', keywords: ['file', 'transfer', 'share', 'device'] },
]
