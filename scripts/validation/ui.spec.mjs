import {test, expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {createHash} from 'node:crypto';

const widths = [375,390,768,1024,1366,1440,1920];
const paths = process.env.UI_PATH ? [process.env.UI_PATH] : ['/marketplace','/admin/login'];
const selected = process.env.UI_WIDTHS ? process.env.UI_WIDTHS.split(',').map(Number) : widths;
const origin = 'https://localhost:3443';

for (const path of paths) for (const width of selected) {
  const url = new URL(path, origin);
  if (!path.startsWith('/') || url.origin !== origin || url.username || url.password || !widths.includes(width))
    throw Error('Use a localhost path and supported UI_WIDTHS');
  const id = createHash('sha256').update(path).digest('hex').slice(0,16);
  test(url.pathname + ' ' + width, async ({page, context}, info) => {
    const errors = new Set();
    const login = url.pathname === '/admin/login';
    const anonymous = response => response.status() === 401 &&
      /^\/api\/v1\/(customer|admin)\/(session|auth\/me)$/.test(new URL(response.url()).pathname);
    await context.route('**/*', route => {
      const request = route.request();
      const target = new URL(request.url());
      if (!['GET','HEAD','OPTIONS'].includes(request.method()) ||
          (request.isNavigationRequest() && target.origin !== origin))
        return route.abort('blockedbyclient');
      return route.continue();
    });
    page.on('pageerror', e => errors.add(e.message));
    page.on('response', r => {
      if (r.status() >= 400 && !anonymous(r)) errors.add(r.status() + ' ' + new URL(r.url()).pathname);
    });
    page.on('console', m => {
      if (m.type() === 'error' && !/^Failed to load resource:.*status of \d+/.test(m.text()))
        errors.add(m.text().slice(0,200));
    });
    await page.setViewportSize({width, height: width < 768 ? 844 : 960});
    const response = await page.goto(path, {waitUntil:'commit'});
    expect(response.ok()).toBeTruthy();
    await expect(page).toHaveURL(url.href);
    const ready = url.pathname === '/my-trip' ? '.mt-workspace' :
      url.pathname === '/consultation' ? '.sez-consult-page' :
      url.pathname === '/consultation/chat' ? '.customer-chat-page' : login ? 'input[type=password]' : url.pathname === '/marketplace' ? 'main a[href*="/marketplace/products/"]' : 'main';
    await expect(page.locator(process.env.UI_READY || ready).first()).toBeVisible({timeout:40000});
    if (!/^\/(admin|marketplace\/admin-preview)(\/|$)/.test(url.pathname)) {
      const navbar = page.locator('.travel-platform-app > .site-header-wrapper > .site-header');
      await expect(navbar).toBeVisible();
      await expect(page.locator('.site-header, .dest-header')).toHaveCount(1);
      const logo = navbar.locator('.brand-logo-container');
      await expect(logo).toHaveAttribute('href', '/');
      await expect(page.locator('.sez-consult header, .consultation-host, .site-header-wrapper[inert]')).toHaveCount(0);
      // A mounted navbar can still be hidden beneath a fullscreen dialog.
      await expect.poll(() => logo.evaluate(element => {
        const rect = element.getBoundingClientRect();
        return !element.closest('[inert]') && element.contains(document.elementFromPoint(
          rect.left + rect.width / 2, rect.top + rect.height / 2
        ));
      })).toBe(true);
      await expect(navbar.locator('.header-messages')).toBeVisible();
      await expect(navbar.locator('[aria-haspopup=listbox]')).toBeVisible();
      if (width <= 768) await expect(navbar.locator('.mobile-hamburger-btn')).toBeVisible();
    }
    await expect(page.locator('body')).toContainText(/\S{2}/);
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].filter(i => i.loading !== 'lazy' || i.getBoundingClientRect().top < innerHeight)
        .map(i => i.decode().catch(() => {})));
    });
    if (info.project.name === 'visual') {
      await expect(page).toHaveScreenshot(id + '-' + width + '.png', {animations:'disabled', caret:'hide'});
    } else if (info.project.name === 'a11y') {
      const {violations} = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
      for (const v of violations) console.log(url.pathname,width,v.id,v.impact,v.nodes.length);
      expect(violations.map(v => [v.id,v.impact,v.nodes.length,v.nodes[0].target])).toEqual([]);
    } else {
      await page.screenshot({path:info.outputPath('viewport.png'), animations:'disabled'});
      const issues = await page.evaluate(() => {
        const root = document.documentElement;
        return {
          overflow: Math.max(0,root.scrollWidth-root.clientWidth),
          broken: [...document.images].filter(i => i.complete && !i.naturalWidth && (i.currentSrc || i.src))
            .map(i => i.alt || 'img'),
        };
      });
      expect.soft(issues).toEqual({overflow:0,broken:[]});
    }
    expect([...errors]).toEqual([]);
  });
}
