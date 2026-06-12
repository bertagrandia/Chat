import firebase_admin
from firebase_admin import credentials, auth, firestore
import os

_app = None


def get_firebase_app():
    global _app
    if _app is None:
        cred_path = os.getenv("FIREBASE_CREDENTIALS", "serviceAccountKey.json")
        cred = credentials.Certificate(cred_path)
        _app = firebase_admin.initialize_app(cred)
    return _app


def get_firestore_client():
    get_firebase_app()
    return firestore.client()


def verify_token(token: str) -> dict:
    get_firebase_app()
    return auth.verify_id_token(token)
