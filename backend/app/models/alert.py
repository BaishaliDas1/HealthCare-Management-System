from pydantic import BaseModel, Field, ConfigDict
from typing import Optional
from datetime import datetime
from enum import Enum
from app.models.user import PyObjectId

class SeverityEnum(str, Enum):
    critical = "Critical"
    warning = "Warning"
    info = "Info"

class AlertDB(BaseModel):
    id: Optional[PyObjectId] = Field(alias="_id", default=None)
    patientId: str
    careManagerId: str
    severity: SeverityEnum
    message: str
    alertType: str
    createdAt: datetime = Field(default_factory=datetime.utcnow)
    isRead: bool = False
    model_config = ConfigDict(populate_by_name=True)
