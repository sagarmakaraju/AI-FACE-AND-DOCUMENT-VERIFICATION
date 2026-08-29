#tuple
a=()
print(type(a))

b=(3,1,7.2,False,"Ravi",10)
#print(b)
#print(b[4])
#print(b[-3])
#print(b[0:4:2])
print(0 in b)
print(24 not in b)

h=(7,3,24,1,8,13,4)
print(max(h))
print(min(h))
print(sum(h))
print(len(h))

t1=(7,8,9)
t2=(24,25,26)
print(t1+t2)

d=(1,3,5,7)
print(d*7)

e=(2,4,6,8)
for i in e:
    print(i)
    
b1=(1,2,3)
b2=(1,2,3)
print(b1 is not b2)
print(b1 is b2)    
    