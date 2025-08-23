import sympy


px,py, sx, sy, rot = sympy.symbols("px,py, sx, sy, rot")
matpos = sympy.Matrix([
    [1,0,px],
    [0,1,py],
    [0,0,1],
])

matsca = sympy.Matrix([
    [sx,0,0],
    [0,sy,0],
    [0,0,1],
])

matrot = sympy.Matrix([
    [sympy.cos(rot), -sympy.sin(rot),0],
    [sympy.sin(rot), sympy.cos(rot),0],
    [0,0,1],
])

print("prop matrix")
modelmat = matpos * matrot * matsca
sympy.pprint(modelmat)

print("view matrix")
viewmat = matsca * matrot *  matpos
sympy.pprint(viewmat)