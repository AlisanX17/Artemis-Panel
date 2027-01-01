import MyHosts from '@/features/hosts/components/my-hosts'
import MasterHosts from '@/features/hosts/components/master-hosts'
import PageHeader from '@/components/layout/page-header'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useAdmin } from '@/hooks/use-admin'
import { isOwner } from '@/utils/rbac'
import { useTranslation } from 'react-i18next'

/** The owner manages the master hosts; every other admin only names and orders them for themself. */
export default function HostsPage() {
  const { admin } = useAdmin()
  const { t } = useTranslation()

  if (!isOwner(admin))
    return (
      <div className="flex w-full flex-col pb-8">
        <PageHeader title="myHosts.title" description="myHosts.description" />
        <Separator />
        <div className="w-full p-4">
          <MyHosts />
        </div>
      </div>
    )

  return (
    <Tabs defaultValue="master" className="w-full">
      <TabsList className="mx-4 mt-3">
        <TabsTrigger value="master">{t('myHosts.masterTab')}</TabsTrigger>
        <TabsTrigger value="mine">{t('myHosts.title')}</TabsTrigger>
      </TabsList>
      <TabsContent value="master">
        <MasterHosts />
      </TabsContent>
      <TabsContent value="mine" className="p-4">
        <MyHosts />
      </TabsContent>
    </Tabs>
  )
}
