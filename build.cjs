const fs=require('node:fs');
const read=name=>fs.readFileSync('src/'+name,'utf8').trim();
const code=['seed.js','core.js','art.js','app.js'].map(read).join('\n');
new Function(code); // 在写入前校验合并后的脚本语法
const result=read('index.html').replace('/*STYLE*/',()=>read('style.css')).replace('/*CODE*/',()=>code);
fs.mkdirSync('dist',{recursive:true});
fs.writeFileSync('dist/index.html',result);
console.log('山河笺 · dist/index.html · '+Buffer.byteLength(result)+' bytes');
