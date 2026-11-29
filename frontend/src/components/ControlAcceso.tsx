
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import Login from '../pages/Login'
import Registro from '../pages/Registro'
import Usuarios from '../pages/Usuarios'
import App from '../App'
import '../Auth.css'

export default function ControlAcceso() {
  const { usuario, cargandoSesion, cerrarSesion } = useAuth()
  const [mostrarRegistro, setMostrarRegistro] = useState(false)
  const [mostrarUsuarios, setMostrarUsuarios] = useState(false)

  if (cargandoSesion) {
    return (
      <div className="auth-loading">
        <p>Verificando sesión...</p>
      </div>
    )
  }

  if (!usuario) {
    return mostrarRegistro ? (
      <Registro onIrALogin={() => setMostrarRegistro(false)} />
    ) : (
      <Login onIrARegistro={() => setMostrarRegistro(true)} />
    )
  }

  return (
    <div>
      <header className="sesion-header">
        <span>
          Sesión: <strong>{usuario.nombre}</strong>
          {' · '}
          {usuario.rol === 'admin' ? 'Administrador' : 'Usuario'}
        </span>

        <div className="sesion-acciones">
          {usuario.rol === 'admin' && (
            <button
              type="button"
              onClick={() => setMostrarUsuarios(!mostrarUsuarios)}
            >
              {mostrarUsuarios ? 'Volver al dashboard' : 'Administrar usuarios'}
            </button>
          )}

          <button type="button" onClick={cerrarSesion}>
            Cerrar sesión
          </button>
        </div>
      </header>

      {mostrarUsuarios && usuario.rol === 'admin' ? (
        <Usuarios />
      ) : (
        <App />
      )}
    </div>
  )
}
