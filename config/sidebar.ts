import { Home, CheckSquare, Cloud, User, Newspaper } from "lucide-react"

export interface SidebarItem {
  title: string
  href: string
  icon: any
  description?: string
}

export const sidebarItems: SidebarItem[] = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: Home,
    description: "Overview and main dashboard"
  },
  {
    title: "Todo List",
    href: "/dashboard/todo",
    icon: CheckSquare,
    description: "Manage your tasks and todos"
  },
 
  {
    title: "News",
    href: "/dashboard/news",
    icon: Newspaper,
    description: "Latest football news"
  },
  {
    title: "Profile",
    href: "/dashboard/profile",
    icon: User,
    description: "Manage your profile settings"
  }
]

export const getSidebarItem = (href: string): SidebarItem | undefined => {
  return sidebarItems.find(item => item.href === href)
}
