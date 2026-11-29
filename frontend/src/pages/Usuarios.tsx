
import { useState, type FormEvent } from 'react'
import api from '../services/api'

export default function Usuarios() {
  const [nombre, setNombre] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rol, setRol] = useState<'admin' | 'usuario'>('usuario')
  const [mensaje, setMensaje] = useState('')
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)

  async function crearUsuario(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setMensaje('')
    setError('')
    setCargando(true)

    try {
      await api.post('/autenticacion/usuarios', {
        nombre,
        email,
        password,
        rol,
      })

      setMensaje('Usuario creado correctamente.')
      setNombre('')
      setEmail('')
      setPassword('')
      setRol('usuario')
    } catch (err: any) {
      setError(
        err.response?.data?.detail ||
        'No se pudo crear el usuario.'
      )
    } finally {
      setCargando(false)
    }
  }

  return (
    <main className="usuarios-container">
      <section className="usuarios-card">
        <h2>Crear usuario</h2>
        <p>Completá los datos para registrar una nueva cuenta.</p>

        <form onSubmit={crearUsuario}>
          <label htmlFor="usuario-nombre">Nombre completo</label>
          <input
            id="usuario-nombre"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            minLength={2}
            maxLength={100}
            required
          />

          <label htmlFor="usuario-email">Correo electrónico</label>
          <input
            id="usuario-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label htmlFor="usuario-password">Contraseña</label>
          <input
            id="usuario-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={8}
            maxLength={128}
            required
          />

          <label htmlFor="usuario-rol">Rol</label>
          <select
            id="usuario-rol"
            value={rol}
            onChange={(e) =>
              setRol(e.target.value as 'admin' | 'usuario')
            }
          >
            <option value="usuario">Usuario</option>
            <option value="admin">Administrador</option>
          </select>

          {error && <div className="auth-error">{error}</div>}
          {mensaje && <div className="auth-success">{mensaje}</div>}

          <button type="submit" disabled={cargando}>
            {cargando ? 'Creando...' : 'Crear cuenta'}
          </button>
        </form>
      </section>
    </main>
  )
}
