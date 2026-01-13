# Backend Flask

Backend API desarrollado con Flask.

## Instalación

1. Crear un entorno virtual:
```bash
python -m venv venv
```

2. Activar el entorno virtual:
- Windows:
```bash
venv\Scripts\activate
```
- Linux/Mac:
```bash
source venv/bin/activate
```

3. Instalar dependencias:
```bash
pip install -r requirements.txt
```

4. Configurar variables de entorno:
```bash
cp .env.example .env
```

## Ejecución

```bash
python app.py
```

El servidor estará disponible en `http://localhost:5000`

## Endpoints

- `GET /` - Mensaje de bienvenida
- `GET /api/health` - Estado del servicio
