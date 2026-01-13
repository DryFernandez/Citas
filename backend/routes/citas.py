from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity, get_jwt
from extensions import db, mail
from models import Cita, Usuario
from datetime import datetime, date, time
import random
import string
from flask_mail import Message

citas_bp = Blueprint('citas', __name__)

def generar_codigo():
    """Genera un código aleatorio de 6 dígitos"""
    return ''.join(random.choices(string.digits, k=6))

def enviar_email_codigo(email, codigo, nombre_cliente, fecha, hora):
    """Envía el email con el código de verificación"""
    try:
        msg = Message(
            'Código de verificación - Cita Dealer',
            recipients=[email]
        )
        msg.html = f"""
        <html>
            <body style="font-family: Arial, sans-serif; padding: 20px;">
                <h2>Confirmación de Cita</h2>
                <p>Estimado/a <strong>{nombre_cliente}</strong>,</p>
                <p>Su cita ha sido agendada exitosamente para:</p>
                <ul>
                    <li><strong>Fecha:</strong> {fecha}</li>
                    <li><strong>Hora:</strong> {hora}</li>
                </ul>
                <p>Su código de verificación es:</p>
                <h1 style="color: #333; background: #f0f0f0; padding: 15px; text-align: center; letter-spacing: 5px;">
                    {codigo}
                </h1>
                <p>Por favor, presente este código al llegar a nuestra concesionaria.</p>
                <p><em>Este código es confidencial y no debe ser compartido.</em></p>
                <br>
                <p>Gracias por su preferencia.</p>
            </body>
        </html>
        """
        mail.send(msg)
        return True
    except Exception as e:
        print(f"Error enviando email: {str(e)}")
        return False

@citas_bp.route('', methods=['POST'])
@jwt_required()
def crear_cita():
    usuario_id = int(get_jwt_identity())
    claims = get_jwt()
    
    # Solo los vendedores pueden crear citas
    if claims.get('rol') != 'vendedor':
        return jsonify({'error': 'Solo los vendedores pueden crear citas'}), 403
    
    data = request.get_json()
    
    required_fields = ['cliente_nombre', 'cliente_cedula', 'cliente_email', 'cliente_telefono', 
                      'fecha', 'hora', 'tipo_servicio']
    
    if not all(field in data for field in required_fields):
        return jsonify({'error': 'Faltan campos requeridos'}), 400
    
    # Generar código único
    codigo = generar_codigo()
    while Cita.query.filter_by(codigo_verificacion=codigo).first():
        codigo = generar_codigo()
    
    # Parsear fecha y hora
    try:
        fecha_cita = datetime.strptime(data['fecha'], '%Y-%m-%d').date()
        hora_cita = datetime.strptime(data['hora'], '%H:%M').time()
    except ValueError:
        return jsonify({'error': 'Formato de fecha u hora inválido'}), 400
    
    # Crear la cita
    nueva_cita = Cita(
        vendedor_id=usuario_id,
        cliente_nombre=data['cliente_nombre'],
        cliente_cedula=data['cliente_cedula'],
        cliente_email=data['cliente_email'],
        cliente_telefono=data['cliente_telefono'],
        fecha=fecha_cita,
        hora=hora_cita,
        tipo_servicio=data['tipo_servicio'],
        vehiculo_interes=data.get('vehiculo_interes', ''),
        notas=data.get('notas', ''),
        codigo_verificacion=codigo,
        estado='pendiente'
    )
    
    db.session.add(nueva_cita)
    db.session.commit()
    
    # Enviar email con código
    email_enviado = enviar_email_codigo(
        data['cliente_email'],
        codigo,
        data['cliente_nombre'],
        data['fecha'],
        data['hora']
    )
    
    return jsonify({
        'message': 'Cita creada exitosamente',
        'cita': nueva_cita.to_dict(),
        'email_enviado': email_enviado
    }), 201

@citas_bp.route('', methods=['GET'])
@jwt_required()
def get_citas():
    try:
        usuario_id = int(get_jwt_identity())
        claims = get_jwt()
        rol = claims.get('rol')
        
        # Obtener parámetros de filtro
        nombre = request.args.get('nombre', '').strip()
        cedula = request.args.get('cedula', '').strip()
        fecha_desde = request.args.get('fecha_desde', '').strip()
        fecha_hasta = request.args.get('fecha_hasta', '').strip()
        vehiculo = request.args.get('vehiculo', '').strip()
        estado = request.args.get('estado', '').strip()
        
        print(f"DEBUG - Usuario ID: {usuario_id}, Rol: {rol}")
        print(f"DEBUG - Filtros: nombre={nombre}, cedula={cedula}, fecha_desde={fecha_desde}, fecha_hasta={fecha_hasta}, vehiculo={vehiculo}, estado={estado}")
        
        # Filtrar por rol
        if rol == 'vendedor':
            # Los vendedores solo ven sus propias citas
            query = Cita.query.filter_by(vendedor_id=usuario_id)
        else:
            # Secretarios y admins ven todas las citas
            query = Cita.query
        
        # Aplicar filtros adicionales
        if nombre:
            query = query.filter(Cita.cliente_nombre.ilike(f'%{nombre}%'))
        
        if cedula:
            query = query.filter(Cita.cliente_cedula.ilike(f'%{cedula}%'))
        
        if vehiculo:
            query = query.filter(Cita.vehiculo_interes.ilike(f'%{vehiculo}%'))
        
        if estado:
            query = query.filter_by(estado=estado)
        
        if fecha_desde:
            try:
                fecha_desde_obj = datetime.strptime(fecha_desde, '%Y-%m-%d').date()
                query = query.filter(Cita.fecha >= fecha_desde_obj)
            except ValueError:
                pass
        
        if fecha_hasta:
            try:
                fecha_hasta_obj = datetime.strptime(fecha_hasta, '%Y-%m-%d').date()
                query = query.filter(Cita.fecha <= fecha_hasta_obj)
            except ValueError:
                pass
        
        # Ordenar por fecha descendente
        citas = query.order_by(Cita.fecha.desc(), Cita.hora.desc()).all()
        
        print(f"DEBUG - Citas encontradas: {len(citas)}")
        return jsonify([cita.to_dict() for cita in citas]), 200
    except Exception as e:
        print(f"ERROR en get_citas: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500

@citas_bp.route('/verificar/<codigo>', methods=['GET'])
@jwt_required()
def verificar_codigo(codigo):
    claims = get_jwt()
    
    # Solo secretarios y admins pueden verificar códigos
    if claims.get('rol') not in ['secretario', 'admin']:
        return jsonify({'error': 'No tienes permisos para verificar códigos'}), 403
    
    cita = Cita.query.filter_by(codigo_verificacion=codigo).first()
    
    if not cita:
        return jsonify({'error': 'Código inválido'}), 404
    
    return jsonify(cita.to_dict()), 200

@citas_bp.route('/<int:cita_id>/confirmar', methods=['PUT'])
@jwt_required()
def confirmar_cita(cita_id):
    usuario_id = int(get_jwt_identity())
    claims = get_jwt()
    
    # Solo secretarios y admins pueden confirmar citas
    if claims.get('rol') not in ['secretario', 'admin']:
        return jsonify({'error': 'No tienes permisos para confirmar citas'}), 403
    
    cita = Cita.query.get(cita_id)
    
    if not cita:
        return jsonify({'error': 'Cita no encontrada'}), 404
    
    cita.estado = 'confirmada'
    cita.confirmada_por = usuario_id
    db.session.commit()
    
    return jsonify({
        'message': 'Cita confirmada exitosamente',
        'cita': cita.to_dict()
    }), 200

@citas_bp.route('/<int:cita_id>/cancelar', methods=['PUT'])
@jwt_required()
def cancelar_cita(cita_id):
    usuario_id = int(get_jwt_identity())
    claims = get_jwt()
    
    # Secretarios y admins pueden cancelar cualquier cita
    # Vendedores solo pueden cancelar sus propias citas
    cita = Cita.query.get(cita_id)
    
    if not cita:
        return jsonify({'error': 'Cita no encontrada'}), 404
    
    rol = claims.get('rol')
    if rol == 'vendedor' and cita.vendedor_id != usuario_id:
        return jsonify({'error': 'No tienes permisos para cancelar esta cita'}), 403
    
    cita.estado = 'cancelada'
    cita.confirmada_por = usuario_id
    db.session.commit()
    
    return jsonify({
        'message': 'Cita cancelada exitosamente',
        'cita': cita.to_dict()
    }), 200

@citas_bp.route('/<int:cita_id>', methods=['PUT'])
@jwt_required()
def actualizar_cita(cita_id):
    usuario_id = get_jwt_identity()
    claims = get_jwt()
    
    cita = Cita.query.get(cita_id)
    
    if not cita:
        return jsonify({'error': 'Cita no encontrada'}), 404
    
    # Solo el vendedor dueño o admin puede actualizar
    rol = claims.get('rol')
    if rol == 'vendedor' and cita.vendedor_id != usuario_id:
        return jsonify({'error': 'No tienes permisos para actualizar esta cita'}), 403
    
    data = request.get_json()
    
    # Actualizar campos
    if 'cliente_nombre' in data:
        cita.cliente_nombre = data['cliente_nombre']
    if 'cliente_email' in data:
        cita.cliente_email = data['cliente_email']
    if 'cliente_telefono' in data:
        cita.cliente_telefono = data['cliente_telefono']
    if 'fecha' in data:
        cita.fecha = datetime.strptime(data['fecha'], '%Y-%m-%d').date()
    if 'hora' in data:
        cita.hora = datetime.strptime(data['hora'], '%H:%M').time()
    if 'tipo_servicio' in data:
        cita.tipo_servicio = data['tipo_servicio']
    if 'vehiculo_interes' in data:
        cita.vehiculo_interes = data['vehiculo_interes']
    if 'notas' in data:
        cita.notas = data['notas']
    
    db.session.commit()
    
    return jsonify({
        'message': 'Cita actualizada exitosamente',
        'cita': cita.to_dict()
    }), 200

@citas_bp.route('/<int:cita_id>', methods=['DELETE'])
@jwt_required()
def eliminar_cita(cita_id):
    claims = get_jwt()
    
    # Solo admins pueden eliminar citas
    if claims.get('rol') != 'admin':
        return jsonify({'error': 'Solo los administradores pueden eliminar citas'}), 403
    
    cita = Cita.query.get(cita_id)
    
    if not cita:
        return jsonify({'error': 'Cita no encontrada'}), 404
    
    db.session.delete(cita)
    db.session.commit()
    
    return jsonify({'message': 'Cita eliminada exitosamente'}), 200

@citas_bp.route('/estadisticas', methods=['GET'])
@jwt_required()
def get_estadisticas():
    usuario_id = int(get_jwt_identity())
    claims = get_jwt()
    rol = claims.get('rol')
    
    # Estadísticas según el rol
    if rol == 'vendedor':
        total = Cita.query.filter_by(vendedor_id=usuario_id).count()
        pendientes = Cita.query.filter_by(vendedor_id=usuario_id, estado='pendiente').count()
        confirmadas = Cita.query.filter_by(vendedor_id=usuario_id, estado='confirmada').count()
        canceladas = Cita.query.filter_by(vendedor_id=usuario_id, estado='cancelada').count()
    else:
        total = Cita.query.count()
        pendientes = Cita.query.filter_by(estado='pendiente').count()
        confirmadas = Cita.query.filter_by(estado='confirmada').count()
        canceladas = Cita.query.filter_by(estado='cancelada').count()
    
    return jsonify({
        'total': total,
        'pendientes': pendientes,
        'confirmadas': confirmadas,
        'canceladas': canceladas
    }), 200
