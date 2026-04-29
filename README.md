# HabitFlow - Gestor de Hábitos

**HabitFlow** es una aplicación web moderna diseñada para ayudarte a crear y mantener buenos hábitos diarios. Permite a los usuarios registrarse, crear una lista de hábitos personalizados y marcarlos como completados cada día.

## URL de la Aplicación Desplegada
*(Nota para el estudiante: Reemplaza esta URL con el enlace de tu despliegue en Vercel una vez publicado)*
- **[https://tu-proyecto.vercel.app](https://tu-proyecto.vercel.app)**

## Stack Tecnológico Requerido
Este proyecto cumple con los requisitos del curso aplicando un stack moderno:
- **v0.dev / React (Next.js App Router)**: La interfaz fue inspirada en diseños generados por IA (v0) y construida con Tailwind CSS para una apariencia premium (glassmorphism, animaciones suaves, tema oscuro).
- **Vercel**: Preparado para ser desplegado fácilmente en la plataforma Vercel como infraestructura serverless.
- **Supabase**: Se utiliza para la base de datos (PostgreSQL) y Autenticación de usuarios.
  - Se implementan dos tablas relacionadas: `habits` y `habit_logs` (con clave foránea).
  - Autenticación mediante Email/Contraseña.
  - Row Level Security (RLS) habilitado para que la información de cada usuario sea privada.

## Instrucciones para el Profesor / Evaluador
Para probar este proyecto en local:

1. **Clonar el repositorio**:
   ```bash
   git clone <tu-url-de-github>
   cd habit-tracker
   ```

2. **Instalar dependencias**:
   ```bash
   npm install
   ```

3. **Configurar Variables de Entorno**:
   Crea un archivo `.env.local` en la raíz del proyecto y agrega tus claves de Supabase:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=tu_url_de_supabase
   NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_anon_key_de_supabase
   ```

4. **Configurar Base de Datos (Supabase)**:
   Ejecuta el código SQL contenido en el archivo `supabase.sql` en el SQL Editor de tu proyecto en Supabase para crear las tablas necesarias (`habits` y `habit_logs`) y establecer sus políticas de seguridad (RLS).

5. **Iniciar la aplicación**:
   ```bash
   npm run dev
   ```
   Abre [http://localhost:3000](http://localhost:3000) en el navegador.
