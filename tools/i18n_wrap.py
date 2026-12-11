# Umschliesst sichtbare Texte in den JS-Dateien mit T('...'), damit sie zur Laufzeit uebersetzt werden koennen.
import re,io,sys
def human(t):
    if len(t.strip())<2: return False
    if not re.search(r"[A-Za-zÄÖÜäöü]{2}",t): return False
    if re.fullmatch(r"[a-z0-9_.:#/\-\[\]=,% ]+",t) and ' ' not in t.strip(): return False
    if re.fullmatch(r"[a-z0-9_\- .:#>\[\]=\"',()*+~^$|]+",t) and not re.search(r"[A-ZÄÖÜ]",t) and not re.search(r"[äöüß]",t):
        if not re.search(r"[a-z]{3,} [a-z]{3,} [a-z]{3,}",t): return False
    return True
SKIP_CALL=re.compile(r"\.(includes|startsWith|endsWith|indexOf|split|replace|replaceAll|match|test|getItem|setItem|removeItem|querySelector|querySelectorAll|getElementById|createElement|addEventListener|removeEventListener|setAttribute|getAttribute|removeAttribute|closest|matches|setProperty|removeProperty|execCommand|get|has|set|localeCompare|toLocaleDateString|toLocaleTimeString|toLocaleString|padStart|charAt|normalize)\(\s*$|\b(api|go|T|RegExp|Error|typeof|case|new Event|require)\s*\(?\s*$")
def wrap(src):
    out=[];i=0;n=len(src);count=0
    def prev_sig():
        j=len(out)-1
        s=''.join(out[-1:]) if out else ''
        txt=''.join(out)[-80:]
        return txt.rstrip()
    last_sig=''   # letztes bedeutsames Zeichen (fuer Regex-Erkennung)
    while i<n:
        c=src[i]
        if src.startswith('//',i):
            j=src.find('\n',i); j=n if j<0 else j
            out.append(src[i:j]); i=j; continue
        if src.startswith('/*',i):
            j=src.find('*/',i)+2
            out.append(src[i:j]); i=j; continue
        if c=='`':
            j=i+1
            while j<n and src[j]!='`':
                j+=2 if src[j]=='\\' else 1
            out.append(src[i:j+1]); i=j+1; last_sig='`'; continue
        if c=='/' and (last_sig=='' or last_sig in '(,=:[!&|?{};\n'):
            j=i+1; incls=False
            while j<n and (src[j]!='/' or incls):
                if src[j]=='\\': j+=1
                elif src[j]=='[': incls=True
                elif src[j]==']': incls=False
                elif src[j]=='\n': break
                j+=1
            if j<n and src[j]=='/':
                j+=1
                while j<n and src[j].isalpha(): j+=1
                out.append(src[i:j]); i=j; last_sig=')'; continue
        if c in '\'"':
            j=i+1
            while j<n and src[j]!=c:
                j+=2 if src[j]=='\\' else 1
            lit=src[i:j+1]; body=src[i+1:j]
            text=body.replace("\\'","'").replace('\\"','"').replace('\\n','\n')
            before=''.join(out)[-120:] if True else ''
            bs=before.rstrip()
            after=src[j+1:j+12].lstrip()
            ok=human(text)
            if ok and after.startswith(':') and (bs.endswith('{') or bs.endswith(',')): ok=False       # Objektschluessel
            if ok and (bs.endswith('===') or bs.endswith('!==') or bs.endswith('==') or bs.endswith('!=') or after.startswith('===') or after.startswith('!==') or after.startswith('==') or after.startswith('!=')): ok=False
            if ok and SKIP_CALL.search(before): ok=False
            if ok and bs.endswith('[') and after.startswith(']'): ok=False                                # obj['schluessel']
            if ok and re.search(r"\b(class|type|href|src|style|accept|autocomplete|rel|target|name|id|for|method|role|lang|d|viewBox|fill|stroke|points|transform):\s*$",before): ok=False
            if ok:
                out.append('T('+lit+')'); count+=1
            else:
                out.append(lit)
            i=j+1; last_sig=')'; continue
        out.append(c)
        if not c.isspace(): last_sig=c
        elif c=='\n' and last_sig not in ')]}' and False: last_sig='\n'
        i+=1
    return ''.join(out),count
for f in sys.argv[1:]:
    s=io.open(f,encoding='utf-8',newline='').read()
    new,c=wrap(s)
    io.open(f,'w',encoding='utf-8',newline='').write(new)
    print(f,c)
