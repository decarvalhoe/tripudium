const { chromium } = require('playwright-core');
const fs = require('fs');
const http = require('http');
const path = require('path');
const assert = require('assert/strict');
const base=__dirname;
(async()=>{
 const server=http.createServer((req,res)=>{
  const p=path.join(base,decodeURIComponent(new URL(req.url,'http://localhost').pathname));
  if(!p.startsWith(base+path.sep)){res.writeHead(403).end();return;}
  try{res.setHeader('content-type',p.endsWith('.mjs')?'text/javascript':p.endsWith('.html')?'text/html':'text/plain');res.end(fs.readFileSync(p));}
  catch{res.writeHead(404).end();}
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const port=server.address().port;
 let browser;
 try{
  const launch={headless:true,args:['--mute-audio']};
  if(process.env.CHROME_PATH)launch.executablePath=process.env.CHROME_PATH;
  browser=await chromium.launch(launch);
  const page=await browser.newPage();const errors=[];const requests=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>requests.push(r.url()));
  await page.goto('http://127.0.0.1:'+port+'/labo.html');
  await page.click('#play');
  await page.waitForFunction(()=>document.getElementById('status').textContent.startsWith('Lecture.'));
  await page.click('#stop');
  const metrics=await page.evaluate(async()=>{
   const {default:Stretch}=await import('./SignalsmithStretch.mjs');
   async function measure(rate,semitones){
    const sampleRate=48000,seconds=5,ctx=new OfflineAudioContext(2,seconds*sampleRate,sampleRate);
    const node=await Stretch(ctx,{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2]});
    const input=Float32Array.from({length:2*sampleRate},(_,i)=>.15*Math.sin(2*Math.PI*440*i/sampleRate));
    await node.addBuffers([input,new Float32Array(input)]);
    node.connect(ctx.destination);
    const latency=await node.latency();
    await node.schedule({output:.3,input:0,active:true,rate,semitones});
    const out=await ctx.startRendering(),data=out.getChannelData(0);
    let crossings=0;
    const from=Math.round(.55*sampleRate),to=Math.round(.95*sampleRate);
    for(let i=from+1;i<to;i++)if(data[i-1]<=0&&data[i]>0)crossings++;
    const frequency=crossings/((to-from)/sampleRate);
    let first=-1,last=-1;
    const block=480;
    for(let i=0;i+block<data.length;i+=block){
      let sq=0;for(let j=0;j<block;j++)sq+=data[i+j]*data[i+j];
      if(Math.sqrt(sq/block)>.02){if(first<0)first=i/sampleRate;last=(i+block)/sampleRate;}
    }
    return {rate,semitones,frequency,activeDuration:last-first,first,last,latency,finite:Array.from(data).every(Number.isFinite)};
   }
   return Promise.race([Promise.all([measure(2,0),measure(.5,0),measure(1,12)]),new Promise((_,rej)=>setTimeout(()=>rej(Error('DSP timeout 20s')),20000))]);
  });
  for(const m of metrics){
   assert(m.finite);
   assert(Math.abs(m.frequency-440*2**(m.semitones/12))<5,JSON.stringify(m));
   assert(Math.abs(m.activeDuration-2/m.rate)<.25,JSON.stringify(m));
  }
  assert.deepEqual(errors,[]);
  assert(requests.every(x=>x.startsWith('http://127.0.0.1:')||x.startsWith('blob:')));
  console.log(JSON.stringify({status:'passed',metrics,pageErrors:errors,network:'localhost and Blob only'},null,2));
 }finally{if(browser)await browser.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;});
