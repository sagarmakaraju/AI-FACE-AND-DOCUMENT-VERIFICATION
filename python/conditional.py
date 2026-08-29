'''
if
else
elif
nestedif
'''

'''
if condition :
   statement
else :
     statement 
'''
#if True:
#   print("I")
#else:
#   print("U")    
    
#if False:
#   print("if")
#elif False:
#   print("elif")
#else:
#   print("else")      

if True:
    print("outer if")
    if False:
        print("inner if")
    else:
        print("inner else")
else:
    print("outer else")