import os
import bcrypt
from datetime import datetime, timedelta, timezone
from typing import Any, Union
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import jwt, JWTError

# Configuración de seguridad desde entorno
# Importante: En producción, SECRET_KEY debe ser una cadena aleatoria larga
SECRET_KEY = os.getenv("SECRET_KEY", "7050d37ceb47fc8053d0ac3a9c76a1287ba2030133b118901840a6ac1c")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "60"))

# Esquema OAuth2 para extracción de tokens
# Indica a FastAPI que busque el token en la cabecera 'Authorization: Bearer <token>'
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login")

def get_password_hash(password: str) -> str:
    """
    Genera un hash seguro usando bcrypt.
    1. Convierte el string a bytes.
    2. Genera un salt (semilla aleatoria).
    3. Genera el hash y lo decodifica a string para guardarlo en la DB.
    """
    pwd_bytes = password.encode('utf-8')
    salt = bcrypt.gensalt()
    hashed_password = bcrypt.hashpw(pwd_bytes, salt)
    return hashed_password.decode('utf-8')

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """
    Verifica si la contraseña coincide con el hash almacenado.
    Bcrypt extrae el salt del hash para realizar la comparación.
    """
    password_byte_enc = plain_password.encode('utf-8')
    hashed_password_byte_enc = hashed_password.encode('utf-8')
    return bcrypt.checkpw(password_byte_enc, hashed_password_byte_enc)

def create_access_token(data: dict, expires_delta: Union[timedelta, None] = None) -> str:
    """
    Genera un token JWT (JSON Web Token) firmado.
    Incluye los datos del usuario (sub) y la fecha de expiración (exp).
    """
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    
    to_encode.update({"exp": expire})
    # jwt.encode firma el contenido usando la SECRET_KEY y el algoritmo HS256
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(token: str = Depends(oauth2_scheme)) -> dict:
    """
    Dependencia de seguridad que actúa como guardia de las rutas.
    Decodifica el token y verifica que sea válido y no haya expirado.
    Devuelve el payload completo (dict) para poder validar el rol u otros claims.
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        # jwt.decode verifica la firma y la fecha de expiración
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise credentials_exception
    except JWTError:
        # Si la firma es incorrecta o expiró, lanzamos error 401
        raise credentials_exception
        
    return payload

async def get_current_admin_user(current_user: dict = Depends(get_current_user)) -> dict:
    """
    Dependencia para validar que el usuario actual tiene el rol de ADMIN.
    """
    if current_user.get("rol") != "ADMIN":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes permisos suficientes para realizar esta acción (Se requiere rol ADMIN)"
        )
    return current_user
