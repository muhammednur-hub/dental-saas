import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import Layout from '@/components/Layout'
import ProtectedRoute from '@/components/ProtectedRoute'
import Login from '@/pages/Login'
import Dashboard from '@/pages/Dashboard'
import Hastalar from '@/pages/Hastalar'
import HastaDetay from '@/pages/HastaDetay'
import HastaForm from '@/pages/HastaForm'
import Randevular from '@/pages/Randevular'
import WhatsApp from '@/pages/WhatsApp'
import Bildirimler from '@/pages/Bildirimler'
import Fatura from '@/pages/Fatura'
import Stok from '@/pages/Stok'
import Tedavi from '@/pages/Tedavi'
import Ayarlar from '@/pages/Ayarlar'

const qc = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30 * 1000,
      retry: 1,
    },
  },
})

function ComingSoon({ title }) {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-3 text-gray-400 py-24">
      <div className="text-5xl">🚧</div>
      <h2 className="text-lg font-semibold text-gray-600">{title}</h2>
      <p className="text-sm">Bu sayfa yakında aktif olacak.</p>
    </div>
  )
}

export default function App() {
  return (
    <QueryClientProvider client={qc}>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          {/* Protected */}
          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/hastalar" element={<Hastalar />} />
              <Route path="/hastalar/yeni" element={<HastaForm />} />
              <Route path="/hastalar/:id" element={<HastaDetay />} />
              <Route path="/hastalar/:id/duzenle" element={<HastaForm />} />
              <Route path="/randevular" element={<Randevular />} />
              <Route path="/whatsapp" element={<WhatsApp />} />
              <Route path="/bildirimler" element={<Bildirimler />} />
              <Route path="/tedavi" element={<Tedavi />} />
              <Route path="/fatura" element={<Fatura />} />
              <Route path="/stok" element={<Stok />} />
              <Route path="/ayarlar" element={<Ayarlar />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  )
}
