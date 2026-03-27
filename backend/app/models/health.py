from pydantic import BaseModel, Field, ConfigDict
from typing import Optional
from datetime import datetime
from app.models.user import PyObjectId

class HealthRecordCreate(BaseModel):
    patientId: str
    heartRate: int
    oxygen: int
    systolic: int
    diastolic: int

class HealthRecordDB(HealthRecordCreate):
    id: Optional[PyObjectId] = Field(alias="_id", default=None)
    createdAt: datetime = Field(default_factory=datetime.utcnow)
    createdBy: str 
    careManagerId: str
    model_config = ConfigDict(populate_by_name=True)
