from extensions import db
from datetime import datetime

class Team(db.Model):
    __tablename__ = 'teams'
    
    id = db.Column(db.Integer, primary_key=True)
    nombre = db.Column(db.String(100), unique=True, nullable=False)
    descripcion = db.Column(db.Text)
    activo = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relación con usuarios
    usuarios = db.relationship('Usuario', backref='team', lazy=True)
    
    def to_dict(self):
        return {
            'id': self.id,
            'nombre': self.nombre,
            'descripcion': self.descripcion,
            'activo': self.activo,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'num_vendedores': len([u for u in self.usuarios if u.rol == 'vendedor'])
        }

class Usuario(db.Model):
    __tablename__ = 'usuarios'
    
    id = db.Column(db.Integer, primary_key=True)
    nombre = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password = db.Column(db.String(255), nullable=False)
    rol = db.Column(db.Enum('vendedor', 'secretario', 'admin'), nullable=False)
    team_id = db.Column(db.Integer, db.ForeignKey('teams.id'), nullable=True)
    activo = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'nombre': self.nombre,
            'email': self.email,
            'rol': self.rol,
            'team_id': self.team_id,
            'team_nombre': self.team.nombre if self.team else None,
            'activo': self.activo,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

class Cita(db.Model):
    __tablename__ = 'citas'
    
    id = db.Column(db.Integer, primary_key=True)
    vendedor_id = db.Column(db.Integer, db.ForeignKey('usuarios.id'), nullable=False)
    
    # Información del cliente
    cliente_nombre = db.Column(db.String(100), nullable=False)
    cliente_cedula = db.Column(db.String(20), nullable=False)
    cliente_email = db.Column(db.String(120), nullable=False)
    cliente_telefono = db.Column(db.String(20), nullable=False)
    
    # Información de la cita
    fecha = db.Column(db.Date, nullable=False)
    hora = db.Column(db.Time, nullable=False)
    tipo_servicio = db.Column(db.String(100), nullable=False)
    vehiculo_interes = db.Column(db.String(200))
    notas = db.Column(db.Text)
    
    # Control de cita
    codigo_verificacion = db.Column(db.String(6), unique=True, nullable=False)
    estado = db.Column(db.Enum('pendiente', 'confirmada', 'cancelada', 'completada'), default='pendiente')
    
    # Auditoría
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    confirmada_por = db.Column(db.Integer, db.ForeignKey('usuarios.id'), nullable=True)
    
    # Relaciones con foreign_keys específicas
    vendedor = db.relationship('Usuario', foreign_keys=[vendedor_id], backref='citas_vendedor')
    confirmador = db.relationship('Usuario', foreign_keys=[confirmada_por], backref='citas_confirmadas')
    
    def to_dict(self):
        return {
            'id': self.id,
            'vendedor_id': self.vendedor_id,
            'vendedor_nombre': self.vendedor.nombre if self.vendedor else None,
            'vendedor_team': self.vendedor.team.nombre if self.vendedor and self.vendedor.team else None,
            'cliente_nombre': self.cliente_nombre,
            'cliente_cedula': self.cliente_cedula,
            'cliente_email': self.cliente_email,
            'cliente_telefono': self.cliente_telefono,
            'fecha': self.fecha.isoformat() if self.fecha else None,
            'hora': self.hora.strftime('%H:%M') if self.hora else None,
            'tipo_servicio': self.tipo_servicio,
            'vehiculo_interes': self.vehiculo_interes,
            'notas': self.notas,
            'estado': self.estado,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }
