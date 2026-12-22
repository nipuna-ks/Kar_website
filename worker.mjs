import {pages,readConfig,createGateway,secureResponse} from './gateway.mjs';
let gateway;
export default {
  async fetch(request,env) {
    const config=readConfig(env);
    gateway ||= createGateway(config);
    const url=new URL(request.url);
    let response;
    try {
      if (url.pathname.startsWith('/api/')) {
        response=await gateway(request,request.headers.get('CF-Connecting-IP') || 'unknown',request.cf?.country || '');
      } else if (!['GET','HEAD'].includes(request.method)) {
        response=new Response('Method not allowed.',{status:405});
      } else if (pages.has(url.pathname)) {
        url.pathname='/index.html'; url.search='';
        response=await env.ASSETS.fetch(new Request(url,request));
      } else if (url.pathname.startsWith('/assets/')) {
        response=await env.ASSETS.fetch(request);
      } else response=new Response('Not found.',{status:404});
    } catch { response=new Response('Service unavailable.',{status:503}); }
    return secureResponse(response,config);
  }
};
