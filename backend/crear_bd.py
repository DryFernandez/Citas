"""
Script para crear la base de datos inicial
Ejecutar antes de correr app.py por primera vez
"""
import pymysql
import os
from dotenv import load_dotenv

load_dotenv()

# Configuración desde .env
DB_HOST = os.getenv('DB_HOST', 'localhost')
DB_PORT = int(os.getenv('DB_PORT', 3306))
DB_USER = os.getenv('DB_USER', 'root')
DB_PASSWORD = os.getenv('DB_PASSWORD', '')
DB_NAME = os.getenv('DB_NAME', 'citas_db')

try:
    # Conectar a MySQL sin especificar base de datos
    connection = pymysql.connect(
        host=DB_HOST,
        port=DB_PORT,
        user=DB_USER,
        password=DB_PASSWORD
    )
    
    cursor = connection.cursor()
    
    # Crear la base de datos si no existe
    cursor.execute(f"CREATE DATABASE IF NOT EXISTS {DB_NAME} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci")
    print(f"✓ Base de datos '{DB_NAME}' creada exitosamente (o ya existía)")
    
    cursor.close()
    connection.close()
    
    print("\n¡Listo! Ahora puedes ejecutar: python app.py")
    
except pymysql.err.OperationalError as e:
    print(f"✗ Error de conexión a MySQL: {e}")
    print("\nVerifica:")
    print("  1. MySQL está corriendo")
    print(f"  2. Usuario: {DB_USER}")
    print(f"  3. Contraseña en .env es correcta")
    print(f"  4. Host: {DB_HOST}:{DB_PORT}")
except Exception as e:
    print(f"✗ Error: {e}")
