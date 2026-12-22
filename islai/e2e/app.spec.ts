import { expect, test } from '@playwright/test';

test.describe('Curso de cómo manejas la inteligencia artificial - Pruebas E2E', () => {
  test('login y registro limpios sin errores de consola ni WebAssembly', async ({ page }) => {
    const errores: string[] = [];
    page.on('pageerror', (err) => errores.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        errores.push(msg.text());
      }
    });

    await page.goto('/login');
    await expect(page.getByText('Curso de cómo manejas la inteligencia artificial')).toBeVisible();
    await expect(page.getByText('IslAI')).toHaveCount(0);
    await expect(page.getByText('Cuentas de prueba')).toHaveCount(0);

    await page.goto('/registro');
    await expect(page.getByText('Crear cuenta', { exact: true })).toBeVisible();
    await expect(page.getByText('Sofía')).toHaveCount(0);

    await page.waitForTimeout(1000);
    expect(errores).toEqual([]);
  });

  test('estudiante Mateo Quispe (sin avance): recursos, foro y cuestionario con 3 tipos', async ({
    page,
  }) => {
    const errores: string[] = [];
    page.on('pageerror', (err) => errores.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        errores.push(msg.text());
      }
    });

    await page.goto('/login');
    await page.locator('ion-input[name="correo"] input').fill('estudiante@islai.edu.ec');
    await page.locator('ion-input[name="contrasena"] input').fill('123456');
    await page.getByRole('button', { name: 'Entrar' }).click();

    await expect(page).toHaveURL(/\/mapa/, { timeout: 15000 });
    await expect(page.getByText('Hola, Mateo Quispe')).toBeVisible();
    await expect(page.getByText('Avance del curso: 0 de 6 islas')).toBeVisible();

    // Entrar a la Isla 1 y verificar recorrido orgánico vertical (sin botones de pestañas)
    await page.getByRole('button', { name: 'Entrar a la isla' }).first().click();
    await expect(page).toHaveURL(/\/isla\/\d+/);

    await expect(page.getByText('Lectura de la isla', { exact: true })).toBeVisible();
    await expect(page.getByText('Videos', { exact: true })).toBeVisible();
    await expect(page.getByText('Documentos de estudio', { exact: true })).toBeVisible();
    await expect(page.getByText('Guia_Uso_Etico_IA.txt')).toBeVisible();
    await expect(page.getByText('Actividades de esta isla', { exact: true })).toBeVisible();
    await expect(page.getByText('¿En qué materia crees que un agente de IA te ayudaría más?')).toBeVisible();

    // Resolver el cuestionario de Isla 1 (1: Opción múltiple A, 2: V/F V, 3: Ordenar 3 pasos invertidos)
    await page.getByRole('button', { name: 'Resolver cuestionario de esta isla' }).click();
    await expect(page).toHaveURL(/\/cuestionario\/\d+/);

    const grupos = page.locator('ion-radio-group');
    await expect(grupos).toHaveCount(2);
    await grupos.nth(0).locator('ion-radio[value="A"]').click();
    await grupos.nth(1).locator('ion-radio[value="V"]').click();

    // Los 3 pasos vienen invertidos [3, 2, 1]: subimos el último (1) dos veces y luego el del medio (2) una vez -> [1, 2, 3]
    const itemsOrden = page.locator('.item-ordenar');
    await expect(itemsOrden).toHaveCount(3);
    await itemsOrden.nth(2).getByRole('button', { name: 'Subir paso' }).click();
    await itemsOrden.nth(1).getByRole('button', { name: 'Subir paso' }).click();
    await itemsOrden.nth(2).getByRole('button', { name: 'Subir paso' }).click();

    await page.getByRole('button', { name: 'Enviar respuestas' }).click();
    await expect(page.getByText('10 / 10')).toBeVisible();
    await expect(page.getByText('Aprobado', { exact: true })).toBeVisible();

    await page.getByRole('button', { name: 'Volver al mapa' }).click();
    await expect(page.getByText('Avance del curso: 1 de 6 islas')).toBeVisible();
    expect(errores).toEqual([]);
  });

  test('estudiantes precargados: Camila (avance medio) y Diego (curso completo)', async ({
    page,
  }) => {
    // Camila Rojas: 3 de 6 islas
    await page.goto('/login');
    await page.locator('ion-input[name="correo"] input').fill('camila.rojas@islai.edu.ec');
    await page.locator('ion-input[name="contrasena"] input').fill('123456');
    await page.getByRole('button', { name: 'Entrar' }).click();

    await expect(page).toHaveURL(/\/mapa/, { timeout: 15000 });
    await expect(page.getByText('Hola, Camila Rojas')).toBeVisible();
    await expect(page.getByText('Avance del curso: 3 de 6 islas')).toBeVisible();

    // Cerrar sesión
    await page.locator('ion-button[routerLink="/ajustes"]').click();
    await page.getByRole('button', { name: 'Cerrar sesión' }).click();
    await expect(page).toHaveURL(/\/login/);

    // Diego Morales: 6 de 6 islas + insignia
    await page.locator('ion-input[name="correo"] input').fill('diego.morales@islai.edu.ec');
    await page.locator('ion-input[name="contrasena"] input').fill('123456');
    await page.getByRole('button', { name: 'Entrar' }).click();

    await expect(page).toHaveURL(/\/mapa/, { timeout: 15000 });
    await expect(page.getByText('Hola, Diego Morales')).toBeVisible();
    await expect(page.getByText('Avance del curso: 6 de 6 islas')).toBeVisible();
    await expect(page.getByText('Insignia obtenida')).toBeVisible();
  });

  test('panel docente (Carlos Mendoza): contenido, foros, preguntas y notas ordenadas', async ({
    page,
  }) => {
    const errores: string[] = [];
    page.on('pageerror', (err) => errores.push(err.message));

    await page.goto('/login');
    await page.locator('ion-input[name="correo"] input').fill('profe.carlos@islai.edu.ec');
    await page.locator('ion-input[name="contrasena"] input').fill('docente123');
    await page.getByRole('button', { name: 'Entrar' }).click();

    await expect(page).toHaveURL(/\/docente/, { timeout: 15000 });
    await expect(page.getByText('Prof. Carlos Mendoza')).toBeVisible();
    await expect(page.getByText('Islas del curso (6)')).toBeVisible();

    // Revisar pestaña Contenido (Texto, Videos, Documentos)
    await page.locator('ion-segment-button[value="contenido"]').click();
    await expect(page.getByText('Texto de la unidad')).toBeVisible();
    await expect(page.getByText('Videos (1)')).toBeVisible();
    await expect(page.getByText('Documentos (1)')).toBeVisible();

    // Revisar pestaña Foros
    await page.locator('ion-segment-button[value="foros"]').click();
    await expect(page.getByText('Nuevo tema de foro')).toBeVisible();

    // Revisar pestaña Notas ordenadas
    await page.locator('ion-segment-button[value="notas"]').click();
    await expect(page.getByText('Camila Rojas')).toBeVisible();
    await expect(page.getByText('Diego Morales')).toBeVisible();
    await expect(page.getByText('Mateo Quispe')).toBeVisible();
    expect(errores).toEqual([]);
  });
});
