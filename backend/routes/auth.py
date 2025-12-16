# backend/routes/auth.py
from flask import Blueprint, request, jsonify
from werkzeug.security import generate_password_hash, check_password_hash
from pymongo import MongoClient
from dotenv import load_dotenv
import os, jwt, datetime
from bson.objectid import ObjectId

load_dotenv()

auth_bp = Blueprint("auth", __name__)

MONGO_URI = os.getenv("MONGO_URI")
JWT_SECRET = os.getenv("JWT_SECRET", "devsecret")

client = MongoClient(MONGO_URI)
db = client["interview_system"]
users_col = db["users"]

def create_token(user_payload):
    payload = {
        "user_id": str(user_payload.get("_id") or user_payload.get("user_id")),
        "email": user_payload.get("email"),
        "exp": datetime.datetime.utcnow() + datetime.timedelta(days=1),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm="HS256")

@auth_bp.route("/register", methods=["POST"])
def register():
    data = request.get_json() or {}
    first_name = (data.get("firstName") or "").strip()
    last_name = (data.get("lastName") or "").strip()
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    if not first_name or not last_name or not email or not password:
        return jsonify({"message": "First name, last name, email and password are required"}), 400

    if users_col.find_one({"email": email}):
        return jsonify({"message": "Email already registered"}), 400

    hashed_pw = generate_password_hash(password)
    result = users_col.insert_one({
        "firstName": first_name,
        "lastName": last_name,
        "email": email,
        "password": hashed_pw,
        "createdAt": datetime.datetime.utcnow()
    })

    user = users_col.find_one({"_id": result.inserted_id}, {"password": 0})
    # normalize output
    user["_id"] = str(user["_id"])
    token = create_token(user)
    return jsonify({"message": "Registered", "token": token, "user": user}), 201


@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json() or {}
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    user = users_col.find_one({"email": email})
    if not user or not check_password_hash(user["password"], password):
        return jsonify({"message": "Invalid email or password"}), 401

    user_safe = {
        "_id": str(user["_id"]),
        "firstName": user.get("firstName"),
        "lastName": user.get("lastName"),
        "email": user.get("email")
    }
    token = create_token(user_safe)
    return jsonify({"message": "Login successful", "token": token, "user": user_safe}), 200
