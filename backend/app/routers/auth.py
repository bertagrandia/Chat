from fastapi import APIRouter, Depends
from app.dependencies import get_current_user
from app.firebase_admin import get_firestore_client

router = APIRouter()


@router.get("/verify")
def verify_token_endpoint(current_user: dict = Depends(get_current_user)):
    return {"valid": True, "uid": current_user["uid"], "email": current_user.get("email")}


@router.get("/profile")
def get_profile(current_user: dict = Depends(get_current_user)):
    db = get_firestore_client()
    doc = db.collection("users").document(current_user["uid"]).get()
    if not doc.exists:
        return {"uid": current_user["uid"], "email": current_user.get("email")}
    return doc.to_dict()
