"""Vérifie que les calculs de WanaTurf donnent les mêmes résultats que l'ancienne calculatrice.

Tire des centaines de cas au hasard (mise fixe, gain visé, remboursé, commission)
et compare mises, retours et gains au centime près. Les cas avec décote ne sont pas comparés :
l'ancienne version ne la connaissait pas. Les cas avec mise à la main non plus depuis la 1.37 :
elle est remplacée par la mise verrouillée (tests/test_mise_verrouillee.py).

Demande Playwright :  pip install playwright  puis  playwright install chromium
Utilisation :         python outils/build.py  puis  python tests/test_equivalence.py 200
Résultat attendu :    "diff": 0
"""
import sys, asyncio, random, json, os
from pathlib import Path
from playwright.async_api import async_playwright
ROOT = Path(__file__).resolve().parent.parent
ORIG = (ROOT / "reference" / "ancienne-version-gemini.html").as_uri(); NEW = (ROOT / "apercu.html").as_uri()
random.seed(7)
ODDS = [1.2,1.5,1.8,2.1,2.5,2.75,3,3.4,3.5,4,4.5,5,5.5,6,6.5,7,7.5,8,9,10,11,12,13,15,17,19,21,26,34,41]
def scen(k):
    n = random.randint(2,6); kind = random.choices(['std','np','man','tgt'],[45,25,15,15])[0]
    odds = [random.choice(ODDS) + random.choice([0,0,0.05,0.1,0.25]) for _ in range(n)]
    if random.random()<0.15: odds[random.randrange(n)] = None
    s = {'n':n,'odds':odds,'total':round(random.uniform(5,500),2),'comm':random.random()<0.7,'rate':random.choice([2,5,6.5]),'kind':kind,'np':[],'man':None,'target':None}
    valid=[i for i,o in enumerate(odds) if o]
    if kind=='np' and len(valid)>=2: s['np']=random.sample(valid, random.choice([1,1,2]) if len(valid)>2 else 1)
    if kind=='man' and valid: s['man']=random.choice(valid); s['manStake']=round(random.uniform(0.5, s['total']*0.8),2)
    if kind=='tgt': s['target']=round(random.uniform(5,200),2)
    return s
async def run_orig(pg, s):
    await pg.goto(ORIG)
    for _ in range(s['n']-2): await pg.click('#add-selection-btn')
    await pg.evaluate("""(s)=>{const fire=(el)=>el.dispatchEvent(new Event('input',{bubbles:true}));
      const cc=document.getElementById('commission-checkbox'); if(cc.checked!==s.comm) cc.click();
      const cr=document.getElementById('commission-rate'); cr.value=String(s.rate); fire(cr);
      const ts=document.getElementById('total-stake'); ts.value=String(s.total); fire(ts);
      const odds=[...document.querySelectorAll('.selection-odds')];
      s.odds.forEach((o,i)=>{ odds[i].value = o==null?'':String(o); fire(odds[i]); });
      s.np.forEach(i=>document.querySelectorAll('.no-profit-checkbox')[i].click());
      if(s.man!==null){ document.querySelectorAll('.manual-profit-checkbox')[s.man].click(); const st=document.querySelectorAll('.stake-output')[s.man]; st.value=String(s.manStake); fire(st); }
      if(s.target!==null){ document.getElementById('return-profit-checkbox').click(); const t=document.getElementById('return-profit-target'); t.value=String(s.target); fire(t); }
    }""", s)
    return await pg.evaluate("""()=>({stakes:[...document.querySelectorAll('.stake-output')].map(e=>e.value),rets:[...document.querySelectorAll('.return-profit')].map(e=>e.value),nets:[...document.querySelectorAll('.net-profit')].map(e=>e.value),profit:document.getElementById('profit-output').value,ret:document.getElementById('return-output').value,odd:document.getElementById('final-odd-output').value,total:document.getElementById('total-stake').value})""")
async def run_new(pg, s):
    return await pg.evaluate("""(s)=>{const r=WTEngine.compute({mode:s.target!==null?'target':'stake',total:String(s.total),target:s.target!==null?String(s.target):'',commissionOn:s.comm,commissionRate:String(s.rate),
       rows:s.odds.map((o,i)=>({odds:o==null?'':String(o),refund:s.np.includes(i),manual:s.man===i,manualStake:s.man===i?String(s.manStake):''}))});
       const f=x=>x==null?'':x.toFixed(2);
       return {ok:r.ok,stakes:r.rows.map(o=>r.ok&&o.active?f(o.stake):''),rets:r.rows.map(o=>r.ok&&o.active?f(o.ret):''),nets:r.rows.map(o=>r.ok&&o.active?f(o.gross):''),
         profit:r.ok?f(r.summary.net):'',ret:r.ok?f(r.summary.netReturn):'',odd:r.ok?r.summary.finalOdds.toFixed(3):'',total:r.total>0?r.total.toFixed(2):'',errors:r.errors}}""", s)
async def main():
    N=int(sys.argv[1]) if len(sys.argv) > 1 else 200
    async with async_playwright() as p:
        exe = os.environ.get("CHROME_PATH")
        b = await (p.chromium.launch(executable_path=exe) if exe else p.chromium.launch())
        po = await b.new_page(); pn = await b.new_page()
        for pg in (po,pn): await pg.route("**/fonts.g*/**", lambda r: r.abort())
        await pn.goto(NEW)
        stats={"cases":0,"rows":0,"diff":0,"ok":0,"kinds":{}}; diffs=[]
        for k in range(N):
            s=scen(k); o=await run_orig(po,s); n=await run_new(pn,s); stats["cases"]+=1; stats["ok"]+=1 if n["ok"] else 0; kk=s["kind"]+("-ok" if n["ok"] else "-blank"); stats["kinds"][kk]=stats["kinds"].get(kk,0)+1
            if s['man'] is not None: continue  # mise à la main remplacée par la mise verrouillée (1.37) : calcul différent, voir tests/test_mise_verrouillee.py
            keys=['stakes','rets','nets','profit','ret','odd']
            if s['target'] is not None: keys.append('total')
            bad=[]
            for key in keys:
                if key in ('stakes','rets','nets'):
                    for i,(a,c) in enumerate(zip(o[key],n[key])):
                        stats['rows']+=1
                        if a!=c: bad.append((key,i,a,c))
                elif o[key]!=n[key]: bad.append((key,o[key],n[key]))
            if bad: stats['diff']+=1; diffs.append((s['kind'],s,bad[:4],n.get('errors')))
        print(json.dumps(stats))
        for d in diffs[:8]: print(d)
        await b.close()
asyncio.run(main())
