import { Footer } from '@/components/layout/footer'
import { AppSidebar } from '@/components/layout/sidebar'
import PageTransition from '@/components/layout/page-transition'
import RouteGuard from '@/components/layout/route-guard'
import { TopLoadingBar } from '@/components/layout/top-loading-bar'
import { VersionUpdateBanner } from '@/components/layout/version-update-banner'
import DonationPopup from '@/components/common/donation-popup'
import TopbarAd from '@/components/common/topbar-ad'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { getCurrentAdmin } from '@/service/api'
import { isAuthenticationError } from '@/utils/error-utils'
import { useEffect, useLayoutEffect } from 'react'
import { Outlet, useLocation } from 'react-router'
import { CommandPalette } from '@/components/layout/command-palette'

export const clientLoader = async (): Promise<any> => {
  try {
    const response = await getCurrentAdmin()
    return response
  } catch (error) {
    if (isAuthenticationError(error)) {
      throw Response.redirect('/login')
    }

    throw error
  }
}

export default function DashboardLayout() {
  const { pathname } = useLocation()
  useLayoutEffect(() => {
    document.documentElement.dataset.section = pathname.split('/')[1] || 'dashboard'
    return () => {
      delete document.documentElement.dataset.section
    }
  }, [pathname])

  useEffect(() => {
    const root = document.documentElement
    let frame = 0

    const updateVisualViewport = () => {
      window.cancelAnimationFrame(frame)
      frame = window.requestAnimationFrame(() => {
        const viewport = window.visualViewport
        // Horizontal layout stays anchored to the layout viewport. VisualViewport width
        // can shrink when Samsung/Android opens the keyboard or changes page scale.
        // While pinch-zoomed, following the visual viewport makes open dialogs jump and shrink.
        const zoomed = (viewport?.scale ?? 1) > 1.01
        const height = zoomed ? window.innerHeight : (viewport?.height ?? window.innerHeight)
        root.style.setProperty('--artemis-vv-height', `${Math.round(height)}px`)
        root.style.setProperty('--artemis-vv-offset-top', `${Math.round(zoomed ? 0 : (viewport?.offsetTop ?? 0))}px`)
      })
    }

    const viewport = window.visualViewport
    updateVisualViewport()
    window.addEventListener('resize', updateVisualViewport, { passive: true })
    viewport?.addEventListener('resize', updateVisualViewport, { passive: true })
    viewport?.addEventListener('scroll', updateVisualViewport, { passive: true })
    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('resize', updateVisualViewport)
      viewport?.removeEventListener('resize', updateVisualViewport)
      viewport?.removeEventListener('scroll', updateVisualViewport)
      root.style.removeProperty('--artemis-vv-height')
      root.style.removeProperty('--artemis-vv-offset-top')
    }
  }, [])


  return (
    <SidebarProvider>
      <RouteGuard>
        <TopLoadingBar />
        <DonationPopup />
        <CommandPalette />
        <div className="flex w-full flex-col lg:flex-row">
          <AppSidebar />
          <SidebarInset className="dashboard-scroll scroll-smooth">
            <TopbarAd />
            <VersionUpdateBanner />
            <div className="flex min-h-0 w-full flex-1 flex-col justify-between gap-y-4">
              <PageTransition duration={250} className="flex min-h-0 flex-1 flex-col">
                <Outlet />
              </PageTransition>
              <Footer />
            </div>
          </SidebarInset>
        </div>
      </RouteGuard>
    </SidebarProvider>
  )
}
