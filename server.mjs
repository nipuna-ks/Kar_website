import http from 'node:http';
import {existsSync,readFileSync} from 'node:fs';
import {readFile,stat} from 'node:fs/promises';
import {Readable} from 'node:stream';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {pages,readConfig,createGateway,secureResponse} from './gateway.mjs';
export {readConfig};

const root=path.dirname(fileURLToPath(import.meta.url));
const webRoot=path.join(root,'dist');
function loadEnvFile(filePath) {
  if (!existsSync(filePath)) return;
  for (const line of readFileSync(filePath,'utf8').split(/\r?\n/)) {
    const trimmed=line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq=trimmed.indexOf('=');
    if (eq<0) continue;
    const key=trimmed.slice(0,eq).trim();
    const value=trimmed.slice(eq+1).trim();
    if (process.env[key]===undefined) process.env[key]=value;
  }
}
loadEnvFile(path.join(root,'.env.local'));
const defaultPort=String(process.env.PORT||3000);
if (!process.env.KARSTATION_API_ORIGIN && !process.env.KARSTATION_PUBLIC_ORIGIN) {
  process.env.KARSTATION_LOCAL_DEV='true';
  process.env.KARSTATION_PUBLIC_ORIGIN=`http://localhost:${defaultPort}`;
}
if (process.env.KARSTATION_LOCAL_DEV==='true' && !process.env.KARSTATION_PAYMENT_SERVICE_URL && !process.env.PAYMENT_SERVICE_URL) {
  process.env.KARSTATION_PAYMENT_SERVICE_URL='https://qa.vendor.karstation.com';
  process.env.KARSTATION_PAYMENT_DEV_STUB='true';
  process.env.KARSTATION_SUBSCRIPTION_CHECKOUT_VENDOR_ID='dev-local';
}
const mime={'.html':'text/html; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8',
  '.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.txt':'text/plain; charset=utf-8'};
const liveReloadScript='<script type="module" src="/assets/dev-reload-client.mjs"></script>';
export function createRequestHandler(config=readConfig(process.env),fetcher=fetch) {
  const gateway=createGateway(config,fetcher);
  return async (req,res)=>{
    let response;
    try {
      const url=new URL(req.url,'http://localhost');
      if (url.pathname.startsWith('/api/')) {
        const headers=new Headers();
        for (const [key,value] of Object.entries(req.headers)) if (value!==undefined) headers.set(key,Array.isArray(value)?value.join(','):value);
        const request=new Request(url,{method:req.method,headers,
          ...(!['GET','HEAD'].includes(req.method)?{body:Readable.toWeb(req),duplex:'half'}:{})});
        // Enable only behind a trusted proxy that strips and overwrites this header.
        const country=process.env.KARSTATION_TRUST_COUNTRY_HEADER==='true' ? req.headers['x-karstation-country'] : '';
        response=await gateway(request,req.socket.remoteAddress || 'unknown',country);
      } else {
        let file=null;
        if (['GET','HEAD'].includes(req.method)) {
          if (pages.has(url.pathname)) file=path.join(webRoot,'index.html');
          else if (url.pathname.startsWith('/assets/')) {
            const target=path.resolve(webRoot,'.'+decodeURIComponent(url.pathname));
            if (target.startsWith(path.join(webRoot,'assets')+path.sep)) file=target;
          }
        }
        const type=file && mime[path.extname(file)];
        if (!type || !(await stat(file).catch(()=>null))?.isFile())
          response=new Response('Not found.',{status:404});
        else {
          let bytes=await readFile(file);
          if (config.liveReload && file.endsWith('index.html') && req.method!=='HEAD') {
            const html=bytes.toString('utf8').replace('</body>',liveReloadScript+'</body>');
            bytes=Buffer.from(html);
          }
          const cache=config.liveReload?'no-cache':url.pathname.startsWith('/assets/')?'public, max-age=300':'no-cache';
          response=new Response(req.method==='HEAD'?null:bytes,{headers:{'Content-Type':type,'Content-Length':String(bytes.length),'Cache-Control':cache}});
        }
      }
    } catch { response=new Response('Request could not be processed.',{status:400}); }
    response=secureResponse(response,config);
    res.statusCode=response.status;
    for (const [key,value] of response.headers) res.setHeader(key,value);
    const cookies=response.headers.getSetCookie?.();
    if (cookies?.length) res.setHeader('Set-Cookie',cookies);
    if (response.body && req.method!=='HEAD') Readable.fromWeb(response.body).pipe(res);
    else res.end();
  };
}
export function createApp(config=readConfig(process.env),fetcher=fetch) {
  return http.createServer(createRequestHandler(config,fetcher));
}
if (process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const port=Number(process.env.PORT||3000);
  const config=readConfig(process.env);
  createApp(config).listen(port,process.env.HOST||'0.0.0.0',()=>{
    console.log('KARSTATION web server listening on port '+port);
    if (config.localDev) {
      console.log('Local dev: subscription quotes enabled at '+config.publicOrigin);
      if (config.checkoutConfigured) console.log('Local dev: checkout preview enabled (accept Terms on step 3).');
    }
  });
}
