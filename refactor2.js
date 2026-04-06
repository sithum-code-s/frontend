const fs = require('fs');
const path = require('path');

function walk(dir) {
  let results = [];
  try {
    const list = fs.readdirSync(dir);
    list.forEach(function(file) {
      file = path.join(dir, file);
      const stat = fs.statSync(file);
      if (stat && stat.isDirectory()) {
         results = results.concat(walk(file));
      } else {
         results.push(file);
      }
    });
  } catch(e){}
  return results;
}

const files = walk('c:/Users/User/Desktop/LushWare/Tourism-Deals-Platform/beyond-isla-web/src').filter(f => f.endsWith('.ts') || f.endsWith('.tsx'));

files.forEach(f => {
  let content = fs.readFileSync(f, 'utf8');
  let initialContent = content;
  
  content = content.replace(/packages\.types/g, 'deals.types');
  content = content.replace(/packages\.enums/g, 'deals.enum');
  content = content.replace(/deals\.enums/g, 'deals.enum');
  content = content.replace(/deals\.dtos/g, 'deals.dto');
  
  if (f.includes('useLockDeal.ts')) {
    content = content.replace(/executeLock\(\s*variantId\s*:\s*string,\s*quantity\s*:\s*number\s*\)/g, 'executeLock(variantId: string, quantity: number)');
    content = content.replace(/await lockDeal\(variantId,\s*quantity\)/g, 'await lockDeal({ variantId, quantity })');
  }

  if (f.replace(/\\/g, '/').includes('ConfirmBooking/index.tsx')) {
    content = content.replace(/await createBooking\(lock\?\.id\)/g, 'await createBooking({ lockId: lock?.id as string })');
  }

  if (content !== initialContent) {
    fs.writeFileSync(f, content);
    console.log('Updated: ' + f);
  }
});
