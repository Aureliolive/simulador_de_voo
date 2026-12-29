"""Pouso com piloto automático num navegador sem janela. Uso: pouso.py [ilha|rec]"""
import pathlib
import sys

from playwright.sync_api import sync_playwright

PAGINA = (pathlib.Path(__file__).resolve().parent.parent / "index.html").as_uri()
LOCAL = next((k for k in ('ilha', 'rec') if k in sys.argv), 'for')
AVIAO = next((k for k in ('digital',) if k in sys.argv), 'leve')
PILOTO = """async () => {
  const lim = (v, a) => Math.max(-a, Math.min(a, v));
  marca({ loc: 'LOCAL', avi: 'AVIAO', mis: 'pou', win: 0, cli: 'lim', eme: 'nada' });
  await new Promise(r => preparar_(r));
  document.querySelector('[name=win][value="0"]').checked = true;
  document.getElementById('start').click();
  stick.on = true;
  for (let t = 0; t < 170 && mode === 'fly'; t += 1 / 60) {
    const p = S.p, h = p[1] - EL - 1.07, kt = S.ias * KT, rumo = Math.atan2(S.v[0], -S.v[2]);
    if (S.gnd) { S.thr = 0; stick.y = 0; key.Space = kt < 45; stick.x = lim(-p[0] * .03 - S.ps * 3 - S.R, 1); }
    else {
      stick.x = lim((lim(-p[0] * .006, .5) - rumo) * 2.5, .8);
      let vs = -1.8 + lim((EL + 1 + (p[2] + 300) * .0524 - p[1]) * .25, 2);
      S.flap = 3; S.thr = lim(Math.max(0, .42 + (66 - kt) * .05), 1);
      if (h < 7 && p[2] < 150) { vs = -Math.max(.5, h * .28); S.thr = 0; }
      stick.y = lim((vs - S.v[1]) * .18 - S.Q, .9);
    }
    advance(1 / 60);
  }
  return { mode, toque: game.td, x: S.p[0], z: S.p[2], pista: onRwy(S.p[0], S.p[2]) };
}"""

with sync_playwright() as p:
    nav = p.chromium.launch(args=["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"])
    pag = nav.new_page()
    erros = []
    pag.on("pageerror", lambda e: erros.append(str(e)))
    # o ciclo de desenho fica parado: o teste avança o tempo à mão
    pag.add_init_script("window.requestAnimationFrame = () => 1")
    three = [a for a in sys.argv[1:] if a.endswith('.js')]
    if three:  # cópia local do three.min.js, para testar sem internet
        pag.route("**/three.min.js", lambda r: r.fulfill(path=three[0], content_type="text/javascript"))
    pag.goto(PAGINA)
    r = pag.evaluate(PILOTO.replace('LOCAL', LOCAL).replace('AVIAO', AVIAO))
    nav.close()

ok = r["mode"] == "end" and r["pista"] and r["toque"] and r["toque"]["vs"] < 400 and not erros
print(r, erros)
print("Pouso aprovado" if ok else "Pouso reprovado")
sys.exit(0 if ok else 1)
