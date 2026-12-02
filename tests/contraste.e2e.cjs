// Auditoría de contraste de las vistas y diálogos actuales. No certifica toda WCAG.
const { chromium } = require('playwright-core');
const axe = require('axe-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const base = process.env.NETX_E2E_BASE_URL;
const password = process.env.NETX_E2E_PASSWORD;
if (!base || !password) throw new Error('Configura NETX_E2E_BASE_URL y NETX_E2E_PASSWORD. Solo se leen datos.');

(async () => {
  const browser = await chromium.launch({ headless: true, ...(process.env.NETX_E2E_CHROME ? { executablePath: process.env.NETX_E2E_CHROME } : {}) });
  const report = [];
  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
    const login = await context.request.post(`${base}/backend/api/login.php`, { data: { email: 'admin@netx.com', password } });
    assert.equal(login.status(), 200);
    const page = await context.newPage();
    const jsErrors = [];
    page.on('pageerror', error => jsErrors.push(error.message));
    async function audit(target, name) {
      await target.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all(document.getAnimations().filter(a => a.effect.getTiming().iterations !== Infinity).map(a => a.finished.catch(() => {})));
      });
      const result = await target.evaluate(async () => {
        const r = await axe.run(document, { runOnly: { type: 'rule', values: ['color-contrast'] } });
        return {
          violations: r.violations.flatMap(v => v.nodes.map(n => ({ target: n.target, html: n.html, message: n.failureSummary }))),
          manualReview: r.incomplete.flatMap(v => v.nodes.map(n => ({ target: n.target, message: n.failureSummary })))
        };
      });
      report.push({ view: name, ...result });
      if (result.violations.length) console.error(name, JSON.stringify(result.violations.slice(0, 4)));
    }
    async function modal(id, name) {
      await page.evaluate(id => bootstrap.Modal.getOrCreateInstance(document.getElementById(id)).show(), id);
      await page.locator(`#${id}.show`).waitFor();
      await audit(page, name);
      await page.evaluate(id => bootstrap.Modal.getInstance(document.getElementById(id)).hide(), id);
      await page.locator(`#${id}`).waitFor({ state: 'hidden' });
    }
    for (const name of ['index', 'miembros', 'perfil', 'reglas', 'reuniones', 'referidos']) {
      await page.goto(`${base}/frontend/${name}.html`);
      await page.addScriptTag({ content: axe.source });
      if (name === 'referidos') await page.waitForFunction(() => document.querySelector('#estadoCargaReferidos').classList.contains('d-none'));
      await audit(page, name);
      if (name === 'miembros') {
        await modal('modalAgregarMiembro', 'miembros/alta');
        await modal('modalEstatus', 'miembros/estatus');
      }
      if (name === 'reuniones') {
        if (process.env.NETX_E2E_SCREENSHOTS) {
          await page.locator('#tablaAsistenciaAdmin').screenshot({ path: path.join(process.env.NETX_E2E_SCREENSHOTS, 'NETX-asistencia-legible.png') });
          await page.evaluate(() => window.scrollTo(0, 0));
          await page.screenshot({ path: path.join(process.env.NETX_E2E_SCREENSHOTS, 'NETX-minimal-reuniones.png') });
        }
        for (const tab of ['asistencia-movil', 'cronometro', 'ponencias', 'agenda']) {
          await page.locator(`#tab-${tab}`).click();
          await audit(page, `reuniones/${tab}`);
        }
        await modal('modalRegistrarSuplente', 'reuniones/suplente');
        await modal('modalAgregarInvitado', 'reuniones/invitado');
      }
      if (name === 'referidos') {
        await modal('modalEmitirReferido', 'referidos/alta');
        await modal('modalNegocioGanado', 'referidos/ganado');
        await modal('modalFotoPerfilHeader', 'header/avatar');
        await modal('modalColorTemaHeader', 'header/tema');
      }
    }
    const anon = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
    const loginPage = await anon.newPage();
    await loginPage.goto(`${base}/frontend/login.html`);
    await loginPage.addScriptTag({ content: axe.source });
    await audit(loginPage, 'login');
    if (process.env.NETX_E2E_SCREENSHOTS) {
      await loginPage.screenshot({ path: path.join(process.env.NETX_E2E_SCREENSHOTS, 'NETX-minimal-login.png') });
      fs.writeFileSync(path.join(process.env.NETX_E2E_SCREENSHOTS, 'NETX-informe-contraste.json'), JSON.stringify(report, null, 2));
    }
    assert.deepEqual(jsErrors, []);
    assert.equal(report.reduce((n, r) => n + r.violations.length, 0), 0, 'Contraste de las vistas revisadas');
    console.log(`PASS contraste: ${report.length} vistas/diálogos, sin fallos automáticos de contraste. Revisar manualmente los casos incompletos del informe.`);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
