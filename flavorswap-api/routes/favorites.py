
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from database import get_db

favorites_bp = Blueprint('favorites', __name__)

@favorites_bp.route('', methods=['GET'])
@jwt_required()
def get_favorites():
    user_id = get_jwt_identity()
    conn = get_db()
    favorites = conn.execute(
        '''SELECT r.* FROM recipes r
           JOIN favorites f ON r.id = f.recipe_id
           WHERE f.user_id = ?
           ORDER BY f.created_at DESC''',
        (user_id,)
    ).fetchall()
    conn.close()
    return jsonify([dict(f) for f in favorites]), 200

@favorites_bp.route('/<int:recipe_id>', methods=['POST'])
@jwt_required()
def add_favorite(recipe_id):
    user_id = get_jwt_identity()
    conn = get_db()
    try:
        conn.execute(
            'INSERT INTO favorites (user_id, recipe_id) VALUES (?, ?)',
            (user_id, recipe_id)
        )
        conn.commit()
        conn.close()
        return jsonify({'message': 'Added to favorites'}), 201
    except:
        conn.close()
        return jsonify({'error': 'Already in favorites'}), 409

@favorites_bp.route('/<int:recipe_id>', methods=['DELETE'])
@jwt_required()
def remove_favorite(recipe_id):
    user_id = get_jwt_identity()
    conn = get_db()
    conn.execute(
        'DELETE FROM favorites WHERE user_id = ? AND recipe_id = ?',
        (user_id, recipe_id)
    )
    conn.commit()
    conn.close()
    return jsonify({'message': 'Removed from favorites'}), 200
