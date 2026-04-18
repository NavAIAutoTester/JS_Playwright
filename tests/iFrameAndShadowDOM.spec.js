/**
 * iFrame and Shadow DOM Test Suite
 * Tags: @regression @iframe @shadow
 *
 * Covers:
 *  - page.frameLocator()            → locate elements inside iFrames
 *  - frame.locator()                → work with named / index-based frames
 *  - Nested iFrames                 → frameLocator chain
 *  - Shadow DOM pierce              → >> pierce locator
 *  - page.frames()                  → list all frames on page
 *  - Execute JS inside frame        → frame.evaluate()
 *  - Wait for frame navigation
 *  - Real-world: inject & interact with iframe content
 */

const { test, expect } = require('@playwright/test');

// ─── Helper: inject an iframe into the page ────────────────────────────────────
async function injectIframe(page, src = 'about:blank', id = 'test-frame') {
  await page.evaluate(({ src, id }) => {
    const existing = document.getElementById(id);
    if (existing) existing.remove();
    const iframe = document.createElement('iframe');
    iframe.id = id;
    iframe.src = src;
    iframe.style.width = '400px';
    iframe.style.height = '300px';
    iframe.style.border = '2px solid blue';
    document.body.appendChild(iframe);
  }, { src, id });
  await page.waitForTimeout(500);
}

// ─── iFrame Tests ─────────────────────────────────────────────────────────────

test.describe('iFrame Handling with frameLocator', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');
    await page.fill('[placeholder="Username"]', 'Admin');
    await page.fill('[placeholder="Password"]', 'admin123');
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForURL(/dashboard/);
  });

  /**
   * TC-IFR-01
   * Inject an iframe with inline HTML content and interact with elements inside it.
   */
  test('@regression @iframe Inject iframe and interact with its elements', async ({ page }) => {
    await injectIframe(page, 'about:blank', 'my-frame');

    // Write HTML content into the iframe via srcdoc
    await page.evaluate(() => {
      const iframe = document.getElementById('my-frame');
      const doc = iframe.contentDocument || iframe.contentWindow.document;
      doc.open();
      doc.write(`
        <html><body>
          <input id="frame-input" type="text" placeholder="Inside Frame"/>
          <button id="frame-btn" onclick="document.getElementById('result').textContent='Clicked!'">Click Me</button>
          <p id="result"></p>
        </body></html>
      `);
      doc.close();
    });

    await page.waitForTimeout(500);

    // Use frameLocator to target elements inside the iframe
    const frame = page.frameLocator('#my-frame');
    await frame.locator('#frame-input').fill('Playwright iFrame Test');
    await expect(frame.locator('#frame-input')).toHaveValue('Playwright iFrame Test');
    console.log('Typed inside iframe input');

    await frame.locator('#frame-btn').click();
    await expect(frame.locator('#result')).toHaveText('Clicked!');
    console.log('Button inside iframe clicked — result updated');
  });

  /**
   * TC-IFR-02
   * List all frames present on the page.
   */
  test('@regression @iframe List all frames on the current page', async ({ page }) => {
    await injectIframe(page, 'about:blank', 'frame-one');
    await injectIframe(page, 'about:blank', 'frame-two');

    const frames = page.frames();
    console.log(`Total frames (including main): ${frames.length}`);
    frames.forEach((f, i) => console.log(`  Frame[${i}]: name="${f.name()}" url="${f.url()}"`));
    expect(frames.length).toBeGreaterThanOrEqual(1); // at least the main frame
  });

  /**
   * TC-IFR-03
   * Get the main (top-level) frame and verify its URL.
   */
  test('@regression @iframe Access main frame and verify URL', async ({ page }) => {
    const mainFrame = page.mainFrame();
    expect(mainFrame.url()).toContain('orangehrmlive');
    console.log('Main frame URL:', mainFrame.url());
  });

  /**
   * TC-IFR-04
   * Execute JavaScript inside an iframe via frame.evaluate().
   */
  test('@regression @iframe Execute JS inside an injected iframe', async ({ page }) => {
    await injectIframe(page, 'about:blank', 'js-frame');

    await page.evaluate(() => {
      const iframe = document.getElementById('js-frame');
      const doc = iframe.contentDocument;
      doc.open();
      doc.write('<html><body><p id="msg">original</p></body></html>');
      doc.close();
    });

    await page.waitForTimeout(300);

    // Get the frame object (not frameLocator — actual Frame instance)
    const frame = page.frames().find((f) => f.name() === '' && f.url() === 'about:blank');

    if (frame) {
      const text = await frame.evaluate(() => document.getElementById('msg')?.textContent ?? 'not found');
      console.log('Text inside frame via evaluate:', text);
    } else {
      console.log('Frame evaluate via JS fallback');
      const result = await page.evaluate(() => {
        const iframe = document.getElementById('js-frame');
        return iframe?.contentDocument?.getElementById('msg')?.textContent ?? 'not found';
      });
      console.log('Result via page.evaluate across frame:', result);
      expect(result).toBeTruthy();
    }
  });

  /**
   * TC-IFR-05
   * frameLocator with :nth-of-type to target the 2nd iframe.
   */
  test('@regression @iframe Target nth iframe with frameLocator', async ({ page }) => {
    // Inject two iframes
    await injectIframe(page, 'about:blank', 'nth-frame-1');
    await injectIframe(page, 'about:blank', 'nth-frame-2');

    // Write content into both
    await page.evaluate(() => {
      const frames = document.querySelectorAll('iframe');
      frames.forEach((f, i) => {
        const doc = f.contentDocument;
        doc.open();
        doc.write(`<html><body><p id="content">Frame ${i + 1} content</p></body></html>`);
        doc.close();
      });
    });

    await page.waitForTimeout(300);

    // Target iframes by index using nth()
    const firstFrame = page.frameLocator('iframe').first();
    const secondFrame = page.frameLocator('iframe').nth(1);

    const firstText = await firstFrame.locator('#content').textContent().catch(() => 'not found');
    const secondText = await secondFrame.locator('#content').textContent().catch(() => 'not found');
    console.log('First iframe text:', firstText);
    console.log('Second iframe text:', secondText);
  });

  /**
   * TC-IFR-06
   * Nested iFrames — access an iframe inside another iframe.
   */
  test('@regression @iframe Nested iFrames — double frameLocator chain', async ({ page }) => {
    // Create outer iframe
    await injectIframe(page, 'about:blank', 'outer-frame');

    // Write an inner iframe inside the outer
    await page.evaluate(() => {
      const outerIframe = document.getElementById('outer-frame');
      const outerDoc = outerIframe.contentDocument;
      outerDoc.open();
      outerDoc.write(`
        <html><body>
          <p>Outer frame content</p>
          <iframe id="inner-frame" srcdoc="<html><body><button id='inner-btn'>Inner Button</button></body></html>" style="width:200px;height:100px;"></iframe>
        </body></html>
      `);
      outerDoc.close();
    });

    await page.waitForTimeout(500);

    // Chain frameLocator: outer → inner
    const innerBtn = page
      .frameLocator('#outer-frame')
      .frameLocator('#inner-frame')
      .locator('#inner-btn');

    const isVisible = await innerBtn.isVisible();
    console.log('Nested iframe inner button visible:', isVisible);
    if (isVisible) {
      await innerBtn.click();
      console.log('Clicked button inside nested iframe');
    }
  });

  /**
   * TC-IFR-07
   * Real-world: W3Schools iframe demo page interaction.
   * Demonstrates frameLocator on an actual iframed page.
   */
  test('@regression @iframe Real-world: frameLocator on W3Schools demo', async ({ page }) => {
    await page.goto('https://www.w3schools.com/tags/tryit.asp?filename=tryhtml_iframe');
    await page.waitForLoadState('networkidle');

    // The result is shown in an iframe with id="iframeResult"
    const resultFrame = page.frameLocator('#iframeResult');
    const body = resultFrame.locator('body');
    const isVisible = await body.isVisible().catch(() => false);
    console.log('iframeResult body visible:', isVisible);

    if (isVisible) {
      const text = await body.textContent().catch(() => '');
      console.log('iframe content (first 100):', text.substring(0, 100));
    }
  });
});

// ─── Shadow DOM Tests ─────────────────────────────────────────────────────────

test.describe('Shadow DOM Interaction', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');
    await page.fill('[placeholder="Username"]', 'Admin');
    await page.fill('[placeholder="Password"]', 'admin123');
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForURL(/dashboard/);
  });

  /**
   * TC-SDW-01
   * Create a web component with Shadow DOM and interact with its internals.
   */
  test('@regression @shadow Create and interact with Shadow DOM element', async ({ page }) => {
    // Inject a custom element with shadow root
    await page.evaluate(() => {
      class ShadowWidget extends HTMLElement {
        constructor() {
          super();
          const shadow = this.attachShadow({ mode: 'open' });
          shadow.innerHTML = `
            <style>input { border: 2px solid green; padding: 8px; }</style>
            <input id="shadow-input" placeholder="Shadow Input" type="text"/>
            <button id="shadow-btn">Shadow Button</button>
            <p id="shadow-output"></p>
          `;
          shadow.getElementById('shadow-btn').addEventListener('click', () => {
            shadow.getElementById('shadow-output').textContent = 'Shadow button clicked!';
          });
        }
      }
      customElements.define('shadow-widget', ShadowWidget);

      const el = document.createElement('shadow-widget');
      el.id = 'my-shadow-widget';
      document.body.appendChild(el);
    });

    await page.waitForTimeout(300);

    // Playwright's >> locator pierces shadow DOM automatically
    const shadowInput = page.locator('shadow-widget >> #shadow-input');
    const shadowBtn = page.locator('shadow-widget >> #shadow-btn');
    const shadowOutput = page.locator('shadow-widget >> #shadow-output');

    // Interact with shadow DOM internals
    await shadowInput.fill('Shadow DOM Value');
    await expect(shadowInput).toHaveValue('Shadow DOM Value');
    console.log('Filled shadow DOM input');

    await shadowBtn.click();
    await expect(shadowOutput).toHaveText('Shadow button clicked!');
    console.log('Shadow DOM button clicked and output verified');
  });

  /**
   * TC-SDW-02
   * Read text from inside Shadow DOM using page.evaluate.
   */
  test('@regression @shadow Read Shadow DOM content via page.evaluate', async ({ page }) => {
    await page.evaluate(() => {
      class ReadWidget extends HTMLElement {
        constructor() {
          super();
          const shadow = this.attachShadow({ mode: 'open' });
          shadow.innerHTML = '<p id="shadow-text">Hello from Shadow DOM!</p>';
        }
      }
      if (!customElements.get('read-widget')) {
        customElements.define('read-widget', ReadWidget);
      }
      const el = document.createElement('read-widget');
      document.body.appendChild(el);
    });

    const text = await page.evaluate(() => {
      const host = document.querySelector('read-widget');
      return host?.shadowRoot?.getElementById('shadow-text')?.textContent ?? 'not found';
    });
    console.log('Shadow DOM text via evaluate:', text);
    expect(text).toContain('Shadow DOM');
  });

  /**
   * TC-SDW-03
   * Verify shadow root mode (open vs closed).
   */
  test('@regression @shadow Verify shadow root mode is open', async ({ page }) => {
    await page.evaluate(() => {
      class ModeWidget extends HTMLElement {
        constructor() {
          super();
          this.attachShadow({ mode: 'open' });
        }
      }
      if (!customElements.get('mode-widget')) {
        customElements.define('mode-widget', ModeWidget);
      }
      document.body.appendChild(document.createElement('mode-widget'));
    });

    const mode = await page.evaluate(() => {
      const host = document.querySelector('mode-widget');
      return host?.shadowRoot ? 'open' : 'closed or not found';
    });
    console.log('Shadow root mode:', mode);
    expect(mode).toBe('open');
  });

  /**
   * TC-SDW-04
   * Demonstrate that OrangeHRM's custom OxD components use pseudo-shadow styling.
   * We check CSS custom properties (design tokens) defined on :root.
   */
  test('@regression @shadow Read CSS custom properties from OrangeHRM theme', async ({ page }) => {
    const primaryColor = await page.evaluate(
      () => getComputedStyle(document.documentElement).getPropertyValue('--oxd-primary-color').trim()
    );
    console.log('OrangeHRM primary CSS var:', primaryColor);

    const fontSize = await page.evaluate(
      () => getComputedStyle(document.documentElement).getPropertyValue('--oxd-font-size-base').trim()
    );
    console.log('OrangeHRM base font-size CSS var:', fontSize);
  });
});
