# Магазин за дигитални продукти

## 1. Настройка
В началото на `app.js`, в `CONFIG`, смени:
- `[REVOLUT_PAYMENT_LINK]`: твоят Revolut линк (с `https://`)
- `[APPS_SCRIPT_WEB_APP_URL]`: URL на Web App, завършващ на `/exec`
- `[SUPPORT_EMAIL]`: имейл за поддръжка

Платените файлове дръж **извън тази папка**. `.gitignore` пази само Git, не и Netlify Drop.

## 2. Google Apps Script
Направи Google Sheet → Extensions → Apps Script и постави:

```js
function doPost(e) {
  const p = e.parameter;
  const safe = v => String(v || '').slice(0, 200).replace(/^[=+\-@]/, "'$&");
  SpreadsheetApp.getActiveSpreadsheet().getSheets()[0].appendRow(
    [new Date(), safe(p.code), safe(p.name), safe(p.email), safe(p.product), safe(p.price), safe(p.terms), 'чака']);
  return ContentService.createTextOutput(JSON.stringify({ok: true}))
    .setMimeType(ContentService.MimeType.JSON);
}
```

Deploy → New deployment → Web app. Execute as: **Me**, Who has access: **Anyone**.

## 3. Локален преглед (терминал във VS Code)
```bash
cd път/до/site
code .
npx serve .
```

## 4. GitHub
Създай празно repo `digital-store` в github.com/GTDanev25, после:
```bash
git init
git add .
git commit -m "Първа версия на магазина"
git branch -M main
git remote add origin https://github.com/GTDanev25/digital-store.git
git push -u origin main
```
При следваща промяна:
```bash
git add .
git commit -m "Обновяване"
git push
```

## 5. Netlify
**Netlify Drop:** отвори https://app.netlify.com/drop и пусни папката `site`. Влез в профила си, за да остане сайтът. При промяна качи папката отново от Deploys.

**Или автоматично от GitHub:** Add new project → Import from Git → избери repo-то. Build command: празно. Publish directory: `.`

## 6. Преди да одобриш поръчка
Провери в Revolut, че сумата и кодът съвпадат. Кодът и цената идват от браузъра и не доказват плащане.
