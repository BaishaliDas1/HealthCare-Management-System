from fastapi import APIRouter, Depends, HTTPException
from motor.motor_asyncio import AsyncIOMotorDatabase
from app.db.mongodb import get_database
from app.models.health import HealthRecordCreate, HealthRecordDB
from app.models.alert import AlertDB, SeverityEnum
from app.routes.auth import require_role
from bson import ObjectId

router = APIRouter(prefix="/api/health", tags=["health"])

@router.post("/")
async def add_health_data(
    record: HealthRecordCreate,
    current_user: dict = Depends(require_role(["care_manager"])),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    # Verify Care Manager is authorized for this patient
    patient = await db["users"].find_one({
        "_id": ObjectId(record.patientId), 
        "care_manager_id": current_user["id"],
        "role": "parent"
    })
    
    if not patient:
        raise HTTPException(status_code=403, detail="Not assigned to this patient or patient does not exist.")

    health_db = HealthRecordDB(**record.model_dump(), createdBy=current_user["id"], careManagerId=current_user["id"])
    new_record = await db["health_records"].insert_one(health_db.model_dump(by_alias=True, exclude={"id"}))
    
    inserted_record = await db["health_records"].find_one({"_id": new_record.inserted_id})
    inserted_record["_id"] = str(inserted_record["_id"])
    
    alerts_generated = []
    
    def add_alert(severity, message, alert_type):
        alert = AlertDB(
            patientId=record.patientId, 
            careManagerId=current_user["id"],
            severity=severity, 
            message=message, 
            alertType=alert_type
        )
        alerts_generated.append(alert)
        
    if record.heartRate < 50 or record.heartRate > 110:
        add_alert(SeverityEnum.warning, f"Abnormal heart rate: {record.heartRate} bpm", "Heart Rate")
    
    if record.oxygen < 92:
        add_alert(SeverityEnum.critical, f"Critical oxygen level: {record.oxygen}%", "Oxygen")
        
    if record.systolic > 140 or record.diastolic > 90:
        add_alert(SeverityEnum.warning, f"High blood pressure: {record.systolic}/{record.diastolic}", "Blood Pressure")
        
    for alert in alerts_generated:
        await db["alerts"].insert_one(alert.model_dump(by_alias=True, exclude={"id"}))
        
    return {
        "record": inserted_record,
        "alerts_generated": len(alerts_generated)
    }
