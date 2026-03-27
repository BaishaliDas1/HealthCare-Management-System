from fastapi import APIRouter, Depends, HTTPException, status
from motor.motor_asyncio import AsyncIOMotorDatabase
from app.db.mongodb import get_database
from app.models.user import UserCreate, UserInDB, UserResponse
from app.core.security import get_password_hash, verify_password, create_access_token, oauth2_scheme
from app.core.config import settings
from jose import JWTError, jwt
from typing import Any
from fastapi.security import OAuth2PasswordRequestForm
from pydantic import BaseModel

router = APIRouter(prefix="/auth", tags=["auth"])

async def get_current_user(token: str = Depends(oauth2_scheme), db: AsyncIOMotorDatabase = Depends(get_database)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        user_id: str = payload.get("sub")
        role: str = payload.get("role")
        if user_id is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    
    from bson import ObjectId
    user = await db["users"].find_one({"_id": ObjectId(user_id)})
    if user is None:
        raise credentials_exception
    return {
        "id": str(user["_id"]), 
        "role": user["role"], 
        "email": user["email"],
        "name": user.get("name"),
        "gender": user.get("gender"),
        "care_manager_id": user.get("care_manager_id"),
        "parent_ids": user.get("parent_ids", [])
    }

def require_role(allowed_roles: list[str]):
    def role_checker(current_user: dict = Depends(get_current_user)):
        if current_user["role"] not in allowed_roles:
            raise HTTPException(status_code=403, detail="Not enough permissions")
        return current_user
    return role_checker

@router.post("/register", response_model=UserResponse)
async def register(user: UserCreate, db: AsyncIOMotorDatabase = Depends(get_database)):
    existing_user = await db["users"].find_one({"email": user.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user_dict = user.model_dump()
    parent_email = user_dict.pop("parent_email", None)
    user_dict["password_hash"] = get_password_hash(user_dict.pop("password"))
    
    parent_doc = None
    if user.role == "child" and parent_email:
        parent_doc = await db["users"].find_one({"email": parent_email, "role": "parent"})
        if not parent_doc:
            raise HTTPException(status_code=400, detail="Parent email not found or not a parent account")
        user_dict["parent_ids"] = [str(parent_doc["_id"])]
        
    new_user = await db["users"].insert_one(user_dict)
        
    created_user = await db["users"].find_one({"_id": new_user.inserted_id})
    # Helper for frontend
    created_user["has_linked_parent"] = bool(parent_doc)
    created_user["_id"] = str(created_user["_id"])
    return created_user

class LoginRequest(BaseModel):
    email: str
    password: str

@router.post("/login")
async def login(credentials: LoginRequest, db: AsyncIOMotorDatabase = Depends(get_database)):
    user = await db["users"].find_one({"email": credentials.email})
    if not user or not verify_password(credentials.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Incorrect email or password")
    
    access_token = create_access_token(subject=str(user["_id"]), role=user["role"])
    return {
        "access_token": access_token, 
        "token_type": "bearer", 
        "user": {
            "id": str(user["_id"]), 
            "role": user["role"], 
            "name": user["name"], 
            "email": user["email"],
            "gender": user.get("gender"),
            "care_manager_id": user.get("care_manager_id"),
            "parent_ids": user.get("parent_ids", [])
        }
    }
