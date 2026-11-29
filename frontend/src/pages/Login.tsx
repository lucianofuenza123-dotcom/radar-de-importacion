
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'

interface LoginProps {
  onIrARegistro: () => void
}

export default function Login({ onIrARegistro }: LoginProps) {
  const { iniciarSesion } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)

  async function manejarLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    setCargando(true)

    try {
      await iniciarSesion(email, password)
    } catch (error: any) {
      setError(
        error.response?.data?.detail ||
        'No se pudo iniciar sesión. Revisá tus datos.'
      )
    } finally {
      setCargando(false)
    }
  }

  return (
    <main className="auth-container">
      <section className="auth-card">
        <div className="auth-logo">ImportaRadar</div>

        <h1>Bienvenido</h1>
        <p>Ingresá a tu cuenta para continuar.</p>

        <form onSubmit={manejarLogin}>
          <label htmlFor="email">Correo electrónico</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="tu@correo.com"
            required
          />

          <label htmlFor="password">Contraseña</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Ingresá tu contraseña"
            required
          />

          {error && <div className="auth-error">{error}</div>}

          <button type="submit" disabled={cargando}>
            {cargando ? 'Ingresando...' : 'Iniciar sesión'}
          </button>
        </form>

        <div className="auth-footer">
          ¿Todavía no tenés una cuenta?{' '}
          <button type="button" onClick={onIrARegistro}>
            Registrate
          </button>
        </div>
      </section>
    </main>
  )
}
