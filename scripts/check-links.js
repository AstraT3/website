/* Static audit for ASTRA MOTORS product links. Run: node scripts/check-links.js */
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const dataFile = path.join(__dirname, '..', 'js', 'data.js');
const source = fs.readFileSync(dataFile, 'utf8') + '\n;({ models, equipmentItems })';
const { models, equipmentItems } = vm.runInNewContext(source);

const issues = [];
const all = [];
for (const model of models) all.push({ group: 'Motosiklet', name: model.name, url: model.url, slug: model.slug });
for (const [category, items] of Object.entries(equipmentItems)) {
  for (const item of items) all.push({ group: category, name: item.name, url: item.url });
}

for (const item of all) {
  try {
    const parsed = new URL(item.url);
    if (parsed.protocol !== 'https:') issues.push(`${item.group} / ${item.name}: HTTPS değil`);
    if (!parsed.hostname || parsed.pathname === '/' || parsed.pathname.length < 2) {
      issues.push(`${item.group} / ${item.name}: ürün/model detay yolu yok`);
    }
  } catch {
    issues.push(`${item.group} / ${item.name}: geçersiz URL (${item.url})`);
  }
}

if (models.length !== 39) issues.push(`Beklenen 39 motosiklet, bulunan ${models.length}`);
const equipmentCount = Object.values(equipmentItems).reduce((sum, items) => sum + items.length, 0);
if (equipmentCount !== 44) issues.push(`Beklenen 44 ekipman, bulunan ${equipmentCount}`);

if (issues.length) {
  console.error('Bağlantı denetiminde sorun bulundu:');
  for (const issue of issues) console.error(`- ${issue}`);
  process.exitCode = 1;
} else {
  console.log(`Kontrol tamamlandı: ${models.length} motosiklet ve ${equipmentCount} ekipman bağlantısının tümü HTTPS ve ürün/model detay yolu içeriyor.`);
  console.log('Not: Bu komut URL biçimini denetler; sitelerin canlı durumunu doğrulamak için tarayıcıdan açılmaları gerekir.');
}
