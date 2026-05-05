import { test, expect } from '@playwright/test';

test.describe('Flujo de Configuración de Producto', () => {
  test('debe permitir configurar un producto y añadirlo al carrito', async ({ page }) => {
    // 1. Ir a la página principal
    await page.goto('/');

    // 2. Esperar a que los datos se carguen (esperamos a que el primer select deje de estar deshabilitado)
    const modeloSelect = page.locator('select').first();
    await expect(modeloSelect).toBeEnabled({ timeout: 10000 });
    await modeloSelect.selectOption({ index: 1 });

    // Seleccionar Color del Módulo
    const moduloSelect = page.locator('select').nth(1);
    await moduloSelect.selectOption({ index: 1 });

    // 3. Seleccionar opciones de Radio (Acabado, Tirador, etc)
    // Usamos match exacto para evitar ambigüedades
    await page.getByText('Base', { exact: true }).click();
    await page.getByText('Sin Tirador', { exact: true }).click();
    await page.getByText('Modulos 70', { exact: true }).click();
    await page.getByText('Derecha', { exact: true }).click(); 

    // 4. Seleccionar Categoría y Subcategoría
    const categoriaSelect = page.locator('select').nth(2);
    await categoriaSelect.selectOption({ index: 1 });
    
    const subcategoriaSelect = page.locator('select').nth(3);
    await subcategoriaSelect.selectOption({ index: 1 });

    const medidaSelect = page.locator('select').nth(4);
    await medidaSelect.selectOption({ index: 1 });

    // 5. Añadir al carrito
    await page.getByRole('button', { name: /añadir al carrito/i }).click();

    // 6. Verificar que aparece en el carrito (SidebarCarrito)
    const carrito = page.locator('aside');
    await expect(carrito).toContainText('Modelo');
    await expect(carrito).toContainText('150,00 €');
  });
});
