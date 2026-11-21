import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {extractFile} from '@electron/asar';
for(const file of ['game.mjs','world.mjs','style.css','index.html']){
 const source=await fs.readFile(`web/${file}`);
 assert.ok(source.equals(extractFile('release/win-unpacked/resources/app.asar',`web/${file}`)),`Windows: ${file}`);
 assert.ok(source.equals(await fs.readFile(`android/app/src/main/assets/public/${file}`)),`Android: ${file}`);
}
console.log('Both packages contain the current game, physics, styles and interface.');
