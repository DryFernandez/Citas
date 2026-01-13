import pymysql
from dotenv import load_dotenv
import os

load_dotenv()

# Configuración de la base de datos
DB_HOST = os.getenv('DB_HOST', 'localhost')
DB_PORT = int(os.getenv('DB_PORT', 3306))
DB_USER = os.getenv('DB_USER', 'root')
DB_PASSWORD = os.getenv('DB_PASSWORD', '')
DB_NAME = os.getenv('DB_NAME', 'citas_db')

def migrar_base_datos():
    try:
        # Conectar a la base de datos
        connection = pymysql.connect(
            host=DB_HOST,
            port=DB_PORT,
            user=DB_USER,
            password=DB_PASSWORD,
            database=DB_NAME,
            charset='utf8mb4',
            cursorclass=pymysql.cursors.DictCursor
        )
        
        cursor = connection.cursor()
        
        print("Iniciando migración de base de datos...")
        
        # 1. Crear tabla teams si no existe
        print("1. Creando tabla teams...")
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS teams (
                id INT AUTO_INCREMENT PRIMARY KEY,
                nombre VARCHAR(100) UNIQUE NOT NULL,
                descripcion TEXT,
                activo BOOLEAN DEFAULT TRUE,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        """)
        print("   ✓ Tabla teams creada/verificada")
        
        # 2. Agregar columna team_id a usuarios si no existe
        print("2. Agregando columna team_id a usuarios...")
        try:
            cursor.execute("""
                ALTER TABLE usuarios 
                ADD COLUMN team_id INT NULL,
                ADD CONSTRAINT fk_usuarios_team 
                FOREIGN KEY (team_id) REFERENCES teams(id)
                ON DELETE SET NULL;
            """)
            print("   ✓ Columna team_id agregada a usuarios")
        except pymysql.err.OperationalError as e:
            if "Duplicate column name" in str(e):
                print("   ⚠ Columna team_id ya existe en usuarios")
            else:
                raise
        
        # 3. Agregar columna cliente_cedula a citas si no existe
        print("3. Agregando columna cliente_cedula a citas...")
        try:
            cursor.execute("""
                ALTER TABLE citas 
                ADD COLUMN cliente_cedula VARCHAR(20) NOT NULL DEFAULT '' 
                AFTER cliente_nombre;
            """)
            print("   ✓ Columna cliente_cedula agregada a citas")
        except pymysql.err.OperationalError as e:
            if "Duplicate column name" in str(e):
                print("   ⚠ Columna cliente_cedula ya existe en citas")
            else:
                raise
        
        # 4. Crear un equipo por defecto si no existe ninguno
        print("4. Creando equipo por defecto...")
        cursor.execute("SELECT COUNT(*) as count FROM teams")
        result = cursor.fetchone()
        
        if result['count'] == 0:
            cursor.execute("""
                INSERT INTO teams (nombre, descripcion, activo) 
                VALUES ('Equipo Principal', 'Equipo por defecto', TRUE)
            """)
            print("   ✓ Equipo por defecto creado")
        else:
            print("   ⚠ Ya existen equipos en la base de datos")
        
        # Confirmar cambios
        connection.commit()
        print("\n✅ Migración completada exitosamente")
        
        cursor.close()
        connection.close()
        
    except Exception as e:
        print(f"\n❌ Error durante la migración: {str(e)}")
        import traceback
        traceback.print_exc()
        return False
    
    return True

if __name__ == '__main__':
    migrar_base_datos()
