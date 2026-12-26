// Starts the Python of the demos in Node, for the checks: the same files the visitor's browser loads.
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import zlib from 'node:zlib';import {fileURLToPath,pathToFileURL} from 'node:url';
export const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'..')+path.sep;
export async function python(app){
 const home=fs.mkdtempSync(path.join(os.tmpdir(),'demo-python-')),from=root+'demo/python/';
 for(const f of ['pyodide.mjs','pyodide.asm.mjs','python_stdlib.zip'])fs.copyFileSync(from+f,path.join(home,f));
 fs.writeFileSync(path.join(home,'pyodide.asm.wasm'),zlib.gunzipSync(fs.readFileSync(from+'pyodide.asm.wasm.gz')));
 const lock=fs.readFileSync(from+'boot.js','utf8').match(/lock=(\{.+\});/)[1],{loadPyodide}=await import(pathToFileURL(path.join(home,'pyodide.mjs')).href);
 const started=await loadPyodide({indexURL:home+path.sep,lockFileContents:Function('return '+lock)()});
 started.unpackArchive(new Uint8Array(fs.readFileSync(root+app)),'zip',{extractDir:'/app'});started.runPython('import sys; sys.path.insert(0, "/app"); import run');
 process.on('exit',()=>fs.rmSync(home,{recursive:true,force:true}));
 return started;
}
