const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  
  page.on('console', msg => {
    if (msg.type() === 'error') {
      console.log('CONSOLE ERROR:', msg.text());
    }
  });

  page.on('pageerror', exception => {
    console.log('UNCAUGHT EXCEPTION:', exception.message);
    console.log('STACK:', exception.stack);
  });

  await page.goto('http://localhost:5175');
  await page.waitForTimeout(2000);
  
  await browser.close();
})();
