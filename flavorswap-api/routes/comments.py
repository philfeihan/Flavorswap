from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from database import get_db

comments_bp = Blueprint('comments', __name__)

@comments_bp.route('/<int:recipe_id>', methods=['GET'])
def get_comments(recipe_id):
    conn = get_db()
    comments = conn.execute(
        '''SELECT c.id, c.text, c.likes, c.created_at,
           u.username, u.id as user_id
           FROM comments c
           JOIN users u ON c.user_id = u.id
           WHERE c.recipe_id = ?
           ORDER BY c.created_at DESC''',
        (recipe_id,)
    ).fetchall()
    conn.close()
    return jsonify([dict(c) for c in comments]), 200

@comments_bp.route('/<int:recipe_id>', methods=['POST'])
@jwt_required()
def post_comment(recipe_id):
    user_id = get_jwt_identity()
    data = request.get_json()
    text = data.get('text')

    if not text:
        return jsonify({'error': 'Text is required'}), 400

    conn = get_db()
    cursor = conn.execute(
        'INSERT INTO comments (recipe_id, user_id, text) VALUES (?, ?, ?)',
        (recipe_id, user_id, text)
    )
    comment_id = cursor.lastrowid
    conn.commit()

    comment = conn.execute(
        '''SELECT c.id, c.text, c.likes, c.created_at,
           u.username, u.id as user_id
           FROM comments c
           JOIN users u ON c.user_id = u.id
           WHERE c.id = ?''',
        (comment_id,)
    ).fetchone()
    conn.close()
    return jsonify(dict(comment)), 201

@comments_bp.route('/<int:comment_id>/like', methods=['POST'])
@jwt_required()
def like_comment(comment_id):
    conn = get_db()
    conn.execute('UPDATE comments SET likes = likes + 1 WHERE id = ?', (comment_id,))
    conn.commit()
    comment = conn.execute('SELECT * FROM comments WHERE id = ?', (comment_id,)).fetchone()
    conn.close()
    return jsonify({'likes': comment['likes']}), 200

@comments_bp.route('/<int:comment_id>', methods=['DELETE'])
@jwt_required()
def delete_comment(comment_id):
    user_id = get_jwt_identity()
    conn = get_db()
    comment = conn.execute(
        'SELECT * FROM comments WHERE id = ? AND user_id = ?', (comment_id, user_id)
    ).fetchone()

    if not comment:
        conn.close()
        return jsonify({'error': 'Comment not found or unauthorized'}), 404

    conn.execute('DELETE FROM comments WHERE id = ?', (comment_id,))
    conn.commit()
    conn.close()
    return jsonify({'message': 'Comment deleted'}), 200
