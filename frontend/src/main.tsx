
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { AuthProvider } from './context/AuthContext'
import ControlAcceso from './components/ControlAcceso'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <ControlAcceso />
    </AuthProvider>
  </StrictMode>,
)
