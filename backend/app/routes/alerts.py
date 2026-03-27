from fastapi import APIRouter, Depends, HTTPException
from motor.motor_asyncio import AsyncIOMotorDatabase
from app.db.mongodb import get_database
from app.routes.auth import get_current_user
from typing import Optional
from bson import ObjectId

router = APIRouter(prefix="/api/alerts", tags=["alerts"])

@router.get("/")
async def get_alerts(
    patientId: Optional[str] = None,
    current_user: dict = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    query = {}
    
    # Force data isolation rules
    if current_user["role"] == "parent":
        query["patientId"] = current_user["id"]
    elif current_user["role"] == "child":
        parent_ids = current_user.get("parent_ids", [])
        if not parent_ids:
            return [] # No parents linked
        
        if patientId and patientId in parent_ids:
            query["patientId"] = patientId
        else:
            query["patientId"] = {"$in": parent_ids}
    elif current_user["role"] == "care_manager":
        query["careManagerId"] = current_user["id"]
        # Allow CM to filter by patient
        if patientId:
             query["patientId"] = patientId
             
    alerts_cursor = db["alerts"].find(query).sort("createdAt", -1)
    alerts = []
    
    patient_names = {}
    async for doc in alerts_cursor:
        doc["_id"] = str(doc["_id"])
        pid = doc.get("patientId")
        if pid:
             if pid not in patient_names:
                 user_doc = await db["users"].find_one({"_id": ObjectId(pid)})
                 patient_names[pid] = user_doc["name"] if user_doc else "Unknown"
             doc["patientName"] = patient_names[pid]
        else:
             doc["patientName"] = "System"
             
        alerts.append(doc)
        
    return alerts
