import { createRootRoute, Outlet } from '@tanstack/react-router'
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools'

import { NotFoundPage } from '@/components/common/not-found-page'

const RootLayout = () => (
  <>
    <Outlet />
    {import.meta.env.DEV && <TanStackRouterDevtools />}
  </>
)

export const Route = createRootRoute({
  component: RootLayout,
  notFoundComponent: NotFoundPage,
})
