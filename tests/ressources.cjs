'use strict';
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
const fs = require('node:fs'), path = require('node:path'), os = require('node:os');
const { pathToFileURL } = require('node:url');
const { execFileSync } = require('node:child_process');
const { fiches } = require('../docs/ressources-musicales.json');
const ig = fiches.filter(f=>f.id.startsWith('DL')), lab = fiches.filter(f=>f.id.startsWith('LAB'));
assert.equal(ig.length,108);
assert.equal(ig.filter(f=>f.type==='reel').length,106);
assert.equal(new Set(fiches.map(f=>f.id)).size,fiches.length);
assert.equal(new Set(fiches.filter(f=>!f.publication).map(f=>f.url)).size,fiches.length-lab.length);
assert.ok(fiches.every(f=>f.tags.length && f.piste && new URL(f.url).protocol==='https:' && !('legende' in f)));
assert.deepEqual(lab.map(f=>f.bpm),[132,132,133,134,131]);
assert.ok(lab.every(x=>ig.some(t=>t.id===x.publication && t.url===x.url && 'LAB'+t.lecon===x.id)));
async function run() {
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'tripu-sources-'));
  const out=path.join(dir,'test.html'), notes=path.join(dir,'notes.json');
  const build=(...extra)=>execFileSync(process.execPath,[path.join(__dirname,'../outils/ressources.cjs'),out,...extra]);
  const browser = await chromium.launch({ channel:'chrome',headless:true });
  try {
    const page=await browser.newPage();
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.route(/^https?:/,r=>{errors.push(r.request().url());return r.abort()});
    for(const priv of [false,true]) {
      if(priv){
        const hostile='</script><script>throw Error("injection")</script>';
        fs.writeFileSync(notes,JSON.stringify(Object.fromEntries(ig.map(f=>[f.id,{url:f.url,legende:hostile}]))));
        build('--prive',notes);
      }else build();
      await page.goto(pathToFileURL(out).href);
      await page.reload();
      assert.equal(await page.locator('article').count(),fiches.length);
      assert.equal(await page.locator('summary').count(),priv ? 108:0);
      await page.locator('#scope').selectOption('pack');
      assert.equal(await page.locator('article').count(),5);
      await page.locator('#LAB09 button').click();
      assert.equal(await page.locator('article').count(),1);
      await page.locator('#DL068 button').click();
      assert.equal(await page.locator('article').getAttribute('id'),'LAB09');
      await page.fill('#q','MIHAI POL');
      assert.equal(await page.locator('#WEB001').count(),1);
      await page.click('#reset');
      await page.getByRole('button',{name:'harmonie',exact:true}).click();
      await page.getByRole('button',{name:'dub',exact:true}).click();
      assert.equal(await page.locator('article').count(), fiches.filter(f=>['harmonie','dub'].every(t=>f.tags.includes(t))).length);
      for(const width of [360,1366]){
        await page.setViewportSize({width,height:752});
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      }
      assert.deepEqual(errors,[]);
    }
    console.log('Fiches, liens, recherche, mesures, isolation et formats mobile et bureau OK');
  } finally {
    await browser.close();
    for(const file of [out,notes]) if(fs.existsSync(file)) fs.unlinkSync(file);
    fs.rmdirSync(dir);
  }
}
run().catch(e=>{console.error(e);process.exitCode=1});
