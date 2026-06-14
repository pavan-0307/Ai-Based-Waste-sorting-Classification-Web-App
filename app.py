from flask import Flask, request, jsonify, render_template, send_from_directory
import base64, json
from io import BytesIO
from model import MyModel
import numpy as np
import os
from math import floor
import json
from pymongo import MongoClient
from flask_cors import CORS
from datetime import datetime

# declare constants
HOST = '0.0.0.0'

# initialize flask application
app = Flask(__name__, static_folder='project/dist', static_url_path='')
CORS(app) # Enable CORS for development
app.config['UPLOAD_FOLDER'] = 'uploads'

# Ensure uploads directory exists
if not os.path.exists(app.config['UPLOAD_FOLDER']):
    os.makedirs(app.config['UPLOAD_FOLDER'])

# MongoDB Setup
try:
    client = MongoClient('mongodb://localhost:27017/')
    db = client['waste_sorting_db']
    users_collection = db['users']
    feedback_collection = db['feedback']
    history_collection = db['history']
    print("Connected to MongoDB")
except Exception as e:
    print(f"Error connecting to MongoDB: {e}")

# Read model to keep it ready all the time
model =  MyModel('cnn2.pth', 'cpu')
CLASS_MAPPING = ['metal', 'plastic', 'cardboard', 'paper', 'trash', 'glass']

# Make the prediction human-readable
img_class_map = None
with open('index_to_name.json') as f:
            img_class_map = json.load(f)


def render_prediction(index):
    stridx = str(index)
    class_name = 'Unknown'
    if img_class_map is not None:
        if stridx in img_class_map:
            class_name = img_class_map[stridx][0]

    return class_name

# Serve React App
@app.route('/', defaults={'path': ''})
@app.route('/<path:path>')
def serve(path):
    if path != "" and os.path.exists(app.static_folder + '/' + path):
        return send_from_directory(app.static_folder, path)
    else:
        return send_from_directory(app.static_folder, 'index.html')

# API Routes
@app.route('/api/register', methods=['POST'])
def register():
    data = request.json or {}
    name = data.get('name', '').strip()
    email = data.get('email', '').strip().lower()
    password = data.get('password', '')

    if not name or not email or not password:
        return jsonify({'error': 'Name, email and password are required'}), 400

    if len(password) < 8:
        return jsonify({'error': 'Password must be at least 8 characters'}), 400

    if users_collection.find_one({'email': email}):
        return jsonify({'error': 'User already exists'}), 400

    user = {
        'name': name,
        'email': email,
        'password': password  # In production, hash this
    }
    result = users_collection.insert_one(user)
    return jsonify({'message': 'User registered successfully', 'user': {'id': str(result.inserted_id), 'name': user['name'], 'email': user['email']}}), 201

@app.route('/api/login', methods=['POST'])
def login():
    data = request.json
    user = users_collection.find_one({'email': data['email'], 'password': data['password']})
    if user:
        return jsonify({'message': 'Login successful', 'user': {'id': str(user['_id']), 'name': user['name'], 'email': user['email']}}), 200
    return jsonify({'error': 'Invalid credentials'}), 401

@app.route('/api/feedback', methods=['POST'])
def feedback():
    data = request.json
    feedback_collection.insert_one(data)
    return jsonify({'message': 'Feedback received'}), 201

@app.route('/api/classify', methods=['POST'])
def classify():
    if 'file' not in request.files:
        return jsonify({'error': 'No file part'}), 400
    
    f = request.files['file']
    user_id = request.form.get('user_id', '')
    filename = f.filename
    saveLocation = os.path.join(app.config['UPLOAD_FOLDER'], filename)
    f.save(saveLocation)
    
    try:
        inference, confidence = model.infer(saveLocation)
        class_name = render_prediction(inference)
        confidence = floor(confidence * 10000) / 100
        
        # Cleanup
        try:
            os.remove(saveLocation)
        except Exception as e:
            print(f"Error removing file: {e}")

        # Save to history
        try:
            history_item = {
                'category': class_name,
                'confidence': confidence,
                'timestamp': datetime.now().isoformat(),
                'user_id': user_id
            }
            history_collection.insert_one(history_item)
        except Exception as e:
            print(f"Error saving to history: {e}")

        # Mocking additional data for the frontend based on class
        result = {
            'category': class_name.capitalize(),
            'confidence': confidence,
            'material': f'{class_name.capitalize()} Material',
            'disposal': 'Recycling Bin' if class_name in ['paper', 'cardboard', 'glass', 'metal', 'plastic'] else 'Trash Bin',
            'instructions': [
                f'Clean the {class_name} item',
                'Place in the appropriate bin'
            ],
            'nearbyCenter': 'Local Recycling Center'
        }
        
        return jsonify(result), 200
        
    except Exception as e:
        print(f"Error during inference: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/stats', methods=['GET'])
def get_stats():
    try:
        user_id = request.args.get('user_id', '')
        query = {'user_id': user_id} if user_id else {}

        total_items = history_collection.count_documents(query)
        
        recyclable_categories = ['paper', 'cardboard', 'glass', 'metal', 'plastic']
        recycled_query = {**query, 'category': {'$in': recyclable_categories}}
        recycled_items = history_collection.count_documents(recycled_query)
        
        co2_saved = round(recycled_items * 0.15, 1)
        eco_score = recycled_items * 10
        
        # Recent activity
        recent_cursor = history_collection.find(query).sort('timestamp', -1).limit(5)
        recent_activity = []
        for doc in recent_cursor:
            recent_activity.append({
                'id': str(doc['_id']),
                'item': f"{doc['category'].capitalize()} Item",
                'category': doc['category'].capitalize(),
                'time': doc['timestamp'],
                'type': 'classification'
            })
            
        return jsonify({
            'total_items': total_items,
            'recycled_items': recycled_items,
            'co2_saved': co2_saved,
            'eco_score': eco_score,
            'recent_activity': recent_activity
        }), 200
    except Exception as e:
        print(f"Error fetching stats: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/history', methods=['GET'])
def get_history():
    try:
        user_id = request.args.get('user_id', '')
        query = {'user_id': user_id} if user_id else {}

        cursor = history_collection.find(query).sort('timestamp', -1)
        history = []
        for doc in cursor:
            history.append({
                'id': str(doc['_id']),
                'category': doc['category'],
                'confidence': doc['confidence'],
                'timestamp': doc['timestamp']
            })
        return jsonify(history), 200
    except Exception as e:
        print(f"Error fetching history: {e}")
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    port = int(os.environ.get("PORT", 5000))
    app.run(host='0.0.0.0', port=port, debug=False, use_reloader=False)
