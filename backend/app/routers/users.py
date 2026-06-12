from fastapi import APIRouter, Depends
from app.dependencies import get_current_user
from app.firebase_admin import get_firestore_client

router = APIRouter()


@router.get("/users")
def list_users(current_user: dict = Depends(get_current_user)):
    db = get_firestore_client()
    docs = db.collection("users").stream()
    return [{"uid": d.id, **d.to_dict()} for d in docs]
