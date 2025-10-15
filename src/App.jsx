import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import { Button } from '@/components/ui/button'
import SignalixDashboardShell from './pages/SignalixDashboardShell'
import SignalixAdsDashboardMockup from './pages/SignalixAdsDashboardMockup'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

function App() {


  return (
    <div>
      <Tabs defaultValue="account">
        <TabsList>
          <TabsTrigger value="account">Signalix Ads Dashboard Mockup</TabsTrigger>
          <TabsTrigger value="password">Signalix Dashboard Shell</TabsTrigger>
        </TabsList>
        <TabsContent value="account">
          <SignalixAdsDashboardMockup />
        </TabsContent>
        <TabsContent value="password">
          <SignalixDashboardShell />
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default App
