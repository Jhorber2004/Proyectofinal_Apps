import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import {
  CapacitorSQLite,
  SQLiteConnection,
  SQLiteDBConnection,
} from '@capacitor-community/sqlite';
import { Ajustes } from '../models/ajustes.model';
import {
  ActividadIsla,
  EntregaActividad,
  Foro,
  ForoMensaje,
  Isla,
  Pdf,
  Video,
} from '../models/isla.model';
import { Intento, IntentoDetalle, Pregunta, TipoPregunta } from '../models/pregunta.model';
import { Usuario } from '../models/usuario.model';

@Injectable({
  providedIn: 'root',
})
export class BaseDatosService {
  private sqlite = new SQLiteConnection(CapacitorSQLite);
  private db: SQLiteDBConnection | null = null;
  private inicializada = false;
  private promesaInicio: Promise<void> | null = null;
  private readonly nombreDb = 'curso_ia_v4';

  async inicializar(): Promise<void> {
    if (this.inicializada) {
      return;
    }
    if (!this.promesaInicio) {
      this.promesaInicio = this.abrirBaseDatos().catch((err) => {
        this.promesaInicio = null;
        throw err;
      });
    }
    await this.promesaInicio;
  }

  private async abrirBaseDatos(): Promise<void> {
    const plataforma = Capacitor.getPlatform();

    if (plataforma === 'web') {
      if (!document.querySelector('jeep-sqlite')) {
        const elemento = document.createElement('jeep-sqlite');
        document.body.appendChild(elemento);
      }
      await customElements.whenDefined('jeep-sqlite');
      await this.sqlite.initWebStore();
    }

    const existe = (await this.sqlite.isConnection(this.nombreDb, false)).result;
    if (existe) {
      this.db = await this.sqlite.retrieveConnection(this.nombreDb, false);
    } else {
      this.db = await this.sqlite.createConnection(
        this.nombreDb,
        false,
        'no-encryption',
        1,
        false,
      );
    }

    await this.db.open();
    await this.crearTablas();
    await this.cargarDatosIniciales();
    await this.guardarEnNavegador();
    this.inicializada = true;
  }

  private async guardarEnNavegador(): Promise<void> {
    if (Capacitor.getPlatform() === 'web') {
      await this.sqlite.saveToStore(this.nombreDb);
    }
  }

  private async crearTablas(): Promise<void> {
    if (!this.db) return;

    const sql = `
      CREATE TABLE IF NOT EXISTS usuarios (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nombre TEXT NOT NULL,
        correo TEXT UNIQUE NOT NULL,
        contrasena TEXT NOT NULL,
        rol TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS islas (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        titulo TEXT NOT NULL,
        descripcion TEXT NOT NULL,
        contenido TEXT NOT NULL,
        orden INTEGER NOT NULL,
        icono TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS pdfs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        isla_id INTEGER NOT NULL,
        nombre TEXT NOT NULL,
        ruta TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS videos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        isla_id INTEGER NOT NULL,
        titulo TEXT NOT NULL,
        url TEXT NOT NULL,
        descripcion TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS foros (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        isla_id INTEGER NOT NULL,
        titulo TEXT NOT NULL,
        descripcion TEXT NOT NULL,
        autor_nombre TEXT NOT NULL,
        fecha TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS foro_mensajes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        foro_id INTEGER NOT NULL,
        autor_nombre TEXT NOT NULL,
        autor_rol TEXT NOT NULL,
        mensaje TEXT NOT NULL,
        fecha TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS actividades (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        isla_id INTEGER NOT NULL,
        titulo TEXT NOT NULL,
        consigna TEXT NOT NULL,
        tipo TEXT NOT NULL DEFAULT 'practica'
      );

      CREATE TABLE IF NOT EXISTS entregas_actividades (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        actividad_id INTEGER NOT NULL,
        usuario_id INTEGER NOT NULL,
        respuesta TEXT NOT NULL,
        fecha TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS preguntas (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        isla_id INTEGER NOT NULL,
        tipo TEXT NOT NULL DEFAULT 'opcion_multiple',
        enunciado TEXT NOT NULL,
        opcion_a TEXT NOT NULL,
        opcion_b TEXT NOT NULL,
        opcion_c TEXT NOT NULL,
        opcion_d TEXT NOT NULL,
        correcta TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS intentos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        usuario_id INTEGER NOT NULL,
        isla_id INTEGER NOT NULL,
        nota REAL NOT NULL,
        fecha TEXT NOT NULL,
        cambios_pestana INTEGER NOT NULL DEFAULT 0,
        comentario_docente TEXT NOT NULL DEFAULT ''
      );

      CREATE TABLE IF NOT EXISTS ajustes (
        usuario_id INTEGER PRIMARY KEY,
        tema TEXT NOT NULL DEFAULT 'claro',
        tamano_letra TEXT NOT NULL DEFAULT 'normal',
        tipo_letra TEXT NOT NULL DEFAULT 'sans'
      );
    `;

    await this.db.execute(sql);
  }

  private crearDocumentoInicial(titulo: string, cuerpo: string, fuente: string): string {
    const texto =
      `${titulo}\n${'='.repeat(titulo.length)}\n\n` +
      `${cuerpo}\n\n` +
      `Fuente verificada:\n${fuente}\n`;
    return 'data:text/plain;charset=utf-8,' + encodeURIComponent(texto);
  }

  private async cargarDatosIniciales(): Promise<void> {
    if (!this.db) return;

    const resUsuarios = await this.db.query('SELECT COUNT(*) as total FROM usuarios');
    const totalUsuarios = Number(resUsuarios.values?.[0]?.total ?? 0);

    let idCamila = 0;
    let idDiego = 0;

    if (totalUsuarios === 0) {
      await this.db.run(
        'INSERT INTO usuarios (nombre, correo, contrasena, rol) VALUES (?, ?, ?, ?)',
        ['Prof. Ana Paredes', 'profe.ana@islai.edu.ec', 'docente123', 'docente'],
      );
      await this.db.run(
        'INSERT INTO usuarios (nombre, correo, contrasena, rol) VALUES (?, ?, ?, ?)',
        ['Prof. Carlos Mendoza', 'profe.carlos@islai.edu.ec', 'docente123', 'docente'],
      );
      await this.db.run(
        'INSERT INTO usuarios (nombre, correo, contrasena, rol) VALUES (?, ?, ?, ?)',
        ['Mateo Quispe', 'estudiante@islai.edu.ec', '123456', 'estudiante'],
      );
      const resCamila = await this.db.run(
        'INSERT INTO usuarios (nombre, correo, contrasena, rol) VALUES (?, ?, ?, ?)',
        ['Camila Rojas', 'camila.rojas@islai.edu.ec', '123456', 'estudiante'],
      );
      idCamila = resCamila.changes?.lastId ?? 0;

      const resDiego = await this.db.run(
        'INSERT INTO usuarios (nombre, correo, contrasena, rol) VALUES (?, ?, ?, ?)',
        ['Diego Morales', 'diego.morales@islai.edu.ec', '123456', 'estudiante'],
      );
      idDiego = resDiego.changes?.lastId ?? 0;
    }

    const resIslas = await this.db.query('SELECT COUNT(*) as total FROM islas');
    const totalIslas = Number(resIslas.values?.[0]?.total ?? 0);

    if (totalIslas === 0) {
      const islasIniciales: Omit<Isla, 'id'>[] = [
        {
          titulo: 'Isla de Bienvenida',
          descripcion: 'Qué es la inteligencia artificial, diferencia entre asistente de chat y agente, y uso ético.',
          contenido:
            'La inteligencia artificial (IA) permite que los programas comprendan lenguaje natural, analicen información y generen respuestas útiles para el aprendizaje.\n\n' +
            'Mientras un asistente de conversación tradicional solo responde preguntas sueltas, un agente de IA puede planificar pasos, consultar archivos, usar herramientas digitales y ejecutar tareas completas bajo supervisión humana.\n\n' +
            'Uso responsable en el bachillerato: la UNESCO destaca que la IA debe aplicarse con un enfoque centrado en el ser humano, fortaleciendo el pensamiento crítico y nunca sustituyendo el aprendizaje propio. Revisa siempre los datos generados porque los modelos pueden equivocarse.\n\n' +
            'Fuentes: UNESCO (Guía para el uso de IA generativa en educación e investigación, unesco.org/es) y Google Cloud (¿Qué son los agentes de IA?, cloud.google.com).',
          orden: 1,
          icono: 'compass-outline',
        },
        {
          titulo: 'Isla de las Instrucciones (Prompts)',
          descripcion: 'Cómo redactar instrucciones claras con rol, contexto y formato.',
          contenido:
            'Una instrucción o prompt es el texto que le escribes a una IA para indicarle qué necesitas. Cuanto más clara y precisa sea la instrucción, más útil será la respuesta.\n\n' +
            'Fórmula práctica de 4 pasos:\n' +
            '1. Rol: "Actúa como docente de Física de segundo de bachillerato".\n' +
            '2. Tarea: "Explícame la segunda ley de Newton".\n' +
            '3. Contexto: "Usa situaciones cotidianas y lenguaje sencillo".\n' +
            '4. Formato: "Organiza la respuesta en 5 puntos y propón 2 ejercicios de práctica".\n\n' +
            'Si la respuesta inicial resulta muy extensa o confusa, pide ajustes concretos hasta que se adapte a lo que estudias.\n\n' +
            'Fuente: UNESCO (Guía para el uso de IA generativa en educación e investigación, unesco.org/es).',
          orden: 2,
          icono: 'chatbubbles-outline',
        },
        {
          titulo: 'Isla Antigravity',
          descripcion: 'Primeros pasos con Antigravity para planificar y construir proyectos guiados.',
          contenido:
            'Antigravity es un entorno de desarrollo con agentes de IA que ayudan a planificar, crear archivos, editar código y verificar que una aplicación funcione correctamente.\n\n' +
            'Buenas prácticas al trabajar en un proyecto estudiantil:\n' +
            '- Define primero el objetivo y solicita un plan por etapas antes de generar código.\n' +
            '- Pide explicaciones claras de cada archivo para comprender cómo funciona tu aplicación.\n' +
            '- Prueba siempre la aplicación en el navegador y revisa los resultados paso a paso.\n\n' +
            'Fuente: Google Cloud (Introducción a agentes de IA, cloud.google.com).',
          orden: 3,
          icono: 'rocket-outline',
        },
        {
          titulo: 'Isla Codex y Claude Code',
          descripcion: 'Otros agentes de programación: comparación sencilla, ventajas y límites.',
          contenido:
            'Además de Antigravity, existen otros agentes de programación muy utilizados en la actualidad:\n\n' +
            '- Codex: agente enfocado en redactar, explicar y probar código en diferentes lenguajes.\n' +
            '- Claude Code: agente que trabaja desde la consola leyendo carpetas de proyectos y proponiendo cambios ordenados.\n\n' +
            'Ventajas: ahorran tiempo en tareas repetitivas y ayudan a interpretar mensajes de error.\n' +
            'Límites: no reemplazan el criterio del estudiante, pueden cometer errores y requieren verificación constante.\n\n' +
            'Fuente: Documentación técnica de plataformas de agentes de programación y principios de validación humana de la UNESCO.',
          orden: 4,
          icono: 'hardware-chip-outline',
        },
        {
          titulo: 'Isla del Estudio Inteligente',
          descripcion: 'Resumir apuntes, elaborar esquemas, practicar ejercicios y organizar el tiempo.',
          contenido:
            'Los agentes de IA potencian tus hábitos de estudio cuando los utilizas de manera activa:\n\n' +
            '- Resúmenes y esquemas: entrega tus propios apuntes y pide un mapa de conceptos o preguntas de autoevaluación.\n' +
            '- Práctica guiada: solicita ejercicios de Matemáticas o Química pidiendo solo pistas, no la respuesta final.\n' +
            '- Organización: arma un horario realista de repaso antes de las evaluaciones.\n' +
            '- Regla fundamental: si puedes explicar el tema con tus propias palabras, realmente lo aprendiste.\n\n' +
            'Fuente: UNESCO (Guía para el uso de IA generativa en educación e investigación, unesco.org/es).',
          orden: 5,
          icono: 'book-outline',
        },
        {
          titulo: 'Isla Final',
          descripcion: 'Cierre del curso, reflexión final y evaluación cronometrada.',
          contenido:
            'Has completado el recorrido por las cinco unidades principales del curso sobre manejo responsable de la inteligencia artificial.\n\n' +
            'Antes de rendir la Prueba Final, completa la actividad de reflexión y ten en cuenta las reglas de la evaluación:\n' +
            '- Duración: 5 minutos con envío automático al finalizar el tiempo.\n' +
            '- Preguntas variadas en orden aleatorio.\n' +
            '- Un único intento registrado en la base de datos.\n' +
            '- Nota mínima de aprobación: 7/10 para recibir tu insignia del curso.\n\n' +
            'Fuente: Síntesis general del curso basada en directrices de la UNESCO.',
          orden: 6,
          icono: 'trophy-outline',
        },
      ];

      const idsIslas: number[] = [];
      for (const isla of islasIniciales) {
        const res = await this.db.run(
          'INSERT INTO islas (titulo, descripcion, contenido, orden, icono) VALUES (?, ?, ?, ?, ?)',
          [isla.titulo, isla.descripcion, isla.contenido, isla.orden, isla.icono],
        );
        idsIslas.push(res.changes?.lastId ?? 0);
      }

      await this.cargarPreguntasIniciales(idsIslas);
      await this.cargarRecursosIniciales(idsIslas);
      await this.cargarAvanceInicial(idsIslas, idCamila, idDiego);
    }
  }

  private async cargarRecursosIniciales(ids: number[]): Promise<void> {
    if (!this.db || ids.length < 6) return;

    const videos: Omit<Video, 'id'>[] = [
      {
        islaId: ids[0],
        titulo: '¿Qué es un agente de inteligencia artificial?',
        url: 'https://www.youtube.com/results?search_query=que+es+un+agente+de+inteligencia+artificial+espanol',
        descripcion: 'Explicación sobre la diferencia entre un chat tradicional y un agente de IA.',
      },
      {
        islaId: ids[1],
        titulo: 'Cómo redactar buenas instrucciones (prompts) para estudiar',
        url: 'https://www.youtube.com/results?search_query=como+hacer+buenos+prompts+para+estudiar+espanol',
        descripcion: 'Guía práctica sobre rol, contexto, tarea y formato.',
      },
      {
        islaId: ids[2],
        titulo: 'Proyectos guiados con agentes de programación IA',
        url: 'https://www.youtube.com/results?search_query=agentes+de+programacion+ia+espanol',
        descripcion: 'Recorrido sobre cómo planificar y revisar código junto a un agente.',
      },
      {
        islaId: ids[3],
        titulo: 'Agentes de código: ventajas y límites',
        url: 'https://www.youtube.com/results?search_query=agentes+de+programacion+ia+espanol',
        descripcion: 'Análisis de herramientas actuales de apoyo a la programación.',
      },
      {
        islaId: ids[4],
        titulo: 'Técnicas de estudio con inteligencia artificial',
        url: 'https://www.youtube.com/results?search_query=tecnicas+de+estudio+con+inteligencia+artificial+espanol',
        descripcion: 'Cómo crear fichas, esquemas y ejercicios de repaso.',
      },
    ];

    for (const v of videos) {
      await this.db.run(
        'INSERT INTO videos (isla_id, titulo, url, descripcion) VALUES (?, ?, ?, ?)',
        [v.islaId, v.titulo, v.url, v.descripcion],
      );
    }

    const docs: Omit<Pdf, 'id'>[] = [
      {
        islaId: ids[0],
        nombre: 'Guia_Uso_Etico_IA.txt',
        ruta: this.crearDocumentoInicial(
          'Guía de Uso Ético de la Inteligencia Artificial',
          '1. Mantén siempre el criterio humano: la IA es una herramienta de apoyo.\n' +
            '2. Contrasta la información con tus libros, apuntes y fuentes confiables.\n' +
            '3. Protege tus datos personales y no subas información privada.\n' +
            '4. Utiliza la IA para comprender y practicar, no para copiar trabajos.',
          'UNESCO - Guía para el uso de IA generativa en educación e investigación:\nhttps://www.unesco.org/es/articles/guia-para-el-uso-de-ia-generativa-en-educacion-e-investigacion',
        ),
      },
      {
        islaId: ids[1],
        nombre: 'Guia_Redaccion_Instrucciones_IA.txt',
        ruta: this.crearDocumentoInicial(
          'Plantilla para Redactar Instrucciones (Prompts)',
          'Rol: Actúa como docente de [materia].\n' +
            'Tarea: Explícame [tema específico].\n' +
            'Contexto: Nivel de bachillerato, con ejemplos claros.\n' +
            'Formato: Resumen en 5 puntos y 3 preguntas de autoevaluación.',
          'UNESCO - Guía para el uso de IA generativa en educación e investigación:\nhttps://www.unesco.org/es/articles/guia-para-el-uso-de-ia-generativa-en-educacion-e-investigacion',
        ),
      },
      {
        islaId: ids[2],
        nombre: 'Lista_Verificacion_Proyecto_Antigravity.txt',
        ruta: this.crearDocumentoInicial(
          'Lista de Verificación para Proyectos con Agentes de IA',
          '- Definir claramente qué necesita la aplicación.\n' +
            '- Revisar la planificación antes de generar código.\n' +
            '- Comprobar el funcionamiento en el navegador.\n' +
            '- Leer y comprender cada archivo modificado.',
          'Google Cloud - ¿Qué son los agentes de IA?:\nhttps://cloud.google.com/discover/what-are-ai-agents?hl=es-419',
        ),
      },
      {
        islaId: ids[3],
        nombre: 'Cuadro_Comparativo_Agentes_Codigo.txt',
        ruta: this.crearDocumentoInicial(
          'Cuadro Comparativo de Agentes de Programación',
          'Antigravity: Entorno completo orientado a planificar, editar archivos y ejecutar pruebas.\n' +
            'Codex: Enfocado en generación, explicación y pruebas de código.\n' +
            'Claude Code: Trabajo estructurado sobre carpetas de proyectos desde consola.\n\n' +
            'Recomendación: En todos los casos el estudiante debe revisar y probar el resultado.',
          'Google Cloud - Agentes de IA:\nhttps://cloud.google.com/discover/what-are-ai-agents?hl=es-419',
        ),
      },
      {
        islaId: ids[4],
        nombre: 'Plan_Estudio_Inteligente_Bachillerato.txt',
        ruta: this.crearDocumentoInicial(
          'Estrategias de Estudio con Inteligencia Artificial',
          '1. Resume tus apuntes propios y compáralos con el esquema generado.\n' +
            '2. Pide ejercicios progresivos con pistas antes de ver la respuesta.\n' +
            '3. Organiza bloques de 30 minutos de estudio y 5 de descanso.\n' +
            '4. Explica el tema en voz alta sin mirar la pantalla.',
          'UNESCO - Guía para el uso de IA generativa en educación e investigación:\nhttps://www.unesco.org/es/articles/guia-para-el-uso-de-ia-generativa-en-educacion-e-investigacion',
        ),
      },
    ];

    for (const d of docs) {
      await this.db.run('INSERT INTO pdfs (isla_id, nombre, ruta) VALUES (?, ?, ?)', [
        d.islaId,
        d.nombre,
        d.ruta,
      ]);
    }

    // 3. Foros (en islas seleccionadas para que cada isla varíe sus actividades)
    const f1 = await this.db.run(
      'INSERT INTO foros (isla_id, titulo, descripcion, autor_nombre, fecha) VALUES (?, ?, ?, ?, ?)',
      [
        ids[0],
        '¿En qué materia crees que un agente de IA te ayudaría más?',
        'Comparte una materia de bachillerato y explica cómo usarías la IA sin perder tu propio aprendizaje.',
        'Prof. Ana Paredes',
        '05/12/2026',
      ],
    );
    const foro1Id = f1.changes?.lastId ?? 0;

    await this.db.run(
      'INSERT INTO foro_mensajes (foro_id, autor_nombre, autor_rol, mensaje, fecha) VALUES (?, ?, ?, ?, ?)',
      [
        foro1Id,
        'Diego Morales',
        'estudiante',
        'En Física me sirve mucho pedir ejercicios paso a paso para practicar antes de las pruebas.',
        '06/12/2026',
      ],
    );
    await this.db.run(
      'INSERT INTO foro_mensajes (foro_id, autor_nombre, autor_rol, mensaje, fecha) VALUES (?, ?, ?, ?, ?)',
      [
        foro1Id,
        'Camila Rojas',
        'estudiante',
        'En Historia armo líneas de tiempo y luego las comparo con mi cuaderno de clase.',
        '07/12/2026',
      ],
    );

    const f2 = await this.db.run(
      'INSERT INTO foros (isla_id, titulo, descripcion, autor_nombre, fecha) VALUES (?, ?, ?, ?, ?)',
      [
        ids[1],
        'Comparte una instrucción clara que te haya servido para estudiar',
        'Publica una instrucción que hayas probado y comenta qué tan clara fue la respuesta.',
        'Prof. Carlos Mendoza',
        '06/12/2026',
      ],
    );
    const foro2Id = f2.changes?.lastId ?? 0;

    await this.db.run(
      'INSERT INTO foro_mensajes (foro_id, autor_nombre, autor_rol, mensaje, fecha) VALUES (?, ?, ?, ?, ?)',
      [
        foro2Id,
        'Diego Morales',
        'estudiante',
        'Le pedí que actuara como docente de Química y me hiciera 5 preguntas cortas sobre enlaces químicos.',
        '07/12/2026',
      ],
    );

    await this.db.run(
      'INSERT INTO foros (isla_id, titulo, descripcion, autor_nombre, fecha) VALUES (?, ?, ?, ?, ?)',
      [
        ids[3],
        'Debate: ventajas y límites de los agentes de programación',
        '¿Qué tarea sí delegarías a un agente como Codex o Claude Code y cuál revisarías siempre tú mismo?',
        'Prof. Carlos Mendoza',
        '07/12/2026',
      ],
    );

    // 4. Actividades prácticas variadas por isla
    const actividades: Omit<ActividadIsla, 'id'>[] = [
      {
        islaId: ids[1],
        titulo: 'Actividad práctica: Redacta tu instrucción de 4 pasos',
        consigna:
          'Elige una materia que estés cursando y redacta una instrucción completa que incluya rol, tarea, contexto y formato de respuesta.',
        tipo: 'practica',
      },
      {
        islaId: ids[2],
        titulo: 'Reto guiado: Planifica tu primer proyecto',
        consigna:
          'Describe en 4 pasos qué aplicación educativa pequeña construirías con Antigravity y qué verificarías antes de entregarla.',
        tipo: 'reto',
      },
      {
        islaId: ids[4],
        titulo: 'Actividad práctica: Plan semanal de repaso',
        consigna:
          'Diseña un horario corto de 3 días para repasar una asignatura difícil apoyándote en resúmenes y preguntas de práctica.',
        tipo: 'practica',
      },
      {
        islaId: ids[5],
        titulo: 'Reflexión de cierre del curso',
        consigna:
          'Escribe en un párrafo breve cuál es el compromiso ético más importante que aplicarás al usar inteligencia artificial en tus estudios.',
        tipo: 'reflexion',
      },
    ];

    for (const act of actividades) {
      await this.db.run(
        'INSERT INTO actividades (isla_id, titulo, consigna, tipo) VALUES (?, ?, ?, ?)',
        [act.islaId, act.titulo, act.consigna, act.tipo],
      );
    }
  }

  private async cargarAvanceInicial(
    ids: number[],
    idCamila: number,
    idDiego: number,
  ): Promise<void> {
    if (!this.db || ids.length < 6) return;

    if (idCamila > 0) {
      const intentosCamila = [
        { islaId: ids[0], nota: 8.5, fecha: '06/12/2026 10:15', cambios: 0, comentario: 'Buen inicio.' },
        { islaId: ids[1], nota: 9.0, fecha: '07/12/2026 16:40', cambios: 0, comentario: '' },
        { islaId: ids[2], nota: 7.5, fecha: '08/12/2026 18:20', cambios: 0, comentario: 'Repasa la parte de pruebas.' },
      ];
      for (const item of intentosCamila) {
        await this.db.run(
          `INSERT INTO intentos (usuario_id, isla_id, nota, fecha, cambios_pestana, comentario_docente)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [idCamila, item.islaId, item.nota, item.fecha, item.cambios, item.comentario],
        );
      }
    }

    if (idDiego > 0) {
      const intentosDiego = [
        { islaId: ids[0], nota: 10, fecha: '03/12/2026 09:10', cambios: 0, comentario: '' },
        { islaId: ids[1], nota: 9.5, fecha: '04/12/2026 11:30', cambios: 0, comentario: '' },
        { islaId: ids[2], nota: 9.0, fecha: '05/12/2026 15:05', cambios: 0, comentario: '' },
        { islaId: ids[3], nota: 8.5, fecha: '06/12/2026 17:45', cambios: 0, comentario: '' },
        { islaId: ids[4], nota: 10, fecha: '07/12/2026 19:00', cambios: 0, comentario: '' },
        {
          islaId: ids[5],
          nota: 9.5,
          fecha: '08/12/2026 14:25',
          cambios: 0,
          comentario: 'Excelente dominio del curso y uso responsable de los agentes.',
        },
      ];
      for (const item of intentosDiego) {
        await this.db.run(
          `INSERT INTO intentos (usuario_id, isla_id, nota, fecha, cambios_pestana, comentario_docente)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [idDiego, item.islaId, item.nota, item.fecha, item.cambios, item.comentario],
        );
      }
    }
  }

  private async cargarPreguntasIniciales(ids: number[]): Promise<void> {
    if (!this.db || ids.length < 6) return;

    const preguntas: Omit<Pregunta, 'id'>[] = [
      // Isla 1
      {
        islaId: ids[0],
        tipo: 'opcion_multiple',
        enunciado: '¿Cuál es la diferencia principal entre un asistente de chat común y un agente de IA?',
        opcionA: 'El agente puede planificar pasos y usar herramientas para cumplir una tarea',
        opcionB: 'El agente solo funciona sin conexión a internet',
        opcionC: 'El asistente tradicional compila aplicaciones solo',
        opcionD: 'No existe ninguna diferencia entre ambos',
        correcta: 'A',
      },
      {
        islaId: ids[0],
        tipo: 'verdadero_falso',
        enunciado: 'Siempre debemos revisar la información que genera un agente de IA porque puede cometer errores.',
        opcionA: 'Verdadero',
        opcionB: 'Falso',
        opcionC: '',
        opcionD: '',
        correcta: 'V',
      },
      {
        islaId: ids[0],
        tipo: 'ordenar',
        enunciado: 'Ordena los pasos para usar un agente de IA de forma responsable en una tarea:',
        opcionA: 'Leer bien la consigna del docente',
        opcionB: 'Pedir explicación o guía al agente',
        opcionC: 'Verificar los resultados y redactar con tus palabras',
        opcionD: '',
        correcta: '1,2,3',
      },

      // Isla 2
      {
        islaId: ids[1],
        tipo: 'opcion_multiple',
        enunciado: '¿Qué es una instrucción o prompt?',
        opcionA: 'Un tipo de archivo de texto',
        opcionB: 'Un error del navegador',
        opcionC: 'La indicación que le escribimos a la IA para guiar su respuesta',
        opcionD: 'Un botón de Ionic',
        correcta: 'C',
      },
      {
        islaId: ids[1],
        tipo: 'verdadero_falso',
        enunciado: 'Dar rol, tarea, contexto y formato mejora la calidad de las respuestas de la IA.',
        opcionA: 'Verdadero',
        opcionB: 'Falso',
        opcionC: '',
        opcionD: '',
        correcta: 'V',
      },
      {
        islaId: ids[1],
        tipo: 'ordenar',
        enunciado: 'Ordena los elementos de la fórmula de 4 pasos para escribir una buena instrucción:',
        opcionA: 'Definir el rol de la IA',
        opcionB: 'Indicar la tarea principal',
        opcionC: 'Añadir el contexto',
        opcionD: 'Especificar el formato de salida',
        correcta: '1,2,3,4',
      },

      // Isla 3
      {
        islaId: ids[2],
        tipo: 'opcion_multiple',
        enunciado: '¿Qué es recomendable hacer antes de pedirle a Antigravity que escriba mucho código?',
        opcionA: 'Pedir una planificación clara paso a paso',
        opcionB: 'Borrar todas las carpetas del disco',
        opcionC: 'No indicar qué lenguaje usar',
        opcionD: 'Evitar probar la aplicación',
        correcta: 'A',
      },
      {
        islaId: ids[2],
        tipo: 'verdadero_falso',
        enunciado: 'El estudiante es responsable de verificar que el proyecto cumpla con lo pedido por el docente.',
        opcionA: 'Verdadero',
        opcionB: 'Falso',
        opcionC: '',
        opcionD: '',
        correcta: 'V',
      },
      {
        islaId: ids[2],
        tipo: 'opcion_multiple',
        enunciado: '¿Cómo puedes aprender mientras usas Antigravity en un proyecto escolar?',
        opcionA: 'Ignorando los archivos que crea',
        opcionB: 'Pidiéndole que explique cada archivo y probando cambios',
        opcionC: 'Desactivando el navegador',
        opcionD: 'Usando solo imágenes',
        correcta: 'B',
      },

      // Isla 4
      {
        islaId: ids[3],
        tipo: 'opcion_multiple',
        enunciado: '¿Qué tienen en común Antigravity, Codex y Claude Code?',
        opcionA: 'Son redes sociales',
        opcionB: 'Son agentes de IA que ayudan a trabajar con código y proyectos',
        opcionC: 'Son bases de datos locales',
        opcionD: 'Son editores de video',
        correcta: 'B',
      },
      {
        islaId: ids[3],
        tipo: 'verdadero_falso',
        enunciado: 'Los agentes de programación garantizan cero errores y reemplazan el criterio del estudiante.',
        opcionA: 'Verdadero',
        opcionB: 'Falso',
        opcionC: '',
        opcionD: '',
        correcta: 'F',
      },
      {
        islaId: ids[3],
        tipo: 'opcion_multiple',
        enunciado: '¿Cuál es una ventaja principal de los agentes de programación?',
        opcionA: 'Eliminan la necesidad de estudiar',
        opcionB: 'Ayudan a explicar errores y acelerar tareas repetitivas',
        opcionC: 'Califican automáticamente los exámenes del colegio',
        opcionD: 'Funcionan sin energía eléctrica',
        correcta: 'B',
      },

      // Isla 5
      {
        islaId: ids[4],
        tipo: 'opcion_multiple',
        enunciado: '¿Cuál es una buena forma de practicar Matemáticas con un agente de IA?',
        opcionA: 'Pedir solo la respuesta final sin procedimiento',
        opcionB: 'Pedir pistas paso a paso para resolver el ejercicio por tu cuenta',
        opcionC: 'No leer las explicaciones',
        opcionD: 'Memorizar un texto sin entenderlo',
        correcta: 'B',
      },
      {
        islaId: ids[4],
        tipo: 'verdadero_falso',
        enunciado: 'Si puedes explicar el tema con tus propias palabras, es señal de que realmente lo entendiste.',
        opcionA: 'Verdadero',
        opcionB: 'Falso',
        opcionC: '',
        opcionD: '',
        correcta: 'V',
      },
      {
        islaId: ids[4],
        tipo: 'ordenar',
        enunciado: 'Ordena los pasos para repasar un tema con ayuda de un agente de IA:',
        opcionA: 'Reunir tus apuntes de clase',
        opcionB: 'Pedir un esquema y preguntas de práctica',
        opcionC: 'Responder las preguntas sin ver la solución',
        opcionD: '',
        correcta: '1,2,3',
      },

      // Isla 6: Prueba Final
      {
        islaId: ids[5],
        tipo: 'opcion_multiple',
        enunciado: 'Un agente de IA se diferencia de un asistente básico porque:',
        opcionA: 'Puede planificar pasos y usar herramientas para completar objetivos',
        opcionB: 'Solo responde con imágenes',
        opcionC: 'No necesita instrucciones',
        opcionD: 'Funciona únicamente en papel',
        correcta: 'A',
      },
      {
        islaId: ids[5],
        tipo: 'opcion_multiple',
        enunciado: '¿Cuál de estas instrucciones está mejor formulada?',
        opcionA: 'Hazme el deber',
        opcionB: 'Física',
        opcionC: 'Explícame las leyes de Newton para bachillerato con 2 ejemplos cotidianos',
        opcionD: 'Escribe algo rápido',
        correcta: 'C',
      },
      {
        islaId: ids[5],
        tipo: 'verdadero_falso',
        enunciado: 'Copiar y entregar sin revisar un texto generado por IA es una buena práctica académica.',
        opcionA: 'Verdadero',
        opcionB: 'Falso',
        opcionC: '',
        opcionD: '',
        correcta: 'F',
      },
      {
        islaId: ids[5],
        tipo: 'verdadero_falso',
        enunciado: 'Planificar primero y probar el proyecto después mejora los resultados al usar agentes de código.',
        opcionA: 'Verdadero',
        opcionB: 'Falso',
        opcionC: '',
        opcionD: '',
        correcta: 'V',
      },
      {
        islaId: ids[5],
        tipo: 'ordenar',
        enunciado: 'Ordena el flujo recomendado al trabajar un proyecto con un agente de IA:',
        opcionA: 'Definir el objetivo y pedir una planificación',
        opcionB: 'Implementar paso a paso y revisar el código',
        opcionC: 'Ejecutar pruebas y corregir errores',
        opcionD: '',
        correcta: '1,2,3',
      },
    ];

    for (const p of preguntas) {
      await this.db.run(
        `INSERT INTO preguntas (isla_id, tipo, enunciado, opcion_a, opcion_b, opcion_c, opcion_d, correcta)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [p.islaId, p.tipo, p.enunciado, p.opcionA, p.opcionB, p.opcionC, p.opcionD, p.correcta],
      );
    }
  }

  // ==================== USUARIOS ====================

  async buscarUsuario(correo: string, contrasena: string): Promise<Usuario | null> {
    await this.inicializar();
    const res = await this.db!.query(
      'SELECT * FROM usuarios WHERE lower(correo) = lower(?) AND contrasena = ?',
      [correo.trim(), contrasena],
    );
    const fila = res.values?.[0];
    return fila ? (fila as Usuario) : null;
  }

  async buscarUsuarioPorId(id: number): Promise<Usuario | null> {
    await this.inicializar();
    const res = await this.db!.query('SELECT * FROM usuarios WHERE id = ?', [id]);
    const fila = res.values?.[0];
    return fila ? (fila as Usuario) : null;
  }

  async registrarEstudiante(
    nombre: string,
    correo: string,
    contrasena: string,
  ): Promise<{ ok: boolean; mensaje: string; usuario?: Usuario }> {
    await this.inicializar();

    const existente = await this.db!.query(
      'SELECT id FROM usuarios WHERE lower(correo) = lower(?)',
      [correo.trim()],
    );
    if ((existente.values?.length ?? 0) > 0) {
      return { ok: false, mensaje: 'Ya existe una cuenta registrada con ese correo.' };
    }

    const res = await this.db!.run(
      'INSERT INTO usuarios (nombre, correo, contrasena, rol) VALUES (?, ?, ?, ?)',
      [nombre.trim(), correo.trim().toLowerCase(), contrasena, 'estudiante'],
    );
    await this.guardarEnNavegador();

    const nuevoId = res.changes?.lastId ?? 0;
    const usuario = await this.buscarUsuarioPorId(nuevoId);
    return { ok: true, mensaje: 'Registro exitoso.', usuario: usuario ?? undefined };
  }

  async obtenerEstudiantes(): Promise<Usuario[]> {
    await this.inicializar();
    const res = await this.db!.query(
      "SELECT * FROM usuarios WHERE rol = 'estudiante' ORDER BY nombre ASC",
    );
    return (res.values ?? []) as Usuario[];
  }

  // ==================== ISLAS ====================

  async obtenerIslas(): Promise<Isla[]> {
    await this.inicializar();
    const res = await this.db!.query('SELECT * FROM islas ORDER BY orden ASC, id ASC');
    return (res.values ?? []) as Isla[];
  }

  async obtenerIslaPorId(id: number): Promise<Isla | null> {
    await this.inicializar();
    const res = await this.db!.query('SELECT * FROM islas WHERE id = ?', [id]);
    const fila = res.values?.[0];
    return fila ? (fila as Isla) : null;
  }

  async crearIsla(isla: Omit<Isla, 'id'>): Promise<void> {
    await this.inicializar();
    await this.db!.run(
      'INSERT INTO islas (titulo, descripcion, contenido, orden, icono) VALUES (?, ?, ?, ?, ?)',
      [isla.titulo, isla.descripcion, isla.contenido, isla.orden, isla.icono],
    );
    await this.guardarEnNavegador();
  }

  async actualizarIsla(isla: Isla): Promise<void> {
    await this.inicializar();
    await this.db!.run(
      'UPDATE islas SET titulo = ?, descripcion = ?, contenido = ?, orden = ?, icono = ? WHERE id = ?',
      [isla.titulo, isla.descripcion, isla.contenido, isla.orden, isla.icono, isla.id],
    );
    await this.guardarEnNavegador();
  }

  async eliminarIsla(id: number): Promise<void> {
    await this.inicializar();
    await this.db!.run('DELETE FROM pdfs WHERE isla_id = ?', [id]);
    await this.db!.run('DELETE FROM videos WHERE isla_id = ?', [id]);
    await this.db!.run('DELETE FROM foro_mensajes WHERE foro_id IN (SELECT id FROM foros WHERE isla_id = ?)', [id]);
    await this.db!.run('DELETE FROM foros WHERE isla_id = ?', [id]);
    await this.db!.run('DELETE FROM entregas_actividades WHERE actividad_id IN (SELECT id FROM actividades WHERE isla_id = ?)', [id]);
    await this.db!.run('DELETE FROM actividades WHERE isla_id = ?', [id]);
    await this.db!.run('DELETE FROM preguntas WHERE isla_id = ?', [id]);
    await this.db!.run('DELETE FROM intentos WHERE isla_id = ?', [id]);
    await this.db!.run('DELETE FROM islas WHERE id = ?', [id]);
    await this.guardarEnNavegador();
  }

  // ==================== DOCUMENTOS ====================

  async obtenerPdfsPorIsla(islaId: number): Promise<Pdf[]> {
    await this.inicializar();
    const res = await this.db!.query('SELECT * FROM pdfs WHERE isla_id = ? ORDER BY id DESC', [
      islaId,
    ]);
    return (res.values ?? []).map((f) => ({
      id: Number(f.id),
      islaId: Number(f.isla_id),
      nombre: String(f.nombre),
      ruta: String(f.ruta),
    }));
  }

  async contarRecursosTotales(): Promise<number> {
    await this.inicializar();
    const p = await this.db!.query('SELECT COUNT(*) as total FROM pdfs');
    const v = await this.db!.query('SELECT COUNT(*) as total FROM videos');
    const f = await this.db!.query('SELECT COUNT(*) as total FROM foros');
    const a = await this.db!.query('SELECT COUNT(*) as total FROM actividades');
    return (
      Number(p.values?.[0]?.total ?? 0) +
      Number(v.values?.[0]?.total ?? 0) +
      Number(f.values?.[0]?.total ?? 0) +
      Number(a.values?.[0]?.total ?? 0)
    );
  }

  async agregarPdf(islaId: number, nombre: string, ruta: string): Promise<void> {
    await this.inicializar();
    await this.db!.run('INSERT INTO pdfs (isla_id, nombre, ruta) VALUES (?, ?, ?)', [
      islaId,
      nombre,
      ruta,
    ]);
    await this.guardarEnNavegador();
  }

  async eliminarPdf(id: number): Promise<void> {
    await this.inicializar();
    await this.db!.run('DELETE FROM pdfs WHERE id = ?', [id]);
    await this.guardarEnNavegador();
  }

  // ==================== VIDEOS ====================

  async obtenerVideosPorIsla(islaId: number): Promise<Video[]> {
    await this.inicializar();
    const res = await this.db!.query('SELECT * FROM videos WHERE isla_id = ? ORDER BY id DESC', [
      islaId,
    ]);
    return (res.values ?? []).map((f) => ({
      id: Number(f.id),
      islaId: Number(f.isla_id),
      titulo: String(f.titulo),
      url: String(f.url),
      descripcion: String(f.descripcion ?? ''),
    }));
  }

  async agregarVideo(video: Omit<Video, 'id'>): Promise<void> {
    await this.inicializar();
    await this.db!.run(
      'INSERT INTO videos (isla_id, titulo, url, descripcion) VALUES (?, ?, ?, ?)',
      [video.islaId, video.titulo, video.url, video.descripcion],
    );
    await this.guardarEnNavegador();
  }

  async eliminarVideo(id: number): Promise<void> {
    await this.inicializar();
    await this.db!.run('DELETE FROM videos WHERE id = ?', [id]);
    await this.guardarEnNavegador();
  }

  // ==================== ACTIVIDADES PRÁCTICAS ====================

  async obtenerActividadesPorIsla(islaId: number): Promise<ActividadIsla[]> {
    await this.inicializar();
    const res = await this.db!.query(
      'SELECT * FROM actividades WHERE isla_id = ? ORDER BY id ASC',
      [islaId],
    );
    return (res.values ?? []).map((f) => ({
      id: Number(f.id),
      islaId: Number(f.isla_id),
      titulo: String(f.titulo),
      consigna: String(f.consigna),
      tipo:
        f.tipo === 'reto' || f.tipo === 'reflexion'
          ? (f.tipo as 'reto' | 'reflexion')
          : 'practica',
    }));
  }

  async crearActividad(act: Omit<ActividadIsla, 'id'>): Promise<void> {
    await this.inicializar();
    await this.db!.run(
      'INSERT INTO actividades (isla_id, titulo, consigna, tipo) VALUES (?, ?, ?, ?)',
      [act.islaId, act.titulo, act.consigna, act.tipo],
    );
    await this.guardarEnNavegador();
  }

  async eliminarActividad(id: number): Promise<void> {
    await this.inicializar();
    await this.db!.run('DELETE FROM entregas_actividades WHERE actividad_id = ?', [id]);
    await this.db!.run('DELETE FROM actividades WHERE id = ?', [id]);
    await this.guardarEnNavegador();
  }

  async obtenerEntregasUsuario(usuarioId: number): Promise<EntregaActividad[]> {
    await this.inicializar();
    const res = await this.db!.query(
      'SELECT * FROM entregas_actividades WHERE usuario_id = ? ORDER BY id DESC',
      [usuarioId],
    );
    return (res.values ?? []).map((f) => ({
      id: Number(f.id),
      actividadId: Number(f.actividad_id),
      usuarioId: Number(f.usuario_id),
      respuesta: String(f.respuesta),
      fecha: String(f.fecha),
    }));
  }

  async guardarEntregaActividad(entrega: Omit<EntregaActividad, 'id'>): Promise<void> {
    await this.inicializar();
    await this.db!.run(
      'DELETE FROM entregas_actividades WHERE actividad_id = ? AND usuario_id = ?',
      [entrega.actividadId, entrega.usuarioId],
    );
    await this.db!.run(
      'INSERT INTO entregas_actividades (actividad_id, usuario_id, respuesta, fecha) VALUES (?, ?, ?, ?)',
      [entrega.actividadId, entrega.usuarioId, entrega.respuesta, entrega.fecha],
    );
    await this.guardarEnNavegador();
  }

  // ==================== FOROS ====================

  async obtenerForosPorIsla(islaId: number): Promise<Foro[]> {
    await this.inicializar();
    const res = await this.db!.query('SELECT * FROM foros WHERE isla_id = ? ORDER BY id DESC', [
      islaId,
    ]);
    return (res.values ?? []).map((f) => ({
      id: Number(f.id),
      islaId: Number(f.isla_id),
      titulo: String(f.titulo),
      descripcion: String(f.descripcion),
      autorNombre: String(f.autor_nombre),
      fecha: String(f.fecha),
    }));
  }

  async crearForo(foro: Omit<Foro, 'id'>): Promise<void> {
    await this.inicializar();
    await this.db!.run(
      'INSERT INTO foros (isla_id, titulo, descripcion, autor_nombre, fecha) VALUES (?, ?, ?, ?, ?)',
      [foro.islaId, foro.titulo, foro.descripcion, foro.autorNombre, foro.fecha],
    );
    await this.guardarEnNavegador();
  }

  async eliminarForo(id: number): Promise<void> {
    await this.inicializar();
    await this.db!.run('DELETE FROM foro_mensajes WHERE foro_id = ?', [id]);
    await this.db!.run('DELETE FROM foros WHERE id = ?', [id]);
    await this.guardarEnNavegador();
  }

  async obtenerMensajesForo(foroId: number): Promise<ForoMensaje[]> {
    await this.inicializar();
    const res = await this.db!.query(
      'SELECT * FROM foro_mensajes WHERE foro_id = ? ORDER BY id ASC',
      [foroId],
    );
    return (res.values ?? []).map((f) => ({
      id: Number(f.id),
      foroId: Number(f.foro_id),
      autorNombre: String(f.autor_nombre),
      autorRol: f.autor_rol === 'docente' ? 'docente' : 'estudiante',
      mensaje: String(f.mensaje),
      fecha: String(f.fecha),
    }));
  }

  async agregarMensajeForo(msg: Omit<ForoMensaje, 'id'>): Promise<void> {
    await this.inicializar();
    await this.db!.run(
      'INSERT INTO foro_mensajes (foro_id, autor_nombre, autor_rol, mensaje, fecha) VALUES (?, ?, ?, ?, ?)',
      [msg.foroId, msg.autorNombre, msg.autorRol, msg.mensaje, msg.fecha],
    );
    await this.guardarEnNavegador();
  }

  // ==================== PREGUNTAS ====================

  async obtenerPreguntasPorIsla(islaId: number): Promise<Pregunta[]> {
    await this.inicializar();
    const res = await this.db!.query('SELECT * FROM preguntas WHERE isla_id = ? ORDER BY id ASC', [
      islaId,
    ]);
    return (res.values ?? []).map((f) => ({
      id: Number(f.id),
      islaId: Number(f.isla_id),
      tipo: (String(f.tipo) as TipoPregunta) || 'opcion_multiple',
      enunciado: String(f.enunciado),
      opcionA: String(f.opcion_a),
      opcionB: String(f.opcion_b),
      opcionC: String(f.opcion_c),
      opcionD: String(f.opcion_d),
      correcta: String(f.correcta),
    }));
  }

  async crearPregunta(p: Omit<Pregunta, 'id'>): Promise<void> {
    await this.inicializar();
    await this.db!.run(
      `INSERT INTO preguntas (isla_id, tipo, enunciado, opcion_a, opcion_b, opcion_c, opcion_d, correcta)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [p.islaId, p.tipo, p.enunciado, p.opcionA, p.opcionB, p.opcionC, p.opcionD, p.correcta],
    );
    await this.guardarEnNavegador();
  }

  async eliminarPregunta(id: number): Promise<void> {
    await this.inicializar();
    await this.db!.run('DELETE FROM preguntas WHERE id = ?', [id]);
    await this.guardarEnNavegador();
  }

  // ==================== INTENTOS Y NOTAS ====================

  async guardarIntento(intento: Omit<Intento, 'id'>): Promise<void> {
    await this.inicializar();
    await this.db!.run(
      `INSERT INTO intentos (usuario_id, isla_id, nota, fecha, cambios_pestana, comentario_docente)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        intento.usuarioId,
        intento.islaId,
        intento.nota,
        intento.fecha,
        intento.cambiosPestana,
        intento.comentarioDocente,
      ],
    );
    await this.guardarEnNavegador();
  }

  async obtenerIntentosPorUsuario(usuarioId: number): Promise<Intento[]> {
    await this.inicializar();
    const res = await this.db!.query(
      'SELECT * FROM intentos WHERE usuario_id = ? ORDER BY id DESC',
      [usuarioId],
    );
    return (res.values ?? []).map((f) => ({
      id: Number(f.id),
      usuarioId: Number(f.usuario_id),
      islaId: Number(f.isla_id),
      nota: Number(f.nota),
      fecha: String(f.fecha),
      cambiosPestana: Number(f.cambios_pestana),
      comentarioDocente: String(f.comentario_docente ?? ''),
    }));
  }

  async obtenerTodosLosIntentos(): Promise<IntentoDetalle[]> {
    await this.inicializar();
    const res = await this.db!.query(`
      SELECT
        i.id, i.usuario_id, i.isla_id, i.nota, i.fecha, i.cambios_pestana, i.comentario_docente,
        u.nombre AS nombre_estudiante, u.correo AS correo_estudiante,
        s.titulo AS titulo_isla, s.orden AS orden_isla
      FROM intentos i
      INNER JOIN usuarios u ON u.id = i.usuario_id
      INNER JOIN islas s ON s.id = i.isla_id
      ORDER BY u.nombre ASC, s.orden ASC, i.id DESC
    `);
    return (res.values ?? []).map((f) => ({
      id: Number(f.id),
      usuarioId: Number(f.usuario_id),
      islaId: Number(f.isla_id),
      nota: Number(f.nota),
      fecha: String(f.fecha),
      cambiosPestana: Number(f.cambios_pestana),
      comentarioDocente: String(f.comentario_docente ?? ''),
      nombreEstudiante: String(f.nombre_estudiante),
      correoEstudiante: String(f.correo_estudiante),
      tituloIsla: String(f.titulo_isla),
      ordenIsla: Number(f.orden_isla),
    }));
  }

  async actualizarCalificacionDocente(
    intentoId: number,
    nota: number,
    comentario: string,
  ): Promise<void> {
    await this.inicializar();
    await this.db!.run('UPDATE intentos SET nota = ?, comentario_docente = ? WHERE id = ?', [
      nota,
      comentario,
      intentoId,
    ]);
    await this.guardarEnNavegador();
  }

  // ==================== AJUSTES ====================

  async obtenerAjustes(usuarioId: number): Promise<Ajustes> {
    await this.inicializar();
    const res = await this.db!.query('SELECT * FROM ajustes WHERE usuario_id = ?', [usuarioId]);
    const fila = res.values?.[0];
    if (!fila) {
      return {
        usuarioId,
        tema: 'claro',
        tamanoLetra: 'normal',
        tipoLetra: 'sans',
      };
    }
    return {
      usuarioId: Number(fila.usuario_id),
      tema: fila.tema === 'oscuro' ? 'oscuro' : 'claro',
      tamanoLetra:
        fila.tamano_letra === 'pequena' || fila.tamano_letra === 'grande'
          ? fila.tamano_letra
          : 'normal',
      tipoLetra: String(fila.tipo_letra || 'sans'),
    };
  }

  async guardarAjustes(ajustes: Ajustes): Promise<void> {
    await this.inicializar();
    await this.db!.run(
      `INSERT OR REPLACE INTO ajustes (usuario_id, tema, tamano_letra, tipo_letra)
       VALUES (?, ?, ?, ?)`,
      [ajustes.usuarioId, ajustes.tema, ajustes.tamanoLetra, ajustes.tipoLetra],
    );
    await this.guardarEnNavegador();
  }
}
