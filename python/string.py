#collection of characters
'''
single quotes
double quotes
triple quotes
'''
a='ram'
b="ram"
c='''ram'''
print(type(a),type(b),type(c))

d="book's"
print(d)

e='''sagar's pen''s'''
print(e)

'''
string methods
lower()
upper()
endswith()
startswith()
replace()
split()
remove prefix()
remove suffix()
index()
fid()
count()
strip()
lstrip()
rstrip()
'''

g="Ram"
print(g.lower())

h="hima"
print(h.upper())

i="ravi varma"
print(i.endswith("varma"),i.startswith("r"))

j="kalyan babu"
print(j.replace("babu","varma"))

k="prajyesh babu"
print(k.index("prajyesh"))

l="subbu"
print(l.count('b'))

m="hima bindu"
print(m.removeprefix("hima"))

n="ram narayana"
print(n.removesuffix("narayana"))

o="     obul      "
print(o.split(),o.lstrip(),o.rstrip())
#lstrip removes leftside space
#rstrip removes rightside space

p="prem"
print(len(p))




