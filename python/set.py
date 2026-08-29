#s={} ->Dict
#s={1,2,3}
#print(type(s))

a={1,2,7,3,2,7,1,7,3}
print(a)

'''
add()
update()
pop()
remove()
'''
s={1,3,7,8}
#s.add(24)
#s.update({24,4,6,10})
#s.pop()
#s.remove(3)
print(s)

'''
union
intersection
difference
is subset
is superset
'''
h={1,3,5,7,9}
b={3,7}
#print(h.union(b))
#print(h.intersection(b))
#print(h.difference(b))
#print(b.issubset(h))
print(h.issuperset(b))