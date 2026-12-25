const http=require('node:http'),fs=require('node:fs');
const port=Number(process.env.PORT||4387);
const server=http.createServer((req,res)=>{
  if(!['/','/index.html'].includes(req.url)){res.writeHead(404);res.end();return}
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});
  res.end(fs.readFileSync(__dirname+'/dist/index.html'));
});
server.listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+server.address().port+'/'));
