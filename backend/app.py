import os
import json
from flask import Flask, request, jsonify
from flask_cors import CORS
from analyzer import analyze_resume

app = Flask(__name__)
CORS(app, origins=["http://localhost:5173", "http://127.0.0.1:5173",
                   "http://localhost:4173", "http://127.0.0.1:4173"])

DATA_DIR = os.path.join(os.path.dirname(__file__), 'data')
HISTORY_FILE = os.path.join(DATA_DIR, 'history.json')

if not os.path.exists(DATA_DIR):
    os.makedirs(DATA_DIR)
    
if not os.path.exists(HISTORY_FILE):
    with open(HISTORY_FILE, 'w') as f:
        json.dump([], f)

def load_history():
    with open(HISTORY_FILE, 'r') as f:
        return json.load(f)

def save_to_history(result):
    history = load_history()
    # Add an ID and timestamp
    from datetime import datetime
    import uuid
    result['id'] = str(uuid.uuid4())
    result['date'] = datetime.now().isoformat()
    history.insert(0, result) # prepending
    with open(HISTORY_FILE, 'w') as f:
        json.dump(history, f, indent=4)
    return result

@app.route('/api/analyze', methods=['POST'])
def analyze():
    if 'file' not in request.files:
        return jsonify({"error": "No file part"}), 400
        
    file = request.files['file']
    if file.filename == '':
        return jsonify({"error": "No selected file"}), 400
        
    job_description = request.form.get('job_description', '')
    
    try:
        # File stream can be read directly
        result = analyze_resume(file, file.filename, job_description)
        # Save to history
        result_with_id = save_to_history(result)
        return jsonify(result_with_id)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/history', methods=['GET'])
def get_history():
    return jsonify(load_history())

@app.route('/api/history/<id>', methods=['DELETE'])
def delete_history(id):
    history = load_history()
    new_history = [item for item in history if item.get('id') != id]
    with open(HISTORY_FILE, 'w') as f:
        json.dump(new_history, f, indent=4)
    return jsonify({"success": True})

if __name__ == '__main__':
    app.run(host="127.0.0.1", port=5000)
