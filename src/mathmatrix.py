import sympy as sp
from sympy import cos, sin, Matrix


px,py,pz, sx,sy,sz, qr,q1,q2,q3,s = sp.symbols("px,py,pz, sx,sy,sz, qr,q1,q2,q3,s")
matpos = Matrix([
    [1,0,0,px],
    [0,1,0,py],
    [0,0,1,pz],
    [0,0,0,1],
])

matsca = Matrix([
    [sx,0,0,0],
    [0,sy,0,0],
    [0,0,sz,0],
    [0,0,0, 1],
])

# matrot = Matrix([
#     [s*(-2*q2**2 - 2*q3**2 + 1), 2*s*(q1*q2 - q3*qr), 2*s*(q1*q3 + q2*qr), 0], 
#     [2*s*(q1*q2 + q3*qr), s*(-2*q1**2 - 2*q3**2 + 1), 2*s*(-q1*qr + q2*q3), 0], 
#     [2*s*(q1*q3 - q2*qr), 2*s*(q1*qr + q2*q3), s*(-2*q1**2 - 2*q2**2 + 1), 0],
#     [0, 0, 0, 1]
# ])

matrot = Matrix([
    [s*(1 - 2*q3**2), -2*q3*qr*s, 0, 0], 
    [2*q3*qr*s, s*(1 - 2*q3**2), 0, 0], 
    [0, 0, s, 0],
    [0,0,0,1]
])

# matrot = sympy.Matrix([
#     [sympy.cos(rot), -sympy.sin(rot),0],
#     [sympy.sin(rot), sympy.cos(rot),0],
#     [0,0,1],
# ])

print("prop matrix")
modelmat = matpos * matrot * matsca
sp.pprint(modelmat)
print(modelmat)
print("\n\n")

print("view matrix")
viewmat = matsca * matrot *  matpos
sp.pprint(viewmat)
print(viewmat)
print("\n\n")