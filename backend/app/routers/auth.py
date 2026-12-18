import uuid
from fastapi import APIRouter, Depends, HTTPException, status
from ..database import db
from ..schemas import AuthResponse, LoginRequest, RegisterRequest, RoleType, UserPublic
from ..security import create_access_token, get_current_user

router = APIRouter(prefix="/api/auth", tags=["Autenticación JWT"])


@router.get("/me", response_model=UserPublic)
def get_me(user: UserPublic = Depends(get_current_user)) -> UserPublic:
    return user


@router.post("/login", response_model=AuthResponse)
def login(payload: LoginRequest) -> AuthResponse:
    user = db.users.get(payload.email.lower().strip())
    if not user or user["password"] != payload.password:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Credenciales inválidas. Verifica correo y contraseña.",
        )
    token = create_access_token(user["email"], user["role"])
    return AuthResponse(
        access_token=token,
        user=UserPublic(
            id=user["id"],
            name=user["name"],
            email=user["email"],
            role=user["role"],
        ),
    )


@router.post("/register", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
def register(payload: RegisterRequest) -> AuthResponse:
    email = payload.email.lower().strip()
    if len(payload.password.strip()) < 8:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="La contraseña debe tener al menos 8 caracteres.",
        )
    if email in db.users:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El correo ya está registrado en NEONTHREAD.",
        )
    role: RoleType = "CUSTOMER"
    new_user = {
        "id": f"usr-{uuid.uuid4().hex[:6]}",
        "name": payload.name.strip(),
        "email": email,
        "password": payload.password,
        "role": role,
    }
    db.users[email] = new_user
    token = create_access_token(new_user["email"], new_user["role"])
    return AuthResponse(
        access_token=token,
        user=UserPublic(
            id=new_user["id"],
            name=new_user["name"],
            email=new_user["email"],
            role=role,
        ),
    )
