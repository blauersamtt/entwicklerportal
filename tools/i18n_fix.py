import re,io,sys
f=sys.argv[1]
s=io.open(f,encoding='utf-8',newline='').read()
def unwrap_line(m):
    return re.sub(r"T\(('(?:\\.|[^'\\])*')\)",r"\1",m.group(0))
s,n1=re.subn(r"^  const (AREAS|IDEA_CATS) = \[.*$",unwrap_line,s,flags=re.M)
s,n2=re.subn(r"\[T\(('(?:\\.|[^'\\])*')\), T\(",r"[\1, T(",s)
s,n3=re.subn(r"\[('(?:\\.|[^'\\])+'), \1\]",r"[\1, T(\1)]",s)
s,n4=re.subn(r"\]\], T\(('(?:\\.|[^'\\])*')\)\)",r"]], \1)",s)
s,n5=re.subn(r"\.map\(\((\w)\) => \[\1, \1\]\)",r".map((\1) => [\1, T(\1)])",s)
s,n6=re.subn(r"\.startsWith\('Aktueller Build'\)",".startsWith(T('Aktueller Build'))",s)
io.open(f,'w',encoding='utf-8',newline='').write(s)
print(n1,n2,n3,n4,n5,n6)
