const { test, expect } = require('@playwright/test');

test('server health endpoint responds', async ({ request }) => {
  const response=await request.get('/health');
  expect(response.ok()).toBeTruthy();
  expect(await response.json()).toMatchObject({status:'ok'});
});

test('staff login page is available', async ({ page }) => {
  await page.goto('/admin/login');
  await expect(page.getByRole('heading',{name:'Welcome back.'})).toBeVisible();
  await expect(page.getByLabel('Email')).toBeVisible();
  await expect(page.getByLabel('Password')).toBeVisible();
});

test('storefront explains Ruftech brand, configuration and roof planning', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading',{name:'Architectural Strength. Timeless Weatherproof Roof Precision.'})).toBeVisible();
  await expect(page.getByRole('heading',{name:'Technical Specifications & Gauge Standards'})).toBeVisible();
  await expect(page.getByRole('heading',{name:'4-Step Fabrication & Delivery Workflow'})).toBeVisible();
  await expect(page.getByRole('heading',{name:'Configure your roofing system'})).toBeVisible();
  await expect(page.getByRole('heading',{name:/Estimate roofing material quantities/i})).toBeVisible();
});

test('roof calculator returns a materials estimate', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button',{name:/Calculate material quantities/i}).click();
  await expect(page.locator('#roofResult')).toContainText('sheets');
  await expect(page.locator('#roofResult')).toContainText('ridge caps');
});

test('product card applies its colour and gauge to the configurator', async ({ page }) => {
  await page.goto('/');
  const product = page.locator('.choose-product').first();
  const gauge = await product.getAttribute('data-gauge');
  await product.click();
  await expect(page.locator('#gauge')).toHaveValue(gauge);
  await expect(page.locator('#estimate')).not.toHaveText('—');
});

test('catalogue pages publish Product JSON-LD with NGN per-metre offers', async ({ page }) => {
  await page.goto('/');
  const blocks=page.locator('script[type="application/ld+json"]');
  await expect(blocks).toHaveCount(2);
  const data=JSON.parse(await blocks.nth(1).textContent());
  expect(data['@graph'].length).toBeGreaterThan(0);
  expect(data['@graph'][0]).toMatchObject({'@type':'Product',brand:{name:'Ruftech Aluminium'},offers:{priceCurrency:'NGN'}});
  expect(data['@graph'][0].offers.priceSpecification.referenceQuantity.unitCode).toBe('MTR');
});
