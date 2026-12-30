import {createServer} from 'node:http';
import {createReadStream,existsSync,statSync} from 'node:fs';
import {extname,resolve,sep} from 'node:path';
import {chromium} from 'playwright';

const root=resolve(process.cwd());
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8'};
const server=createServer((request,response)=>{
 try{
  const pathname=decodeURIComponent(new URL(request.url,'http://127.0.0.1').pathname);
  const file=resolve(root,'.'+pathname);
  if(file!==root&&!file.startsWith(root+sep)){response.writeHead(403);response.end('forbidden');return;}
  if(!existsSync(file)||!statSync(file).isFile()){response.writeHead(404);response.end('not found');return;}
  response.writeHead(200,{'content-type':mime[extname(file)]||'application/octet-stream','cache-control':'no-store'});
  createReadStream(file).pipe(response);
 }catch(error){response.writeHead(500);response.end(String(error));}
});
await new Promise((resolveListen,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolveListen);});
const address=server.address();
let browser;
try{
 browser=await chromium.launch({headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
 const page=await browser.newPage({viewport:{width:640,height:360},deviceScaleFactor:1});
 const errors=[];
 page.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
 page.on('pageerror',error=>errors.push(error.stack||String(error)));
 await page.goto('http://127.0.0.1:'+address.port+'/tests/pcVolumetricClouds.browser.html',{waitUntil:'load'});
 await page.waitForFunction(()=>window.__pcCloudSmoke?.status==='ready'||window.__pcCloudSmoke?.status==='error',undefined,{timeout:30000});
 const result=await page.evaluate(()=>window.__pcCloudSmoke);
 if(result.status!=='ready')throw new Error('Cloud browser fixture failed: '+result.message);
 if(result.profile!=='ultra'||!result.visible)throw new Error('Ultra cloud profile did not become visible');
 if(result.programCount<1||result.renderCalls<1)throw new Error('Cloud shader did not produce a WebGL render program');
 if(result.glError!==0)throw new Error('WebGL reported error '+result.glError);
 if(result.changedPixels<1)throw new Error('Cloud layer did not change any rendered pixels');
 if(result.heightFogProgramCount<1||!String(result.heightFogCacheKey).includes('macro-pc-height-fog-v1'))throw new Error('Height-fog material shader did not compile with the fog program key');
 if(result.heightFogChangedPixels<1)throw new Error('Height fog did not change rendered ground pixels');
 if(result.heightFogRenderCalls!==result.heightFogBaselineCalls)throw new Error('Height fog added an unexpected render call');
 if(result.heightFogGlError!==0)throw new Error('Height fog WebGL error '+result.heightFogGlError);
 const shaderErrors=errors.filter(message=>/shader|program|GLSL|WebGL|compile/i.test(message));
 if(shaderErrors.length)throw new Error('WebGL shader console errors: '+shaderErrors.join('\n'));
 process.stdout.write(JSON.stringify({status:'PASS',...result,consoleErrors:errors.length},null,2)+'\n');
}catch(error){
 process.stderr.write(error.stack||String(error)+'\n');
 process.exitCode=1;
}finally{
 if(browser)await browser.close();
 await new Promise(resolveClose=>server.close(resolveClose));
}
