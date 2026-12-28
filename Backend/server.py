import os
import sys

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if ROOT_DIR not in sys.path:
    sys.path.insert(0, ROOT_DIR)

from flask import Flask, request, jsonify
from agent.graph import run_agent, FALLBACK_REPLY

app = Flask(__name__)

@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok"})

@app.route("/reply", methods=["POST"])
def handle_reply():
    data = request.get_json(silent=True) or {}
    sender = data.get("sender")
    incoming = str(data.get("message", "")).strip()

    if not sender or not incoming:
        return jsonify({"error": "sender and message required"}), 400

    try:
        output = run_agent(sender_id=sender, message_text=incoming)
        return jsonify(output)
    except Exception as e:
        print("Backend error:", e)
        return jsonify({"reply": FALLBACK_REPLY, "route": "error"})

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=False)