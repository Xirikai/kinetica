import fs from 'node:fs/promises';
await fs.mkdir('web/vendor',{recursive:true});
await fs.copyFile('node_modules/matter-js/build/matter.min.js','web/vendor/matter.min.js');
await fs.copyFile('node_modules/matter-js/LICENSE','web/vendor/MATTER-LICENSE.txt');
await fs.copyFile('node_modules/@capacitor/core/dist/index.js','web/vendor/capacitor.mjs');
await fs.copyFile('node_modules/@capacitor/core/LICENSE','web/vendor/CAPACITOR-LICENSE.txt');
