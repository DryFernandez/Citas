from flask import Flask, jsonify
from flask_cors import CORS
from config import config
from extensions import db, bcrypt, jwt, mail
from routes.auth import auth_bp
from routes.citas import citas_bp
from routes.teams import teams_bp

def create_app(config_name='default'):
    app = Flask(__name__)
    
    # Configuración
    app.config.from_object(config[config_name])
    app.config['JSON_AS_ASCII'] = False
    
    # CORS
    CORS(app, resources={
        r"/api/*": {
            "origins": ["http://localhost:5173", "http://localhost:3000"],
            "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
            "allow_headers": ["Content-Type", "Authorization"],
            "supports_credentials": True,
            "expose_headers": ["Content-Type", "Authorization"]
        }
    })
    
    # Inicializar extensiones
    db.init_app(app)
    bcrypt.init_app(app)
    jwt.init_app(app)
    mail.init_app(app)
    
    # Registrar blueprints
    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(citas_bp, url_prefix='/api/citas')
    app.register_blueprint(teams_bp, url_prefix='/api/teams')
    
    # Manejadores de error JWT
    @jwt.invalid_token_loader
    def invalid_token_callback(error_string):
        print(f"❌ JWT - Token inválido: {error_string}")
        return jsonify({
            'error': 'Token inválido',
            'message': error_string
        }), 401
    
    @jwt.unauthorized_loader
    def unauthorized_callback(error_string):
        print(f"❌ JWT - No autorizado: {error_string}")
        return jsonify({
            'error': 'Token no proporcionado',
            'message': error_string
        }), 401
    
    @jwt.expired_token_loader
    def expired_token_callback(jwt_header, jwt_data):
        print(f"❌ JWT - Token expirado")
        return jsonify({
            'error': 'Token expirado',
            'message': 'El token ha expirado'
        }), 401
    
    @jwt.revoked_token_loader
    def revoked_token_callback(jwt_header, jwt_data):
        print(f"❌ JWT - Token revocado")
        return jsonify({
            'error': 'Token revocado',
            'message': 'El token ha sido revocado'
        }), 401
    
    # Rutas básicas
    @app.route('/')
    def index():
        return jsonify({
            'message': 'Backend Sistema de Citas Dealer',
            'status': 'success',
            'version': '1.0.0'
        })
    
    @app.route('/api/health')
    def health():
        return jsonify({
            'status': 'healthy',
            'service': 'citas-dealer-api'
        })
    
    # Crear tablas en la base de datos
    with app.app_context():
        db.create_all()
        print("✓ Base de datos inicializada")
        
        # Crear usuario admin por defecto si no existe
        from models import Usuario
        admin = Usuario.query.filter_by(email='admin@dealer.com').first()
        if not admin:
            admin = Usuario(
                nombre='Administrador',
                email='admin@dealer.com',
                password=bcrypt.generate_password_hash('admin123').decode('utf-8'),
                rol='admin'
            )
            db.session.add(admin)
            db.session.commit()
            print("✓ Usuario admin creado: admin@dealer.com / admin123")
    
    return app

if __name__ == '__main__':
    app = create_app()
    app.run(
        debug=app.config['DEBUG'],
        host=app.config['HOST'],
        port=app.config['PORT']
    )
