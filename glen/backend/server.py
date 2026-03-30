import os

from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS

from database import (
    add_contact,
    delete_contact,
    get_all_contacts,
    get_visitor_count,
    increment_visitor_count,
    init_database,
)

PORTFOLIO_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))

app = Flask(__name__, static_folder=PORTFOLIO_DIR)
CORS(app)

init_database()


# API routes must be registered before the catch-all static route.


@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "healthy", "message": "Server is running"}), 200


@app.route("/api/contact", methods=["POST"])
def contact():
    try:
        data = request.get_json(silent=True) or {}

        name = str(data.get("name", "")).strip()
        email = str(data.get("email", "")).strip()
        message = str(data.get("message", "")).strip()

        if not name or not email or not message:
            return jsonify({"error": "All fields are required"}), 400

        if "@" not in email or "." not in email:
            return jsonify({"error": "Invalid email address"}), 400

        if add_contact(name, email, message):
            return jsonify({"success": True, "message": "Thank you for your message!"}), 200

        return jsonify({"success": False, "error": "Failed to save message"}), 500
    except Exception as e:
        print(f"Error: {e}")
        return jsonify({"success": False, "error": "Internal server error"}), 500


@app.route("/api/stats", methods=["GET"])
def stats():
    try:
        visitor_count = get_visitor_count()
        return jsonify({"success": True, "visitors": visitor_count}), 200
    except Exception as e:
        print(f"Error: {e}")
        return jsonify({"success": False, "error": "Internal server error"}), 500


@app.route("/api/visit", methods=["POST"])
def visit():
    try:
        visitor_count = increment_visitor_count()
        return jsonify({"success": True, "visitors": visitor_count}), 200
    except Exception as e:
        print(f"Error: {e}")
        return jsonify({"success": False, "error": "Internal server error"}), 500


@app.route("/api/messages", methods=["GET"])
def messages():
    try:
        contacts = get_all_contacts()
        items = [
            {
                "id": c["id"],
                "name": c["name"],
                "email": c["email"],
                "message": c["message"],
                "created_at": c["created_at"],
            }
            for c in contacts
        ]

        return jsonify({"success": True, "total": len(items), "messages": items}), 200
    except Exception as e:
        print(f"Error: {e}")
        return jsonify({"success": False, "error": "Internal server error"}), 500


@app.route("/api/messages/<int:message_id>", methods=["DELETE"])
def remove_message(message_id: int):
    try:
        if not delete_contact(message_id):
            return jsonify({"success": False, "error": "Message not found"}), 404
        return jsonify({"success": True}), 200
    except Exception as e:
        print(f"Error: {e}")
        return jsonify({"success": False, "error": "Internal server error"}), 500


@app.route("/")
def index():
    return send_from_directory(PORTFOLIO_DIR, "index.html")


@app.route("/admin")
def admin():
    return send_from_directory(PORTFOLIO_DIR, "admin.html")


@app.route("/<path:path>")
def serve_static(path: str):
    return send_from_directory(PORTFOLIO_DIR, path)


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "5000"))
    debug = os.environ.get("FLASK_DEBUG", "0") == "1"
    app.run(host="0.0.0.0", port=port, debug=debug)
