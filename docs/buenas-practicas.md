# Buenas prácticas de programación (FAQ)

**¿Cómo nombro archivos y carpetas?**
En minúsculas y con guiones: `prueba-final.page.ts`, `tarjeta-isla.component.ts`.

**¿Cómo nombro variables, funciones y clases?**
- Variables y funciones: `camelCase` en español → `notaFinal`, `iniciarSesion()`.
- Clases e interfaces: `PascalCase` → `MapaPage`, `Usuario`.
- Nombres claros: `islasDesbloqueadas` mejor que `x` o `datos2`.

**¿Dónde va cada cosa?**
- `models/`: interfaces (la "forma" de los datos).
- `services/`: lógica compartida (base de datos, sesión, ajustes).
- `components/`: piezas reutilizables (tarjeta de isla).
- `paginas/`: cada pantalla de la app.

**¿Qué es "una función, una tarea"?**
Cada función hace una sola cosa. Si una función es muy larga, divídela.

**¿Uso `any`?**
Evítalo. Usa tipos o interfaces: `let nota: number`, `usuario: Usuario`.

**¿Cómo escribo el HTML?**
- Usa etiquetas con significado (`header`, `main`, `section`, `nav`) y componentes de Ionic.
- Agrega `alt` a las imágenes y `label` a los campos.
- Usa la sintaxis moderna de Angular: `@if`, `@for`.

**¿Cómo escribo el CSS/SCSS?**
- Los estilos de cada página van en su `.scss`; los generales en `global.scss`.
- Usa variables CSS para colores, tamaño y tipo de letra (`--color-isla`, `--tamano-letra`).
- Usa Flexbox o Grid para ordenar elementos; evita posiciones fijas en píxeles.
- Diseño adaptable (responsive) con `@media`.

**¿Comento el código?**
Sí, de forma breve, explicando *por qué* se hace algo, no lo obvio.

**¿Qué hago antes de entregar o subir cambios?**
1. Probar que la app compile y funcione.
2. Borrar `console.log` de prueba y código comentado que no sirve.
3. Formatear el código (Prettier / Formatear documento en VS Code).
4. Hacer commit con un mensaje claro.

**¿Puedo guardar contraseñas así en SQLite?**
En este prototipo sí, solo para la demostración. En una app real deben cifrarse.
