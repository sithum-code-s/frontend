const fs = require('fs');
const path = require('path');
function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(function(file) {
    file = dir + '/' + file;
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(file));
    } else {
      results.push(file);
    }
  });
  return results;
}
const files = walk('C:/Users/User/Desktop/LushWare/Tourism-Deals-Platform/beyond-isla-web/src').filter(f => f.endsWith('.ts') || f.endsWith('.tsx'));
files.forEach(f => {
  let content = fs.readFileSync(f, 'utf8');
  let updated = false;
  if (content.includes('packages.types') || content.includes('packages.enums')) {
    content = content.replace(/packages\.types/g, 'deals.types').replace(/packages\.enums/g, 'deals.enums');
    updated = true;
  }
  if (f.includes('useLockDeal.ts')) {
    content = content.replace(/executeLock\(\s*variantId\s*:\s*string,\s*quantity\s*:\s*number\s*\)/g, 'executeLock(variantId: string, quantity: number)');
    content = content.replace(/await lockDeal\(variantId,\s*quantity\)/g, 'await lockDeal({ variantId, quantity })');
    updated = true;
  }
  if (f.includes('ConfirmBooking\\\\index.tsx') || f.includes('ConfirmBooking/index.tsx')) {
    content = content.replace(/await createBooking\(lock\?\.id\)/g, 'await createBooking({ lockId: lock.id })');
    updated = true;
  }
  if (updated) {
    fs.writeFileSync(f, content);
    console.log('Updated ' + f);
  }
});
