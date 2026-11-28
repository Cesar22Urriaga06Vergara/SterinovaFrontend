import { expect, test } from '@playwright/test';

for (const rejected of [false, true]) {
  test(`catalog form respects operational scope (rejected=${rejected})`, async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('access_token', 'catalog-test'));
    await page.route('http://localhost:3002/auth/me', route => route.fulfill({ json: {
      user: { id: 1, nombre: 'Administrador' }, permissions: ['productos.gestionar'], capabilities: rejected ? [] : [{ permission: 'productos.gestionar', scope_ids: [2], own_scope_ids: [] }],
      current_scope: rejected ? null : { id: 2, name: 'Comercial', kind: 'DEPARTMENT' },
      available_scopes: [{ id: 2, name: 'Comercial', kind: 'DEPARTMENT' }],
    } }));
    let payload: Record<string, unknown> | undefined;
    await page.route('http://localhost:3002/productos', async route => {
      expect(route.request().headers()['x-scope-id']).toBe(rejected ? undefined : '2');
      if (route.request().method() === 'GET') return route.fulfill({ json: [] });
      payload = route.request().postDataJSON();
      return route.fulfill(rejected
        ? { status: 403, json: { message: 'Sin autorización para crear referencias.' } }
        : { status: 201, json: { ...payload, id: 15, activo: true } });
    });
    await page.goto('/comercial/productos');
    const trigger = page.getByRole('button', { name: 'Nuevo ítem', exact: true });
    if (rejected) {
      await expect(trigger).toHaveCount(0);
      await expect(page.getByText(/Selecciona un ámbito de área autorizado/)).toBeVisible();
      expect(payload).toBeUndefined();
      return;
    }
    await trigger.click();
    const dialog = page.getByRole('dialog', { name: 'Nueva referencia' });
    await dialog.getByLabel('Descripción', { exact: true }).fill('Empaque de prueba');
    await dialog.getByLabel('Método', { exact: true }).fill('unidad');
    await dialog.getByRole('button', { name: 'Agregar al catálogo' }).click();
    await expect(dialog).toHaveCount(0);
    await expect(page.getByRole('cell', { name: 'Empaque de prueba', exact: true })).toBeVisible();
    expect(payload).toMatchObject({ descripcion: 'Empaque de prueba', metodo: 'unidad' });
    expect(payload).not.toHaveProperty('scope_id');
  });
}
