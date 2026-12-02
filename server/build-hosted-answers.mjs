import { readFile, writeFile } from 'node:fs/promises';
const root = new URL('../', import.meta.url);
let engine = await readFile(new URL('public/leikjasvor/downloads/games.js', root), 'utf8');
engine = engine.slice(0, engine.indexOf('\nasync function main('));
engine = engine.replace(/^const assert = require\('node:assert\/strict'\);\r?\n/gm, '')
  .replace(/^const readline = require\('node:readline'\);\r?\n/gm, '');
let api = await readFile(new URL('server/game-api.mjs', root), 'utf8');
api = api.slice(api.indexOf('const games ='), api.indexOf('\nif (process.argv[1]'));
const begin = api.indexOf('const allowedOrigins =');
const end = api.indexOf('const cache =', begin);
api = api.slice(0, begin) + 'const allowedOrigins = new Set(["https://solvihrafn.is","https://www.solvihrafn.is","http://127.0.0.1:3010","http://localhost:3010","http://127.0.0.1:3000","http://localhost:3000"]);\n' + api.slice(end);
api = api.replace('export async function handleGameRequest', 'async function handleGameRequest')
  .replace("url.pathname === '/health'", "url.pathname === '/api/games/health'");
const output = `// Generated from the shared CLI and API; run node server/build-hosted-answers.mjs.\nexport const answerService = (() => {\nconst assert = {ok(value,message='Invalid data'){if(!value)throw new Error(message)},equal(a,b,message='Values do not match'){if(a!==b)throw new Error(message)}};\n${engine}\n${api}\nreturn {fetch:handleGameRequest};\n})();\n`;
await writeFile(new URL('server/hosted-answers.mjs', root), output);
console.log('Generated portable live answer service.');
