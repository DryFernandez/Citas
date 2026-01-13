from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt
from extensions import db
from models import Team, Usuario, Cita

teams_bp = Blueprint('teams', __name__)

@teams_bp.route('', methods=['GET'])
@jwt_required()
def get_teams():
    """Obtener todos los equipos"""
    teams = Team.query.filter_by(activo=True).all()
    return jsonify([team.to_dict() for team in teams]), 200

@teams_bp.route('/<int:team_id>', methods=['GET'])
@jwt_required()
def get_team(team_id):
    """Obtener un equipo específico con sus vendedores"""
    team = Team.query.get(team_id)
    
    if not team:
        return jsonify({'error': 'Equipo no encontrado'}), 404
    
    vendedores = Usuario.query.filter_by(team_id=team_id, rol='vendedor', activo=True).all()
    
    # Calcular estadísticas del equipo
    citas_confirmadas = Cita.query.join(Usuario).filter(
        Usuario.team_id == team_id,
        Cita.estado == 'confirmada'
    ).count()
    
    return jsonify({
        **team.to_dict(),
        'vendedores': [v.to_dict() for v in vendedores],
        'citas_confirmadas': citas_confirmadas
    }), 200

@teams_bp.route('/<int:team_id>/estadisticas', methods=['GET'])
@jwt_required()
def get_team_estadisticas(team_id):
    """Obtener estadísticas detalladas del equipo"""
    team = Team.query.get(team_id)
    
    if not team:
        return jsonify({'error': 'Equipo no encontrado'}), 404
    
    # Obtener vendedores del equipo
    vendedores = Usuario.query.filter_by(team_id=team_id, rol='vendedor', activo=True).all()
    
    # Estadísticas por vendedor
    vendedores_stats = []
    for vendedor in vendedores:
        total_citas = Cita.query.filter_by(vendedor_id=vendedor.id).count()
        confirmadas = Cita.query.filter_by(vendedor_id=vendedor.id, estado='confirmada').count()
        pendientes = Cita.query.filter_by(vendedor_id=vendedor.id, estado='pendiente').count()
        canceladas = Cita.query.filter_by(vendedor_id=vendedor.id, estado='cancelada').count()
        
        vendedores_stats.append({
            'vendedor_id': vendedor.id,
            'vendedor_nombre': vendedor.nombre,
            'total_citas': total_citas,
            'confirmadas': confirmadas,
            'pendientes': pendientes,
            'canceladas': canceladas
        })
    
    # Estadísticas totales del equipo
    total_confirmadas = sum(v['confirmadas'] for v in vendedores_stats)
    total_pendientes = sum(v['pendientes'] for v in vendedores_stats)
    total_canceladas = sum(v['canceladas'] for v in vendedores_stats)
    
    return jsonify({
        'team': team.to_dict(),
        'total_confirmadas': total_confirmadas,
        'total_pendientes': total_pendientes,
        'total_canceladas': total_canceladas,
        'vendedores': vendedores_stats
    }), 200

@teams_bp.route('', methods=['POST'])
@jwt_required()
def create_team():
    """Crear un nuevo equipo (solo admin)"""
    claims = get_jwt()
    
    if claims.get('rol') != 'admin':
        return jsonify({'error': 'No tienes permisos para crear equipos'}), 403
    
    data = request.get_json()
    
    if not data or not data.get('nombre'):
        return jsonify({'error': 'El nombre del equipo es requerido'}), 400
    
    # Verificar si ya existe un equipo con ese nombre
    existing_team = Team.query.filter_by(nombre=data['nombre']).first()
    if existing_team:
        return jsonify({'error': 'Ya existe un equipo con ese nombre'}), 400
    
    nuevo_team = Team(
        nombre=data['nombre'],
        descripcion=data.get('descripcion', '')
    )
    
    db.session.add(nuevo_team)
    db.session.commit()
    
    return jsonify({
        'message': 'Equipo creado exitosamente',
        'team': nuevo_team.to_dict()
    }), 201

@teams_bp.route('/<int:team_id>', methods=['PUT'])
@jwt_required()
def update_team(team_id):
    """Actualizar un equipo (solo admin)"""
    claims = get_jwt()
    
    if claims.get('rol') != 'admin':
        return jsonify({'error': 'No tienes permisos para actualizar equipos'}), 403
    
    team = Team.query.get(team_id)
    
    if not team:
        return jsonify({'error': 'Equipo no encontrado'}), 404
    
    data = request.get_json()
    
    if 'nombre' in data:
        # Verificar si el nombre ya está en uso por otro equipo
        existing_team = Team.query.filter_by(nombre=data['nombre']).first()
        if existing_team and existing_team.id != team_id:
            return jsonify({'error': 'Ya existe un equipo con ese nombre'}), 400
        team.nombre = data['nombre']
    
    if 'descripcion' in data:
        team.descripcion = data['descripcion']
    
    if 'activo' in data:
        team.activo = data['activo']
    
    db.session.commit()
    
    return jsonify({
        'message': 'Equipo actualizado exitosamente',
        'team': team.to_dict()
    }), 200

@teams_bp.route('/<int:team_id>', methods=['DELETE'])
@jwt_required()
def delete_team(team_id):
    """Eliminar (desactivar) un equipo (solo admin)"""
    claims = get_jwt()
    
    if claims.get('rol') != 'admin':
        return jsonify({'error': 'No tienes permisos para eliminar equipos'}), 403
    
    team = Team.query.get(team_id)
    
    if not team:
        return jsonify({'error': 'Equipo no encontrado'}), 404
    
    # Verificar si hay vendedores asignados
    vendedores_count = Usuario.query.filter_by(team_id=team_id, activo=True).count()
    if vendedores_count > 0:
        return jsonify({'error': f'No se puede eliminar el equipo porque tiene {vendedores_count} vendedor(es) asignado(s)'}), 400
    
    # Desactivar en lugar de eliminar
    team.activo = False
    db.session.commit()
    
    return jsonify({'message': 'Equipo eliminado exitosamente'}), 200

@teams_bp.route('/ranking', methods=['GET'])
@jwt_required()
def get_teams_ranking():
    """Obtener ranking de equipos por citas confirmadas"""
    teams = Team.query.filter_by(activo=True).all()
    
    ranking = []
    for team in teams:
        citas_confirmadas = Cita.query.join(Usuario).filter(
            Usuario.team_id == team.id,
            Cita.estado == 'confirmada'
        ).count()
        
        ranking.append({
            'team_id': team.id,
            'team_nombre': team.nombre,
            'citas_confirmadas': citas_confirmadas,
            'num_vendedores': len([u for u in team.usuarios if u.rol == 'vendedor' and u.activo])
        })
    
    # Ordenar por citas confirmadas descendente
    ranking.sort(key=lambda x: x['citas_confirmadas'], reverse=True)
    
    return jsonify(ranking), 200
