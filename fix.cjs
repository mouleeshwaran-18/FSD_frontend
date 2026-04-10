const fs = require('fs');
const path = require('path');
const dir = 'src/pages';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.jsx'));

files.forEach(f => {
  const p = path.join(dir, f);
  let content = fs.readFileSync(p, 'utf8');
  content = content.replace(/\\\`/g, '\`');
  content = content.replace(/\\\$\{/g, '${');
  fs.writeFileSync(p, content);
});
console.log('Fixed ALL backslashes in JSX files');
