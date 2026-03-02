import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'
import LeftSidebar from './LeftSidebar'
import RightSidebar from './RightSidebar'

export default function MainLayout() {
  return (
    <div className="min-h-screen bg-bg z-0">
      <Navbar />
      <div className="flex relative">
        <LeftSidebar />
        <main className="flex-1 border-x border-border bg-surface min-h-[calc(100vh-60px)]">
          <Outlet />
        </main>
        <RightSidebar />
      </div>
    </div>
  )
}