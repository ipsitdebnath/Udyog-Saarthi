/**
 * Mobile App Static Analysis & Syntax Verification
 * Scans all React Native JS files in app/ and src/ with @babel/parser
 */

const fs = require('fs');
const path = require('path');
const parser = require('@babel/parser');

let filesScanned = 0;
let errorsFound = 0;

function scanDir(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      if (entry.name !== 'node_modules' && entry.name !== '.git' && entry.name !== '.expo') {
        scanDir(fullPath);
      }
    } else if (entry.isFile() && (entry.name.endsWith('.js') || entry.name.endsWith('.jsx'))) {
      filesScanned++;
      const code = fs.readFileSync(fullPath, 'utf8');

      try {
        parser.parse(code, {
          sourceType: 'module',
          plugins: ['jsx', 'classProperties', 'exportDefaultFrom', 'optionalChaining', 'nullishCoalescingOperator'],
        });
      } catch (err) {
        console.error(`❌ Syntax Error in ${fullPath}:${err.loc?.line}:${err.loc?.column} - ${err.message}`);
        errorsFound++;
      }
    }
  }
}

console.log('=================================================================');
console.log('  📱  MOBILE REACT NATIVE STATIC ANALYSIS & SYNTAX CHECK');
console.log('=================================================================\n');

['app', 'src'].forEach((dir) => {
  if (fs.existsSync(dir)) {
    scanDir(dir);
  }
});

console.log(`\nScanned ${filesScanned} mobile app files.`);
if (errorsFound === 0) {
  console.log(`✅ All ${filesScanned} mobile files parsed cleanly with ZERO syntax errors!\n`);
} else {
  console.error(`❌ Found ${errorsFound} syntax errors! Fix before release.\n`);
  process.exit(1);
}
