
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'

interface RegistroProps {
  onIrALogin: () => void
}

export default function Registro({ onIrALogin }: RegistroProps) {
  const { registrarUsuario } = useAuth()

  const [nombre, setNombre] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmarPassword, setConfirmarPassword] = useState('')
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [cargando, setCargando] = useState(false)

  async function manejarRegistro(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    setMensaje('')

    if (password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres.')
      return
    }

    if (password !== confirmarPassword) {
      setError('Las contraseñas no coinciden.')
      return
    }

    setCargando(true)

    try {
      await registrarUsuario(nombre, email, password)

      setMensaje('Cuenta creada correctamente. Ya podés iniciar sesión.')
      setNombre('')
      setEmail('')
      setPassword('')
      setConfirmarPassword('')
    } catch (error: any) {
      setError(
        error.response?.data?.detail ||
        'No se pudo crear la cuenta. Intentá nuevamente.'
      )
    } finally {
      setCargando(false)
    }
  }

  return (
    <main className="auth-container">
      <section className="auth-card">
        <div className="auth-logo">ImportaRadar</div>

        <h1>Crear cuenta</h1>
        <p>Registrate para comenzar a utilizar la plataforma.</p>

        <form onSubmit={manejarRegistro}>
          <label htmlFor="nombre">Nombre completo</label>
          <input
            id="nombre"
            type="text"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Tu nombre"
            minLength={2}
            maxLength={100}
            required
          />

          <label htmlFor="registro-email">Correo electrónico</label>
          <input
            id="registro-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="tu@correo.com"
            required
          />

          <label htmlFor="registro-password">Contraseña</label>
          <input
            id="registro-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Mínimo 8 caracteres"
            minLength={8}
            maxLength={128}
            required
          />

          <label htmlFor="confirmar-password">Confirmar contraseña</label>
          <input
            id="confirmar-password"
            type="password"
            value={confirmarPassword}
            onChange={(e) => setConfirmarPassword(e.target.value)}
            placeholder="Repetí tu contraseña"
            minLength={8}
            maxLength={128}
            required
          />

          {error && <div className="auth-error">{error}</div>}
          {mensaje && <div className="auth-success">{mensaje}</div>}

          <button type="submit" disabled={cargando}>
            {cargando ? 'Creando cuenta...' : 'Registrarme'}
          </button>
        </form>

        <div className="auth-footer">
          ¿Ya tenés una cuenta?{' '}
          <button type="button" onClick={onIrALogin}>
            Iniciá sesión
          </button>
        </div>
      </section>
    </main>
  )
}
