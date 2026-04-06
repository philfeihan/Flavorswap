import os
from flask import Flask, send_from_directory
from flask_jwt_extended import JWTManager
from flask_cors import CORS
from dotenv import load_dotenv
from database import init_db
from routes.auth import auth_bp
from routes.recipes import recipes_bp
from routes.comments import comments_bp
from routes.favorites import favorites_bp

load_dotenv()

app = Flask(__name__)
app.config['JWT_SECRET_KEY'] = os.getenv('JWT_SECRET_KEY', 'fallback_secret')

JWTManager(app)
CORS(app)

@app.route('/static/<path:filename>')
def static_files(filename):
    return send_from_directory('static', filename)

@app.route('/admin')
def admin():
    return send_from_directory('templates', 'admin.html')

@app.route('/api/upload', methods=['POST'])
def upload_image():
    if 'file' not in request.files:
        return jsonify({'error': 'No file'}), 400
    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'No file selected'}), 400
    filename = file.filename.replace(' ', '_')
    file.save(os.path.join('static', filename))
    return jsonify({'url': f'http://localhost:5051/static/{filename}'}), 200

app.register_blueprint(auth_bp, url_prefix='/api/auth')
app.register_blueprint(recipes_bp, url_prefix='/api/recipes')
app.register_blueprint(comments_bp, url_prefix='/api/comments')
app.register_blueprint(favorites_bp, url_prefix='/api/favorites')

if __name__ == '__main__':
    init_db()
    app.run(host='0.0.0.0', port=int(os.getenv('PORT', 5051)), debug=True)

