// Servidor local de prueba: sirve solo index.html de la carpeta indicada, en loopback.
const http=require('http'),fs=require('fs'),path=require('path');
const file=path.join(process.argv[2],'index.html');
http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html; charset=utf-8','cache-control':'no-store'});r.end(fs.readFileSync(file))}).listen(8765,'127.0.0.1',()=>console.log('listening 8765'));
