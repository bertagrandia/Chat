from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from app.dependencies import get_current_user
from app.firebase_admin import get_firestore_client
from google.cloud.firestore_v1 import SERVER_TIMESTAMP

router = APIRouter()


class RoomCreate(BaseModel):
    name: str
    description: str = ""


class MessageCreate(BaseModel):
    text: str


@router.get("/rooms")
def get_rooms(current_user: dict = Depends(get_current_user)):
    db = get_firestore_client()
    docs = db.collection("rooms").stream()
    return [{"id": d.id, **d.to_dict()} for d in docs]


@router.post("/rooms")
def create_room(body: RoomCreate, current_user: dict = Depends(get_current_user)):
    db = get_firestore_client()
    ref = db.collection("rooms").add({
        "name": body.name,
        "description": body.description,
        "createdBy": current_user["uid"],
        "members": [current_user["uid"]],
        "createdAt": SERVER_TIMESTAMP,
    })
    return {"id": ref[1].id, "name": body.name}


@router.get("/rooms/{room_id}/messages")
def get_room_messages(room_id: str, current_user: dict = Depends(get_current_user)):
    db = get_firestore_client()
    docs = (
        db.collection("rooms")
        .document(room_id)
        .collection("messages")
        .order_by("timestamp")
        .stream()
    )
    return [{"id": d.id, **d.to_dict()} for d in docs]
