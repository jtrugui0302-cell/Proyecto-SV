# 🛋️ SV Configurator - Enterprise Furniture Solutions

[![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/Frontend-React-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://reactjs.org/)
[![PostgreSQL](https://img.shields.io/badge/Database-PostgreSQL-336791?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![TypeScript](https://img.shields.io/badge/Language-TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

Bienvenido al configurador de mobiliario de alta gama de **Santiago Vargas**. Una plataforma diseñada bajo estándares de ingeniería de software modernos para ofrecer una experiencia de personalización premium, robusta y escalable.

---

## ✨ Características Destacadas

- 🎨 **Visualización Dinámica**: Motor de renderizado frontend que adapta imágenes locales transformadas en URLs web seguras.
- 🏗️ **Arquitectura Limpia**: Backend desacoplado mediante el **Patrón Repositorio** e **Inyección de Dependencias**.
- 🚀 **Rendimiento Optimizado**: Uso de **SWR** para caching inteligente de datos y estados de carga optimistas.
- 🔒 **Seguridad Endurecida**: Protección CORS estricta, saneamiento de entradas y manejo global de excepciones.
- 💾 **Persistencia Inteligente**: Carrito de compras sincronizado con el almacenamiento local para evitar pérdida de sesión.

---

## 🏗️ Arquitectura del Sistema

El proyecto sigue principios de **Clean Architecture** y **SOLID** para garantizar la mantenibilidad a largo plazo.

### 🐍 Backend (FastAPI + Psycopg2)
- **Capa de Repositorio**: El acceso a datos está abstraído en `repositories/`. La lógica no conoce los detalles de PostgreSQL.
- **Inyección de Dependencias**: Las conexiones de base de datos se inyectan en los repositorios, facilitando el testing con Mocks.
- **Servidor de Estáticos**: FastAPI sirve dinámicamente el catálogo de imágenes locales mediante `StaticFiles`.

### ⚛️ Frontend (React + TypeScript + Vite)
- **Container/Presenter Pattern**: Separación clara entre la lógica de estado (Hooks) y la representación visual.
- **Data Adapters**: Capa intermedia que transforma y sanea las respuestas de la API antes de que lleguen a los componentes.
- **Tailwind CSS 4**: Sistema de diseño basado en variables premium para una estética moderna y fluida.

---

## 🛠️ Stack Tecnológico

| Capa | Tecnología |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite, SWR, Tailwind CSS |
| **Backend** | Python 3.12+, FastAPI, Psycopg2, Pydantic |
| **Base de Datos** | PostgreSQL 16 |
| **Testing** | Jest, React Testing Library, Pytest, Playwright |

---

## 🚀 Guía de Inicio Rápido

### Requisitos Previos
- Node.js 20+
- Python 3.12+
- PostgreSQL funcionando

### 1. Preparar el Backend
```bash
cd backend
python -m venv venv
./venv/Scripts/activate  # Windows
pip install -r requirements.txt
# Configurar .env con DB_USER, DB_PASSWORD, DB_HOST, DB_NAME
python main.py
```

### 2. Preparar el Frontend
```bash
cd frontend
npm install
npm run dev
```

La aplicación estará disponible en [http://localhost:5173](http://localhost:5173).

---

## 🧪 Calidad y Testing

Mantenemos un estándar de calidad riguroso mediante pruebas automáticas:

- **Unit Testing**: Lógica de repositorios en Python y Hooks en React.
- **Integration**: Validación de endpoints de la API.
- **E2E**: Flujos de compra completos validados con Playwright.

Para ejecutar los tests:
```bash
# Backend
pytest backend/tests/

# Frontend
npm run test
```

---

## ✒️ Autor y Créditos

Desarrollado con pasión para **Santiago Vargas**. El objetivo de este repositorio es demostrar cómo la ingeniería de software puede elevar una herramienta comercial a un estándar de grado empresarial.

---

> [!IMPORTANT]
> Este proyecto utiliza rutas locales para las imágenes del catálogo. Asegúrese de que la ruta definida en `backend/main.py` coincida con su estructura de archivos local.
