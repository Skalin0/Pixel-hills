import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import Home from './pages/Home'
import Chemistry from './pages/Chemistry/Chemistry'
import Biology from './pages/Biology/Biology'
import Physics from './pages/Physics/Physics'
import Geography from './pages/Geography/Geography'
import Plans from './pages/Plans/Plans'
import Login from './pages/Auth/Login'
import Dashboard from './pages/Dashboard/Dashboard'

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/chemistry" element={<Chemistry />} />
        <Route path="/biology" element={<Biology />} />
        <Route path="/physics" element={<Physics />} />
        <Route path="/geography" element={<Geography />} />
        <Route path="/plans" element={<Plans />} />
        <Route path="/login" element={<Login />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
      </Routes>
    </Layout>
  )
}
