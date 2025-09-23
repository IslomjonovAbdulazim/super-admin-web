import { createFileRoute } from '@tanstack/react-router'
import { AuthenticatedLayout } from '@/components/layout/authenticated-layout'

export const Route = createFileRoute('/_authenticated')({
  // beforeLoad: ({ location }) => {
  //   const { user, accessToken } = useAuthStore.getState().auth
  //   
  //   if (!user || !accessToken) {
  //     throw redirect({
  //       to: '/sign-in',
  //       search: {
  //         redirect: location.href,
  //       },
  //     })
  //   }
  // },
  component: AuthenticatedLayout,
})
