
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jwt.exceptions import InvalidTokenError

from app.database import conectar
from app.schemas.usuario import (
    LoginRequest,
    LoginRespuesta,
    RegistroRequest,
    CrearUsuarioRequest,
    UsuarioRespuesta
)
from app.services.autenticacion import (
    verificar_password,
    hashear_password
)
from app.services.seguridad import crear_token, verificar_token


router = APIRouter(prefix="/autenticacion", tags=["Autenticación"])

bearer_scheme = HTTPBearer()


@router.post(
    "/registro",
    response_model=UsuarioRespuesta,
    status_code=status.HTTP_201_CREATED
)
def registrar_usuario(datos: RegistroRequest):
    conexion = conectar()

    try:
        email = datos.email.lower()

        existente = conexion.execute(
            "SELECT id FROM usuarios WHERE email = ?",
            (email,)
        ).fetchone()

        if existente:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Ya existe una cuenta con ese correo."
            )

        cursor = conexion.execute(
            """
            INSERT INTO usuarios (
                nombre,
                email,
                password_hash,
                rol,
                activo
            )
            VALUES (?, ?, ?, 'usuario', 1)
            """,
            (
                datos.nombre,
                email,
                hashear_password(datos.password)
            )
        )

        conexion.commit()

        return {
            "id": cursor.lastrowid,
            "nombre": datos.nombre,
            "email": email,
            "rol": "usuario",
            "activo": True
        }

    finally:
        conexion.close()


@router.post("/login", response_model=LoginRespuesta)
def iniciar_sesion(datos: LoginRequest):
    conexion = conectar()

    try:
        usuario = conexion.execute(
            """
            SELECT *
            FROM usuarios
            WHERE email = ?
            """,
            (datos.email.lower(),)
        ).fetchone()

        if not usuario or not verificar_password(
            datos.password,
            usuario["password_hash"]
        ):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Correo o contraseña incorrectos."
            )

        if not usuario["activo"]:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="La cuenta está desactivada."
            )

        token = crear_token({"sub": str(usuario["id"])})

        return {
            "access_token": token,
            "token_type": "bearer",
            "usuario": {
                "id": usuario["id"],
                "nombre": usuario["nombre"],
                "email": usuario["email"],
                "rol": usuario["rol"],
                "activo": bool(usuario["activo"])
            }
        }

    finally:
        conexion.close()


def obtener_usuario_actual(
    credenciales: HTTPAuthorizationCredentials = Depends(bearer_scheme)
):
    token = credenciales.credentials

    error = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="La sesión no es válida o ha expirado.",
        headers={"WWW-Authenticate": "Bearer"}
    )

    try:
        datos = verificar_token(token)
        usuario_id = datos.get("sub")

        if not usuario_id:
            raise error

    except InvalidTokenError:
        raise error

    conexion = conectar()

    try:
        usuario = conexion.execute(
            """
            SELECT id, nombre, email, rol, activo
            FROM usuarios
            WHERE id = ?
            """,
            (usuario_id,)
        ).fetchone()

        if not usuario or not usuario["activo"]:
            raise error

        return {
            "id": usuario["id"],
            "nombre": usuario["nombre"],
            "email": usuario["email"],
            "rol": usuario["rol"],
            "activo": bool(usuario["activo"])
        }

    finally:
        conexion.close()


def verificar_administrador(
    usuario: dict = Depends(obtener_usuario_actual)
):
    if usuario["rol"] != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tenés permisos de administrador."
        )

    return usuario


@router.get("/perfil", response_model=UsuarioRespuesta)
def obtener_perfil(
    usuario: dict = Depends(obtener_usuario_actual)
):
    return usuario


@router.post(
    "/usuarios",
    response_model=UsuarioRespuesta,
    status_code=status.HTTP_201_CREATED
)
def crear_usuario(
    datos: CrearUsuarioRequest,
    administrador: dict = Depends(verificar_administrador)
):
    if datos.rol not in ("admin", "usuario"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El rol indicado no es válido."
        )

    conexion = conectar()

    try:
        email = datos.email.lower()

        existente = conexion.execute(
            "SELECT id FROM usuarios WHERE email = ?",
            (email,)
        ).fetchone()

        if existente:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Ya existe una cuenta con ese correo."
            )

        cursor = conexion.execute(
            """
            INSERT INTO usuarios (
                nombre,
                email,
                password_hash,
                rol,
                activo
            )
            VALUES (?, ?, ?, ?, 1)
            """,
            (
                datos.nombre,
                email,
                hashear_password(datos.password),
                datos.rol
            )
        )

        conexion.commit()

        return {
            "id": cursor.lastrowid,
            "nombre": datos.nombre,
            "email": email,
            "rol": datos.rol,
            "activo": True
        }

    finally:
        conexion.close()
