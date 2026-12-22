export interface ModuleDef {
  id: string
  name: string
  description: string
  icon: string
  route: string
  keywords: string[]
}

export const MODULES: ModuleDef[] = [
  { id: 'sharing', name: 'Sharing', description: 'Transfer files instantly', icon: 'send', route: '/sharing', keywords: ['file', 'transfer', 'share', 'device'] },
  { id: 'finance', name: 'Finance', description: 'Track & manage', icon: 'wallet', route: '/finance', keywords: ['money', 'budget', 'expense', 'savings'] },
  { id: 'goals', name: 'Goals', description: 'Build better habits', icon: 'target', route: '/goals', keywords: ['habit', 'milestone', 'progress'] },
  { id: 'monitoring', name: 'Monitoring', description: 'Keep track', icon: 'activity', route: '/monitoring', keywords: ['reminder', 'deadline', 'subscription', 'website'] },
  { id: 'assets', name: 'Assets', description: 'Manage your stuff', icon: 'box', route: '/assets', keywords: ['inventory', 'warranty', 'rental'] },
  { id: 'lifestyle', name: 'Lifestyle', description: 'Daily life tools', icon: 'home', route: '/lifestyle', keywords: ['household', 'chores', 'utilities'] },
  { id: 'developer', name: 'Developer', description: 'Developer utilities', icon: 'code', route: '/developer', keywords: ['network', 'base64', 'hash', 'json'] },
  { id: 'tools', name: 'Tools', description: 'Converters & more', icon: 'wrench', route: '/tools', keywords: ['converter', 'calculator', 'generator'] },
  { id: 'documents', name: 'Documents', description: 'Organise files', icon: 'folder', route: '/documents', keywords: ['docs', 'organise', 'files'] },
  { id: 'overview', name: 'Overview', description: 'See your activity', icon: 'info', route: '/overview', keywords: ['dashboard', 'activity'] },
]
