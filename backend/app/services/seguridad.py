
import os
import jwt
from datetime import datetime, timedelta, timezone
from dotenv import load_dotenv

load_dotenv()

CLAVE_SECRETA = os.getenv("JWT_SECRET")

if not CLAVE_SECRETA:
    raise RuntimeError(
        "Falta configurar JWT_SECRET en el archivo .env"
    )

ALGORITMO = "HS256"
DURACION_TOKEN_MINUTOS = 60


def crear_token(datos: dict) -> str:
    datos_token = datos.copy()

    expiracion = datetime.now(timezone.utc) + timedelta(
        minutes=DURACION_TOKEN_MINUTOS
    )

    datos_token.update({"exp": expiracion})

    return jwt.encode(
        datos_token,
        CLAVE_SECRETA,
        algorithm=ALGORITMO
    )


def verificar_token(token: str) -> dict:
    return jwt.decode(
        token,
        CLAVE_SECRETA,
        algorithms=[ALGORITMO]
    )
