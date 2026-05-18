import os
from dotenv import load_dotenv

load_dotenv() 

from flask import Flask, jsonify, request, g
from flask_cors import CORS
from supabase import create_client
from datetime import datetime

app = Flask(__name__)
CORS(app)

# --- CONFIGURATION ---
SUPABASE_URL = os.environ.get("SUPABASE_URL")
SUPABASE_SERVICE_KEY = os.environ.get("SUPABASE_SERVICE_ROLE_KEY")

supabase = create_client(SUPABASE_URL, SUPABASE_SERVICE_KEY)

# --- AUTH MIDDLEWARE ---
@app.before_request
def verify_user():
    if request.method == "OPTIONS":
        return '', 200

    public_paths = ["/api/health"]
    if request.path in public_paths:
        return None

    auth_header = request.headers.get("Authorization")
    if not auth_header:
        return jsonify({"error": "No token provided"}), 401

    token = auth_header.split(" ")[1] if " " in auth_header else auth_header

    try:
        user_response = supabase.auth.get_user(token)
        if not user_response or not user_response.user:
            return jsonify({"error": "Invalid token"}), 401
        g.user_id = user_response.user.id
    except Exception as e:
        print(f"Auth Error: {e}")
        return jsonify({"error": "Invalid or expired token"}), 401

# --- ROUTES ---

@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "healthy", "timestamp": datetime.now().isoformat()})

# --- PLAYBOOK ROUTES ---

@app.route("/api/playbooks", methods=["GET"])
def get_playbooks():
    try:
        res = supabase.table("playbooks").select("*").eq("user_id", g.user_id).execute()
        return jsonify(res.data)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/api/playbooks", methods=["POST"])
def create_playbook():
    data = request.json
    try:
        res = supabase.table("playbooks").insert({
            "user_id": g.user_id,
            "name": data.get("name"),
            "rules": data.get("rules"),
            "image_url": data.get("image")
        }).execute()
        return jsonify(res.data[0]), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/api/playbooks/<int:id>", methods=["PUT"])
def update_playbook(id):
    data = request.json
    try:
        res = supabase.table("playbooks").update({
            "name": data.get("name"),
            "rules": data.get("rules"),
            "image_url": data.get("image")
        }).eq("id", id).eq("user_id", g.user_id).execute()
        
        if len(res.data) > 0:
            return jsonify(res.data[0]), 200
        return jsonify({"error": "Playbook not found"}), 404
    except Exception as e:
        print(f"Playbook Update Error: {e}")
        return jsonify({"error": str(e)}), 500

@app.route("/api/playbooks/<int:id>", methods=["DELETE"])
def delete_playbook(id):
    try:
        supabase.table("playbooks").delete().eq("id", id).eq("user_id", g.user_id).execute()
        return jsonify({"status": "deleted"}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# --- TRADE ROUTES ---

@app.route("/api/trades", methods=["GET"])
def get_trades():
    try:
        res = supabase.table("trades").select("*").eq("user_id", g.user_id).order("time", desc=True).execute()
        return jsonify(res.data)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/api/trades", methods=["POST"])
def add_trade():
    data = request.json
    try:
        res = supabase.table("trades").insert({
            "user_id": g.user_id,
            "setup_id": data.get("setup_id"),
            "symbol": data.get("symbol"),
            "direction": data.get("direction"),
            "entry_price": data.get("entry_price"),
            "exit_price": data.get("exit_price"),
            "quantity": data.get("quantity"),
            "profit": data.get("profit"),
            "rr": data.get("rr"),
            "time": data.get("time") or datetime.now().isoformat(),
            "emotion": data.get("emotion", "Neutral"),
            "mistakes": data.get("mistakes", []),
            "rating": data.get("rating", 0),
            "pre_trade": data.get("pre_trade", ""),
            "post_trade": data.get("post_trade", ""),
            "lessons": data.get("lessons", "")
        }).execute()
        return jsonify(res.data[0]), 201
    except Exception as e:
        print(f"Insert Error: {e}")
        return jsonify({"error": str(e)}), 500

@app.route("/api/trades/<int:ticket>", methods=["PUT"])
def update_trade(ticket):
    data = request.json
    try:
        res = supabase.table("trades").update({
            "symbol": data.get("symbol"),
            "direction": data.get("direction"),
            "entry_price": data.get("entry_price"),
            "exit_price": data.get("exit_price"),
            "profit": data.get("profit"),
            "rr": data.get("rr"),
            "setup_id": data.get("setup_id"),
            "emotion": data.get("emotion"),
            "mistakes": data.get("mistakes"),
            "rating": data.get("rating"),
            "pre_trade": data.get("pre_trade"),
            "post_trade": data.get("post_trade"),
            "lessons": data.get("lessons")
        }).eq("ticket", ticket).eq("user_id", g.user_id).execute()

        # Check if Supabase actually updated a row
        if len(res.data) > 0:
            return jsonify(res.data[0]), 200
        else:
            return jsonify({"error": "Trade not found or unauthorized"}), 404
            
    except Exception as e:
        print(f"Trade Update Error: {e}")
        return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
    app.run(port=5000, debug=True)