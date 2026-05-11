import { useState, useEffect } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import api from '@/lib/axios'
import {
  LayoutDashboard, Users, Calendar, FileText, CreditCard,
  Package, Bell, Settings, LogOut, ChevronLeft, ChevronRight,
  MessageCircle, Stethoscope
} from 'lucide-react'

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/hastalar', icon: Users, label: 'Hastalar' },
  { to: '/randevular', icon: Calendar, label: 'Randevular' },
  { to: '/tedavi', icon: Stethoscope, label: 'Tedavi' },
  { to: '/fatura', icon: CreditCard, label: 'Fatura' },
  { to: '/stok', icon: Package, label: 'Stok' },
  { to: '/whatsapp', icon: MessageCircle, label: 'WhatsApp' },
  { to: '/ayarlar', icon: Settings, label: 'Ayarlar' },
]

export default function Layout() {
  const [collapsed, setCollapsed] = useState(false)
  const [okunmamis, setOkunmamis] = useState(0)
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/bildirim/okunmamis/').then(({ data }) => setOkunmamis(data.okunmamis))
    const interval = setInterval(() => {
      api.get('/bildirim/okunmamis/').then(({ data }) => setOkunmamis(data.okunmamis))
    }, 30000)
    return () => clearInterval(interval)
  }, [])

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className={`${collapsed ? 'w-16' : 'w-60'} bg-white border-r border-gray-200 flex flex-col transition-all duration-200`}>
        {/* Logo */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          {!collapsed && (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <span className="text-white text-sm font-bold">D</span>
              </div>
              <span className="font-semibold text-gray-800">Dental SaaS</span>
            </div>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500"
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors
                ${isActive
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`
              }
            >
              <Icon size={18} className="shrink-0" />
              {!collapsed && <span>{label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* Bottom */}
        <div className="p-3 border-t border-gray-200 space-y-1">
          <NavLink
            to="/bildirimler"
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors relative
              ${isActive ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-100'}`
            }
          >
            <Bell size={18} className="shrink-0" />
            {!collapsed && <span>Bildirimler</span>}
            {okunmamis > 0 && (
              <span className="absolute top-1.5 left-6 w-4 h-4 bg-red-500 rounded-full text-white text-xs flex items-center justify-center">
                {okunmamis > 9 ? '9+' : okunmamis}
              </span>
            )}
          </NavLink>

          {!collapsed && (
            <div className="px-3 py-2">
              <p className="text-xs text-gray-500 truncate">{user?.tam_ad}</p>
              <p className="text-xs text-gray-400 truncate">{user?.email}</p>
            </div>
          )}

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
          >
            <LogOut size={18} className="shrink-0" />
            {!collapsed && <span>Çıkış Yap</span>}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  )
}
