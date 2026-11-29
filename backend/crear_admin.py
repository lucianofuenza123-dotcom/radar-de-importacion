
import getpass

from app.database import conectar, inicializar_db
from app.services.autenticacion import hashear_password


def crear_administrador():
    inicializar_db()

    nombre = input("Nombre del administrador: ").strip()
    email = input("Correo del administrador: ").strip().lower()

    password = getpass.getpass("Contraseña: ")
    confirmar = getpass.getpass("Confirmar contraseña: ")

    if not nombre or not email:
        print("El nombre y el correo son obligatorios.")
        return

    if len(password) < 8:
        print("La contraseña debe tener al menos 8 caracteres.")
        return

    if password != confirmar:
        print("Las contraseñas no coinciden.")
        return

    conexion = conectar()

    try:
        existe = conexion.execute(
            "SELECT id FROM usuarios WHERE email = ?",
            (email,)
        ).fetchone()

        if existe:
            print("Ya existe un usuario con ese correo.")
            return

        conexion.execute(
            """
            INSERT INTO usuarios (
                nombre,
                email,
                password_hash,
                rol,
                activo
            )
            VALUES (?, ?, ?, 'admin', 1)
            """,
            (nombre, email, hashear_password(password))
        )

        conexion.commit()

        print("Administrador creado correctamente.")

    finally:
        conexion.close()


if __name__ == "__main__":
    crear_administrador()
