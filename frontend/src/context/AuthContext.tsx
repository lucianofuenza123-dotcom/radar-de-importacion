
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'

import api from '../services/api'

interface Usuario {
  id: number
  nombre: string
  email: string
  rol: 'admin' | 'usuario'
  activo: boolean
}

interface AuthContextType {
  usuario: Usuario | null
  token: string | null
  cargandoSesion: boolean
  iniciarSesion: (email: string, password: string) => Promise<void>
  cerrarSesion: () => void
  registrarUsuario: (
    nombre: string,
    email: string,
    password: string
  ) => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(
    () => localStorage.getItem('token')
  )

  const [usuario, setUsuario] = useState<Usuario | null>(null)
  const [cargandoSesion, setCargandoSesion] = useState(true)

  useEffect(() => {
    async function recuperarSesion() {
      if (!token) {
        setCargandoSesion(false)
        return
      }

      try {
        const respuesta = await api.get<Usuario>('/autenticacion/perfil')
        setUsuario(respuesta.data)
      } catch {
        localStorage.removeItem('token')
        setToken(null)
        setUsuario(null)
      } finally {
        setCargandoSesion(false)
      }
    }

    recuperarSesion()
  }, [token])

  async function iniciarSesion(email: string, password: string) {
    const respuesta = await api.post('/autenticacion/login', {
      email,
      password,
    })

    const nuevoToken = respuesta.data.access_token

    localStorage.setItem('token', nuevoToken)
    setUsuario(respuesta.data.usuario)
    setToken(nuevoToken)
  }

  function cerrarSesion() {
    localStorage.removeItem('token')
    setToken(null)
    setUsuario(null)
  }

  async function registrarUsuario(
    nombre: string,
    email: string,
    password: string
  ) {
    await api.post('/autenticacion/registro', {
      nombre,
      email,
      password,
    })
  }

  return (
    <AuthContext.Provider
      value={{
        usuario,
        token,
        cargandoSesion,
        iniciarSesion,
        cerrarSesion,
        registrarUsuario,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const contexto = useContext(AuthContext)

  if (!contexto) {
    throw new Error('useAuth debe utilizarse dentro de AuthProvider')
  }

  return contexto
}
