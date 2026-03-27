from fastapi import APIRouter, Depends, HTTPException
from motor.motor_asyncio import AsyncIOMotorDatabase
from app.db.mongodb import get_database
from app.routes.auth import get_current_user
from bson import ObjectId

router = APIRouter(prefix="/api/patient", tags=["patients"])

@router.get("/{id}")
async def get_patient_data(
    id: str,
    current_user: dict = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    # Enforce data isolation!
    if current_user["role"] == "parent":
        if current_user["id"] != id:
            raise HTTPException(status_code=403, detail="Cannot access other parents' data")
    elif current_user["role"] == "child":
        if id not in current_user.get("parent_ids", []):
            raise HTTPException(status_code=403, detail="Cannot access unlinked parent data")
    elif current_user["role"] == "care_manager":
        patient = await db["users"].find_one({"_id": ObjectId(id), "care_manager_id": current_user["id"]})
        if not patient:
             raise HTTPException(status_code=403, detail="Patient is not assigned to you")

    child_doc = await db["users"].find_one({"_id": ObjectId(id)})
    patient_name = child_doc["name"] if child_doc else "Unknown Patient"
    
    records_cursor = db["health_records"].find({"patientId": id}).sort("createdAt", -1)
    records = []
    async for doc in records_cursor:
        doc["_id"] = str(doc["_id"])
        records.append(doc)
        
    return {"patientId": id, "patientName": patient_name, "history": records}
