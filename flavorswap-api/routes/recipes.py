from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from database import get_db

recipes_bp = Blueprint('recipes', __name__)

@recipes_bp.route('', methods=['GET'])
def get_recipes():
    category = request.args.get('category')
    conn = get_db()

    if category and category != 'all':
        recipes = conn.execute(
            'SELECT * FROM recipes WHERE category = ? ORDER BY created_at DESC',
            (category,)
        ).fetchall()
    else:
        recipes = conn.execute(
            'SELECT * FROM recipes ORDER BY created_at DESC'
        ).fetchall()

    conn.close()
    return jsonify([dict(r) for r in recipes]), 200

@recipes_bp.route('/<int:recipe_id>', methods=['GET'])
def get_recipe(recipe_id):
    conn = get_db()
    recipe = conn.execute('SELECT * FROM recipes WHERE id = ?', (recipe_id,)).fetchone()

    if not recipe:
        conn.close()
        return jsonify({'error': 'Recipe not found'}), 404

    original = conn.execute(
        'SELECT * FROM ingredients WHERE recipe_id = ? AND type = ?',
        (recipe_id, 'original')
    ).fetchall()

    na = conn.execute(
        'SELECT * FROM ingredients WHERE recipe_id = ? AND type = ?',
        (recipe_id, 'na')
    ).fetchall()

    conn.close()
    return jsonify({
        **dict(recipe),
        'originalIngredients': [dict(i) for i in original],
        'naIngredients': [dict(i) for i in na]
    }), 200

@recipes_bp.route('', methods=['POST'])
@jwt_required()
def create_recipe():
    user_id = get_jwt_identity()
    data = request.get_json()

    name = data.get('name')
    if not name:
        return jsonify({'error': 'Name is required'}), 400

    conn = get_db()
    cursor = conn.execute(
        'INSERT INTO recipes (name, origin, description, image_url, kcal, category, user_id) VALUES (?, ?, ?, ?, ?, ?, ?)',
        (name, data.get('origin'), data.get('description'), data.get('image_url'), data.get('kcal'), data.get('category'), user_id)
    )
    recipe_id = cursor.lastrowid

    for ing in data.get('originalIngredients', []):
        conn.execute(
            'INSERT INTO ingredients (recipe_id, name, amount, type) VALUES (?, ?, ?, ?)',
            (recipe_id, ing['name'], ing['amount'], 'original')
        )

    for ing in data.get('naIngredients', []):
        conn.execute(
            'INSERT INTO ingredients (recipe_id, name, amount, type) VALUES (?, ?, ?, ?)',
            (recipe_id, ing['name'], ing['amount'], 'na')
        )

    conn.commit()
    conn.close()
    return jsonify({'message': 'Recipe created', 'id': recipe_id}), 201

@recipes_bp.route('/<int:recipe_id>', methods=['DELETE'])
@jwt_required()
def delete_recipe(recipe_id):
    user_id = get_jwt_identity()
    conn = get_db()
    recipe = conn.execute('SELECT * FROM recipes WHERE id = ? AND user_id = ?', (recipe_id, user_id)).fetchone()

    if not recipe:
        conn.close()
        return jsonify({'error': 'Recipe not found or unauthorized'}), 404

    conn.execute('DELETE FROM recipes WHERE id = ?', (recipe_id,))
    conn.commit()
    conn.close()
    return jsonify({'message': 'Recipe deleted'}), 200
