const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage']
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080 });

  const errors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') {
      errors.push(msg.text());
      console.log(`❌ ${msg.text().substring(0, 200)}`);
    }
  });

  console.log('Loading http://localhost:5173/ ...');
  await page.goto('http://localhost:5173/', { waitUntil: 'networkidle0', timeout: 20000 });
  await new Promise(r => setTimeout(r, 5000));

  const bodyText = await page.evaluate(() => document.body.innerText);
  console.log(`\n📄 Body text (${bodyText.length} chars):`);
  console.log(bodyText.substring(0, 500));
  console.log(errors.length ? '⚠️  JS errors!' : '✅ No JS errors');

  await page.screenshot({ path: '/home/andiie/.openclaw/workspace/paws-final.png', fullPage: false });
  console.log('\n✅ Screenshot saved!');
  await browser.close();
})();
