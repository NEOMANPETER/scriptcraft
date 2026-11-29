#!/usr/bin/env python3
"""
ScriptCraft 3.9.0 -> 3.9.1 patch (export + print fixes)

Usage:   python patch_scriptcraft.py index.html
Output:  index.patched.html   (your original index.html is NOT touched)

Every fix checks that its target text is found exactly once. If anything
cannot be matched it prints MISSED and leaves that fix out, so you will
never get a half-applied edit.
"""
import sys, pathlib

src = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "index.html")
html = src.read_text(encoding="utf-8").replace("\r\n", "\n")
report = []


def sub(name, old, new, expect=1):
    global html
    n = html.count(old)
    if n != expect:
        report.append(f"MISSED   {name}  (found {n}, expected {expect})")
        return
    html = html.replace(old, new)
    report.append(f"applied  {name}")


# 1. Fountain + Final Draft export crashed: `state` is not visible in the pure-function script.
sub("Fountain/FDX export crash (use meta, not state)",
    r"const tp=state&&state.titlePage?state.titlePage:{};",
    r"const tp=meta;", expect=2)

# 2. Naira sign was turned into '?' in PDFs.
sub("Naira sign in PDF (map table)",
    r"'\u20AC':'EUR'}",
    r"'\u20AC':'EUR','\u20A6':'N'}")
sub("Naira sign in PDF (character class)",
    r"\u2122\u20AC]",
    r"\u2122\u20AC\u20A6]")

# 3. Titles containing "context.", "text." etc. were being chopped at "EXT.".
sub("Title unwrap false match",
    r"var m2=/(?:INT\.\/EXT\.|EXT\.\/INT\.|INT\.|EXT\.|I\/E\.?)\s+\S/i.exec(t);",
    r"var m2=/\b(?:INT\.\/EXT\.|EXT\.\/INT\.|INT\.|EXT\.|I\/E\.?)\s+\S/i.exec(t);")

# 4. Print page breaks no longer depend on the "Page breaks" view toggle.
sub("Page break class reset",
    r"editor.querySelectorAll('.pb').forEach(function(e){e.classList.remove('pb','pb-cont');e.removeAttribute('data-pg');});",
    r"editor.querySelectorAll('.pb,.pbk').forEach(function(e){e.classList.remove('pb','pb-cont','pbk');e.removeAttribute('data-pg');});")
sub("Always-on print break marker",
    "  if(state.ui.pageBreaks!==false){\n    const els=editor.querySelectorAll('.element');",
    "  {const allEls=editor.querySelectorAll('.element');pm.breaks.forEach(function(b){const el=allEls[b.src];if(el){el.classList.add('pbk');el.setAttribute('data-pg',String(b.page));}});}\n"
    "  if(state.ui.pageBreaks!==false){\n    const els=editor.querySelectorAll('.element');")
sub("Print CSS: force break at pbk",
    r"  .element.pb{break-before:page;border-top:0!important;margin-top:0!important;padding-top:0!important}",
    "  .element.pbk{break-before:page;page-break-before:always}\n"
    r"  .element.pb{break-before:page;border-top:0!important;margin-top:0!important;padding-top:0!important}")

# 5. Home screen must never print.
sub("Hide home screen when printing",
    r".findbar,.readbar,.element.rev-mark::after{display:none!important}",
    r"#homeScreen,.findbar,.readbar,.element.rev-mark::after{display:none!important}")

# 6. Print honours font size, line spacing and revision marks from Export settings,
#    and recalculates page breaks right before printing.
sub("Print uses export settings",
    "window.addEventListener('afterprint',function(){$('printTitlePage').hidden=true;});",
    """window.addEventListener('beforeprint',function(){
  try{doPageBreaks();}catch(e){}
  const es=state.exportSettings||{};
  let s=$('scriptCraftPrintExtra');
  if(!s){s=document.createElement('style');s.id='scriptCraftPrintExtra';document.head.appendChild(s);}
  const fs=Number(es.fontSize)||12, lh=Number(es.lineHeight)||12;
  s.textContent='@media print{#editor.page{font-size:'+fs+'pt!important;line-height:'+(lh/fs)+'!important}'+(es.revisionMarks!==false?'.element.rev-mark::after{display:inline!important}':'')+'}';
});
window.addEventListener('afterprint',function(){$('printTitlePage').hidden=true;});""")

# 7. Version label
sub("Version number", "const APP_VERSION='3.9.0';", "const APP_VERSION='3.9.1';")

out = src.with_name("index.patched.html")
out.write_text(html, encoding="utf-8")
print("\n".join(report))
print(f"\nWrote {out}")
if any(r.startswith("MISSED") for r in report):
    print("Some fixes were skipped - send me the MISSED lines and I will adjust.")
