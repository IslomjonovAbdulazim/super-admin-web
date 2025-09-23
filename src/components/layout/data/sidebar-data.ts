import {
  Command,
  Building2,
  BookOpen,
  GraduationCap,
  Type,
  Users,
} from 'lucide-react'
import { type SidebarData } from '../types'

export const sidebarData: SidebarData = {
  user: {
    name: 'satnaing',
    email: 'satnaingdev@gmail.com',
    avatar: '/avatars/shadcn.jpg',
  },
  teams: [
    {
      name: 'Edu Tizim Admin',
      logo: Command,
      plan: 'Super Admin',
    },
  ],
  navGroups: [
    {
      title: 'General',
      items: [
        {
          title: 'Learning Centers',
          url: '/learning-centers',
          icon: Building2,
        },
        {
          title: 'Content Management',
          icon: BookOpen,
          items: [
            {
              title: 'Courses',
              url: '/content/courses',
              icon: GraduationCap,
            },
            {
              title: 'Lessons',
              url: '/content/lessons',
              icon: BookOpen,
            },
            {
              title: 'Words',
              url: '/content/words',
              icon: Type,
            },
          ],
        },
        {
          title: 'User Management',
          url: '/user-management',
          icon: Users,
        },
      ],
    },
  ],
}
