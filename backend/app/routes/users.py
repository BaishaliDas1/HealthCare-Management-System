from fastapi import APIRouter, Depends, HTTPException
from motor.motor_asyncio import AsyncIOMotorDatabase
from pydantic import BaseModel
from bson import ObjectId
from app.db.mongodb import get_database
from app.routes.auth import get_current_user, require_role

router = APIRouter(prefix="/api/users", tags=["users"])

@router.get("/care-managers")
async def get_care_managers(
    current_user: dict = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Returns a list of all available care managers for parents to choose from."""
    cursor = db["users"].find({"role": "care_manager"})
    managers = []
    async for doc in cursor:
        managers.append({
            "id": str(doc["_id"]),
            "name": doc["name"],
            "email": doc["email"]
        })
    return managers

class AssignCMRequest(BaseModel):
    care_manager_id: str

@router.post("/assign-care-manager")
async def assign_care_manager(
    req: AssignCMRequest,
    current_user: dict = Depends(require_role(["parent"])),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Parent assigns a Care Manager to themselves exclusively."""
    cm = await db["users"].find_one({"_id": ObjectId(req.care_manager_id), "role": "care_manager"})
    if not cm:
        raise HTTPException(status_code=404, detail="Care manager not found")
        
    await db["users"].update_one(
        {"_id": ObjectId(current_user["id"])},
        {"$set": {"care_manager_id": req.care_manager_id}}
    )
    
    return {"message": "Care Manager assigned successfully", "care_manager_id": req.care_manager_id}

@router.get("/patients")
async def get_assigned_patients(
    current_user: dict = Depends(require_role(["care_manager"])),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Returns all parent profiles assigned to this specific Care Manager."""
    cursor = db["users"].find({"role": "parent", "care_manager_id": current_user["id"]})
    patients = []
    async for doc in cursor:
        patients.append({
            "id": str(doc["_id"]),
            "name": doc["name"],
            "email": doc["email"],
            "gender": doc.get("gender")
        })
    return patients

class AddParentRequest(BaseModel):
    parent_email: str

@router.post("/add-parent")
async def add_parent(
    req: AddParentRequest,
    current_user: dict = Depends(require_role(["child"])),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    parent = await db["users"].find_one({"email": req.parent_email, "role": "parent"})
    if not parent:
        raise HTTPException(status_code=404, detail="Parent account not found")
        
    parent_id_str = str(parent["_id"])
    if parent_id_str in current_user.get("parent_ids", []):
        raise HTTPException(status_code=400, detail="Parent is already linked to your account")
        
    await db["users"].update_one(
        {"_id": ObjectId(current_user["id"])},
        {"$push": {"parent_ids": parent_id_str}}
    )
    
    return {"message": "Parent successfully linked", "parent_id": parent_id_str}

@router.get("/my-parents")
async def get_my_parents(
    current_user: dict = Depends(require_role(["child"])),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Returns metadata instances for all parents bound to this child session"""
    parent_ids = [ObjectId(pid) for pid in current_user.get("parent_ids", [])]
    if not parent_ids:
        return []
        
    cursor = db["users"].find({"_id": {"$in": parent_ids}})
    parents = []
    async for doc in cursor:
        parents.append({
            "id": str(doc["_id"]),
            "name": doc["name"],
            "email": doc["email"],
            "gender": doc.get("gender")
        })
    return parents

@router.get("/me")
async def get_me(current_user: dict = Depends(get_current_user)):
    """Refetches current user relations quickly."""
    return current_user

@router.get("/{id}")
async def get_user(
    id: str,
    current_user: dict = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Fetches public metadata for a specific user ID."""
    user = await db["users"].find_one({"_id": ObjectId(id)})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return {"id": str(user["_id"]), "name": user["name"], "email": user["email"]}
