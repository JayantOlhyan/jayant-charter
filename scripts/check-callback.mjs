// Local production build only. No requests sent to Netlify or to a real recipient.
import assert from "node:assert/strict";
import { chromium } from "playwright-core";
const origin = "http://127.0.0.1:3187";
const browser = await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true,args:["--disable-dev-shm-usage"]});
try {
  const page = await browser.newPage({viewport:{width:360,height:800}, reducedMotion:"reduce"});
  const errors = [];
  page.on("pageerror",error=>errors.push(error.stack || error.message));
  let posts = 0;
  await page.route("**/*", async r=>{
    const req = r.request();
    const url = new URL(req.url());
    if(url.origin!==origin) return r.abort();
    if(req.method()==="POST"){
      if(url.pathname!=="/__forms.html"){errors.push(url.pathname);return r.abort();}
      posts++;
      const fields = new URLSearchParams(req.postData());
      assert.equal(fields.get("form-name"),"charter-inquiry");
      assert.equal(fields.get("inquiryContact"),"true");
      assert.match(fields.get("inquiryId"),/^JC-[A-Z0-9]+$/);
      return r.fulfill({status:200,body:"OK"});
    }
    return r.continue();
  });
  await page.goto(origin+"/inquire",{waitUntil:"networkidle"});
  await page.getByRole("textbox",{name:/Full name/}).fill("Synthetic Test");
  await page.getByRole("textbox",{name:/Phone with country code/}).fill("+1 202 555 0147");
  await page.getByRole("checkbox",{name:/I agree that Jayant/}).check();
  await page.getByRole("main").getByRole("button",{name:"Request a callback",exact:true}).click();
  await page.getByRole("heading",{name:/Your inquiry has been received/}).waitFor({timeout:10000});
  assert.equal(posts,1);
  for(const path of ["/fleet/bell-407","/fleet","/","/contact","/pricing","/faq","/about"]){
    await page.goto(origin+path,{waitUntil:"domcontentloaded"});
    await page.locator("h1").waitFor({state:"attached"});
    for(const [width,height] of [[1440,900],[844,390],[768,1024],[320,568]]){
      await page.setViewportSize({width,height});
      const extra = await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
      assert.ok(extra<=1,path+" overflow "+extra);
    }
  }
  assert.deepEqual(errors,[]);
  console.log("Local callback accepted once, navigation and responsive checks passed.");
} finally {await browser.close();}
