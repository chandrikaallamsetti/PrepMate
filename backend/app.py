from flask import Flask
from flask_cors import CORS
from dotenv import load_dotenv
import os

load_dotenv()

app = Flask(__name__)
CORS(app)

# --- MongoDB client shared across routes ---
from pymongo import MongoClient
mongo_uri = os.getenv("MONGO_URI")
client = MongoClient(mongo_uri)
db = client["interview_system"]

# --- Register blueprints ---
from routes.auth import auth_bp

app.register_blueprint(auth_bp, url_prefix="/api/auth")


@app.route("/")
def api_root():
    return {"message": "PrepMate backend running ✅"}


if __name__ == "__main__":
    app.run(debug=True)
