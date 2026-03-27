from pydantic import BaseModel, EmailStr, Field, ConfigDict
from typing import Optional, List
from typing_extensions import Annotated
from enum import Enum
from bson import ObjectId

class PyObjectId(str):
    @classmethod
    def __get_validators__(cls):
        yield cls.validate

    @classmethod
    def validate(cls, v, *args, **kwargs):
        if not ObjectId.is_valid(v):
            raise ValueError("Invalid objectid")
        return str(v)

class Role(str, Enum):
    CARE_MANAGER = "care_manager"
    PARENT = "parent"
    CHILD = "child"

class UserBase(BaseModel):
    name: str
    email: EmailStr
    role: Role
    care_manager_id: Optional[str] = None
    gender: Optional[str] = None
    parent_ids: List[str] = Field(default_factory=list)

class UserCreate(UserBase):
    password: str
    parent_email: Optional[EmailStr] = None  # Used only by Child during registration to auto-link

class UserInDB(UserBase):
    id: Optional[PyObjectId] = Field(alias="_id", default=None)
    password_hash: str
    model_config = ConfigDict(populate_by_name=True)

class UserResponse(UserBase):
    id: str = Field(alias="_id")
    has_linked_parent: Optional[bool] = None # Helper for frontend UI
    model_config = ConfigDict(populate_by_name=True)
