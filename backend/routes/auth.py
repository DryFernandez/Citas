from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from extensions import db, bcrypt
from models import Usuario
from datetime import timedelta

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    
    if not data or not data.get('email') or not data.get('password'):
        return jsonify({'error': 'Email y contraseña son requeridos'}), 400
    
    usuario = Usuario.query.filter_by(email=data['email']).first()
    
    if not usuario or not bcrypt.check_password_hash(usuario.password, data['password']):
        return jsonify({'error': 'Credenciales inválidas'}), 401
    
    if not usuario.activo:
        return jsonify({'error': 'Usuario inactivo'}), 401
    
    # Crear token JWT
    access_token = create_access_token(
        identity=str(usuario.id),
        additional_claims={'rol': usuario.rol},
        expires_delta=timedelta(days=1)
    )
    
    return jsonify({
        'access_token': access_token,
        'usuario': usuario.to_dict()
    }), 200

@auth_bp.route('/me', methods=['GET'])
@jwt_required()
def get_current_user():
    usuario_id = int(get_jwt_identity())
    usuario = Usuario.query.get(usuario_id)
    
    if not usuario:
        return jsonify({'error': 'Usuario no encontrado'}), 404
    
    return jsonify(usuario.to_dict()), 200

@auth_bp.route('/register', methods=['POST'])
@jwt_required()
def register():
    from flask_jwt_extended import get_jwt
    claims = get_jwt()
    
    # Solo los admins pueden crear usuarios
    if claims.get('rol') != 'admin':
        return jsonify({'error': 'No tienes permisos para crear usuarios'}), 403
    
    data = request.get_json()
    
    if not all(key in data for key in ['nombre', 'email', 'password', 'rol']):
        return jsonify({'error': 'Faltan campos requeridos'}), 400
    
    if data['rol'] not in ['vendedor', 'secretario', 'admin']:
        return jsonify({'error': 'Rol inválido'}), 400
    
    # Verificar si el usuario ya existe
    if Usuario.query.filter_by(email=data['email']).first():
        return jsonify({'error': 'El email ya está registrado'}), 400
    
    # Crear nuevo usuario
    hashed_password = bcrypt.generate_password_hash(data['password']).decode('utf-8')
    nuevo_usuario = Usuario(
        nombre=data['nombre'],
        email=data['email'],
        password=hashed_password,
        rol=data['rol']
    )
    
    # Asignar team_id si se proporciona y el rol es vendedor
    if 'team_id' in data and data['team_id'] and data['rol'] == 'vendedor':
        nuevo_usuario.team_id = int(data['team_id'])
    
    db.session.add(nuevo_usuario)
    db.session.commit()
    
    return jsonify({
        'message': 'Usuario creado exitosamente',
        'usuario': nuevo_usuario.to_dict()
    }), 201

@auth_bp.route('/usuarios', methods=['GET'])
@jwt_required()
def get_usuarios():
    from flask_jwt_extended import get_jwt
    claims = get_jwt()
    
    # Solo los admins pueden ver todos los usuarios
    if claims.get('rol') != 'admin':
        return jsonify({'error': 'No tienes permisos'}), 403
    
    usuarios = Usuario.query.all()
    return jsonify([usuario.to_dict() for usuario in usuarios]), 200

@auth_bp.route('/usuarios/<int:usuario_id>', methods=['PUT', 'OPTIONS'])
@jwt_required(optional=True)
def update_usuario(usuario_id):
    # Manejar preflight OPTIONS request
    if request.method == 'OPTIONS':
        return '', 204
    from flask_jwt_extended import get_jwt
    claims = get_jwt()
    
    # Solo los admins pueden actualizar usuarios
    if claims.get('rol') != 'admin':
        return jsonify({'error': 'No tienes permisos'}), 403
    
    usuario = Usuario.query.get(usuario_id)
    if not usuario:
        return jsonify({'error': 'Usuario no encontrado'}), 404
    
    data = request.get_json()
    
    if 'nombre' in data:
        usuario.nombre = data['nombre']
    if 'email' in data:
        usuario.email = data['email']
    if 'rol' in data:
        usuario.rol = data['rol']
    if 'activo' in data:
        usuario.activo = data['activo']
    if 'password' in data and data['password']:
        usuario.password = bcrypt.generate_password_hash(data['password']).decode('utf-8')
    
    # Manejar team_id
    if 'team_id' in data:
        if data['team_id'] and usuario.rol == 'vendedor':
            usuario.team_id = int(data['team_id'])
        else:
            usuario.team_id = None
    
    db.session.commit()
    
    return jsonify({
        'message': 'Usuario actualizado exitosamente',
        'usuario': usuario.to_dict()
    }), 200

@auth_bp.route('/usuarios/<int:usuario_id>', methods=['DELETE', 'OPTIONS'])
@jwt_required(optional=True)
def delete_usuario(usuario_id):
    # Manejar preflight OPTIONS request
    if request.method == 'OPTIONS':
        return '', 204
    from flask_jwt_extended import get_jwt
    claims = get_jwt()
    
    # Solo los admins pueden eliminar usuarios
    if claims.get('rol') != 'admin':
        return jsonify({'error': 'No tienes permisos'}), 403
    
    usuario = Usuario.query.get(usuario_id)
    if not usuario:
        return jsonify({'error': 'Usuario no encontrado'}), 404
    
    # No se puede eliminar el propio usuario
    current_user_id = int(get_jwt_identity())
    if usuario_id == current_user_id:
        return jsonify({'error': 'No puedes eliminar tu propio usuario'}), 400
    
    db.session.delete(usuario)
    db.session.commit()
    
    return jsonify({'message': 'Usuario eliminado exitosamente'}), 200
