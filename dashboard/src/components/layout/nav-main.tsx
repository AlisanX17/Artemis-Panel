import { ChevronRight, type LucideIcon } from 'lucide-react'

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from '@/components/ui/sidebar'
import { cn } from '@/lib/utils'
import { NavLink, useLocation } from 'react-router'
import { useTranslation } from 'react-i18next'
import type { CSSProperties } from 'react'


const NAV_ACCENTS: Record<string, { hue: number; saturation: number }> = {
  dashboard: { hue: 216, saturation: 46 }, users: { hue: 170, saturation: 42 },
  statistics: { hue: 258, saturation: 42 }, hosts: { hue: 34, saturation: 52 },
  groups: { hue: 325, saturation: 40 }, admins: { hue: 355, saturation: 44 },
  'admin-roles': { hue: 280, saturation: 36 }, 'api-keys': { hue: 18, saturation: 52 },
  nodes: { hue: 196, saturation: 50 }, templates: { hue: 340, saturation: 42 },
  bulk: { hue: 150, saturation: 38 }, settings: { hue: 235, saturation: 40 },
}

function getNavAccent(url: string): CSSProperties {
  const section = url.split(/[?#]/, 1)[0].split('/')[1] || 'dashboard'
  const accent = NAV_ACCENTS[section] ?? NAV_ACCENTS.dashboard
  return { '--nh': accent.hue, '--ns': `${accent.saturation}%` } as CSSProperties
}

export function NavMain({
  items,
}: {
  items: {
    title: string
    url: string
    icon: LucideIcon
    isActive?: boolean
    items?: {
      title: string
      url: string
      icon: LucideIcon
      /** When true, highlight for paths under `url` (e.g. /nodes/cores/123). */
      matchPrefix?: boolean
    }[]
  }[]
}) {
  const location = useLocation()
  const { t } = useTranslation()
  const { setOpenMobile } = useSidebar()

  const handleNavigation = () => {
    setOpenMobile(false)
  }

  return (
    <SidebarGroup className="artemis-nav">
      <SidebarGroupLabel>{t('platform')}</SidebarGroupLabel>
      <SidebarMenu>
        {items.map(item => (
          <Collapsible key={item.title} defaultOpen={item.isActive || location.pathname.startsWith(item.url)}>
            <SidebarMenuItem style={getNavAccent(item.url)}>
              <CollapsibleTrigger asChild>
                <NavLink to={item.url} onClick={handleNavigation}>
                  {({ isActive }) => (
                    <SidebarMenuButton tooltip={t(item.title)} isActive={isActive} className={cn('artemis-nav-btn', isActive && 'is-active')}>
                      <item.icon />
                      <span>{t(item.title)}</span>
                    </SidebarMenuButton>
                  )}
                </NavLink>
              </CollapsibleTrigger>
              {item.items?.length ? (
                <>
                  <CollapsibleTrigger asChild>
                    <SidebarMenuAction className="rtl: data-[state=open]:rotate-90 data-[state=open]:rtl:-rotate-90">
                      <ChevronRight className="rtl:rotate-180" />
                      <span className="sr-only">Toggle</span>
                    </SidebarMenuAction>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <SidebarMenuSub>
                      {item.items?.map(subItem => {
                        const base = subItem.url.replace(/\/$/, '')
                        const subActive = location.pathname === subItem.url || (subItem.matchPrefix && (location.pathname === base || location.pathname.startsWith(`${base}/`)))
                        return (
                          <SidebarMenuSubItem key={subItem.title} style={getNavAccent(subItem.url)}>
                            <SidebarMenuSubButton asChild className={cn('artemis-nav-btn flex h-8 items-center gap-2', subActive && 'is-active')} isActive={subActive}>
                              <NavLink to={subItem.url} end={!subItem.matchPrefix} onClick={handleNavigation}>
                                <subItem.icon />
                                <span>{t(subItem.title)}</span>
                              </NavLink>
                            </SidebarMenuSubButton>
                          </SidebarMenuSubItem>
                        )
                      })}
                    </SidebarMenuSub>
                  </CollapsibleContent>
                </>
              ) : null}
            </SidebarMenuItem>
          </Collapsible>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  )
}
