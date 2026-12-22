export interface ModuleDef {
  id: string
  name: string
  description: string
  icon: string
  route: string
  keywords: string[]
}

export const MODULES: ModuleDef[] = [
  { id: 'sharing', name: 'Sharing', description: 'Transfer files instantly between your devices.', icon: 'send', route: '/sharing', keywords: ['file', 'transfer', 'share', 'device'] },
  { id: 'finance', name: 'Finance', description: 'Track expenses, budgets, debts and savings.', icon: 'wallet', route: '/finance', keywords: ['money', 'budget', 'expense', 'savings'] },
]
