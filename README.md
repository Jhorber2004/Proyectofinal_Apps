# Curso de cómo manejas la inteligencia artificial

Realizado por: Jhordan Averos, Kevin Rosero, Carlos Meza, Leonel Yanza
Aplicación educativa tipo aula virtual (prototipo) desarrollada con **Ionic + Angular + TypeScript + SQLite**, dirigida a estudiantes de bachillerato del Ecuador y sus docentes.

El curso se organiza como un **mapa de islas**: cada isla representa una unidad sobre el uso responsable y práctico de agentes de inteligencia artificial (Antigravity, Codex, Claude Code, entre otros). Dentro de cada isla el contenido fluye de manera orgánica y secuencial: lectura con fuentes verificadas, videos, documentos de estudio y actividades finales.

---

## Tecnologías utilizadas

- **Ionic 9 + Angular 22** (componentes *standalone*, rutas con carga diferida)
- **TypeScript**, **HTML5** y **SCSS / CSS**
- **Capacitor** (preparado para navegador y Android)
- **SQLite local** mediante `@capacitor-community/sqlite`, `jeep-sqlite` y `sql.js` (`1.11.0`)
- **Playwright** (pruebas E2E en navegador) y **Vitest** (pruebas unitarias)

---

## Funcionalidades principales

### Para el estudiante
- **Inicio de sesión y registro** con persistencia de sesión en el dispositivo.
- **Mapa de islas en zigzag** con barra de progreso y desbloqueo progresivo (requiere aprobar la isla anterior con nota mínima de **7/10**).
- **Recorrido orgánico por isla**:
  1. Lectura de la unidad con fuentes verificadas (UNESCO, Google Cloud).
  2. Videos de apoyo.
  3. Documentos de estudio descargables.
  4. Actividades variadas según la isla: actividades prácticas/retos/reflexiones, foros de discusión y evaluación.
- **Evaluaciones con 3 tipos de preguntas**: opción múltiple, verdadero o falso, y ordenar pasos.
- **Prueba Final** en la última isla: temporizador de 5 minutos, preguntas aleatorias, un solo intento y registro de cambios de pestaña.
- **Insignia** al completar las 6 islas.
- **Personalización de interfaz**: modo claro/oscuro, 3 tamaños de letra y 3 estilos de letra guardados en SQLite.

### Para el docente (Panel tipo aula virtual)
- **Resumen general**: total de islas, estudiantes, recursos y entregas.
- **Gestión de islas**: crear, editar y eliminar unidades del mapa.
- **Gestión de contenido por isla**: editar texto, añadir videos, subir documentos (PDF, Word o texto) y crear actividades prácticas.
- **Foros**: crear temas de discusión y responder a los estudiantes.
- **Banco de preguntas**: crear preguntas de opción múltiple, verdadero o falso, y ordenar pasos.
- **Notas ordenadas por estudiante**: ordenar por nombre (A–Z), mayor promedio, menor promedio o avance en islas, y guardar calificaciones o comentarios de retroalimentación.

---

## Estructura del proyecto

```text
Proyecto Grupal Final/
├── README.md                                 Documentación principal del proyecto
├── docs/
│   ├── Planificacion_Proyecto_Grupal_Final.pdf
│   └── buenas-practicas.md
└── islai/                                    Aplicación Ionic + Angular
    ├── e2e/
    │   └── app.spec.ts                       Pruebas automatizadas en navegador
    └── src/
        ├── app/
        │   ├── components/
        │   │   └── tarjeta-isla/             Componente reutilizable de cada isla
        │   ├── models/                       Interfaces (usuario, isla, pregunta, ajustes)
        │   ├── paginas/
        │   │   ├── login/
        │   │   ├── registro/
        │   │   ├── mapa/
        │   │   ├── isla/
        │   │   ├── cuestionario/
        │   │   ├── prueba-final/
        │   │   ├── docente/
        │   │   └── ajustes/
        │   ├── services/
        │   │   ├── base-datos.ts             Gestión de las 11 tablas en SQLite
        │   │   ├── sesion.ts                 Autenticación y sesión persistente
        │   │   └── ajustes.ts                Tema claro/oscuro, tamaño y estilo de letra
        │   └── app.routes.ts
        ├── theme/variables.scss
        └── global.scss
```

---

## Base de datos SQLite

Al ejecutarse en el navegador, la base de datos `curso_ia_v4` se almacena localmente en **IndexedDB** (`jeepSqliteStore` → `databases` → `curso_ia_v4SQLite.db`).

Tablas creadas automáticamente al iniciar:
`usuarios`, `islas`, `pdfs`, `videos`, `foros`, `foro_mensajes`, `actividades`, `entregas_actividades`, `preguntas`, `intentos` y `ajustes`.

---

## Cuentas precargadas para pruebas

| Rol | Nombre | Correo | Contraseña | Estado inicial |
|---|---|---|---|---|
| Docente | Prof. Ana Paredes | `profe.ana@islai.edu.ec` | `docente123` | Acceso completo al panel |
| Docente | Prof. Carlos Mendoza | `profe.carlos@islai.edu.ec` | `docente123` | Acceso completo al panel |
| Estudiante | Mateo Quispe | `estudiante@islai.edu.ec` | `123456` | Sin iniciar (0 de 6 islas) |
| Estudiante | Camila Rojas | `camila.rojas@islai.edu.ec` | `123456` | Avance medio (3 de 6 islas) |
| Estudiante | Diego Morales | `diego.morales@islai.edu.ec` | `123456` | Curso completo (6 de 6 islas) |

---

## Cómo ejecutar el proyecto localmente

Requisitos: **Node.js** (v20 o superior) e **Ionic CLI** (`npm install -g @ionic/cli`).

```bash
cd islai
npm install
ionic serve
```

La aplicación se abrirá en `http://localhost:8100`.

### Ejecutar pruebas y compilación

```bash
cd islai
npm run build       # Compilación de producción
npm run test:unit   # Pruebas unitarias (Vitest)
npm run test:e2e    # Pruebas en navegador (Playwright)
```
