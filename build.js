// Netlify lo esegue a ogni pubblicazione: unisce gli articoli in content/articles.json
const fs = require('fs');
const dir = 'content/articles';
const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith('.json')) : [];
const articles = files.map(f => ({ id: f.slice(0, -5), ...JSON.parse(fs.readFileSync(`${dir}/${f}`, 'utf8')) }));
fs.writeFileSync('content/articles.json', JSON.stringify({ articles }, null, 2));
console.log(`Articoli pubblicati: ${articles.length}`);
