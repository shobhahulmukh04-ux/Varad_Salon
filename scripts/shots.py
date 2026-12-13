"""Scroll-through screenshots for QA. Usage: python3 scripts/shots.py URL OUTDIR [page] [desktop|mobile] [positions in vh, comma-separated]"""
import sys, asyncio
from playwright.async_api import async_playwright
url, out = sys.argv[1], sys.argv[2]
page_path = sys.argv[3] if len(sys.argv) > 3 else ""
mode = sys.argv[4] if len(sys.argv) > 4 else "desktop"
pos = [float(x) for x in (sys.argv[5] if len(sys.argv) > 5 else "0,0.5,1,1.6,2.4,3.2").split(",")]
vp = {"width": 1440, "height": 900} if mode == "desktop" else {"width": 390, "height": 844}
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--no-sandbox"])
        ctx = await b.new_context(viewport=vp, device_scale_factor=1 if mode == "desktop" else 2, is_mobile=(mode != "desktop"), has_touch=(mode != "desktop"))
        await ctx.add_init_script("try{sessionStorage.setItem('vp','1')}catch(e){}")
        pg = await ctx.new_page()
        errs = []
        pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
        pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto(url.rstrip("/") + "/" + page_path, wait_until="networkidle")
        await pg.wait_for_timeout(1200)
        H = await pg.evaluate("document.documentElement.scrollHeight")
        print("docH", H, "overflowX", await pg.evaluate("document.documentElement.scrollWidth > innerWidth"))
        for i, v in enumerate(pos):
            y = int(v * vp["height"])
            await pg.evaluate(f"window.scrollTo(0,{y})")
            await pg.wait_for_timeout(1300)
            await pg.screenshot(path=f"{out}/{mode}_{page_path or 'home'}_{i:02d}.png")
        print("errors:", errs[:5])
        await b.close()
asyncio.run(main())
