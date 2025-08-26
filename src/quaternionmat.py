import sympy
import sympy as sp
from sympy import Matrix,symbols,Matrix, cos, sin, pprint,sqrt


px,py,pz,qr,q1,q2,q3,ang,s = symbols("px,py,pz,qr,q1,q2,q3,ang,s")

class Quaternion:
    def __init__(self, qr,q1,q2,q3):
        self.qr = qr
        self.q1 = q1
        self.q2 = q2
        self.q3 = q3

    def clone(self):
        return Quaternion(
            self.qr, self.q1, self.q2, self.q3
        )

    def mult(self, other):
        """Multiply this quaternion by another quaternion"""
        a1, b1, c1, d1 = self.qr, self.q1, self.q2, self.q3
        a2, b2, c2, d2 = other.qr, other.q1, other.q2, other.q3

        return Quaternion(
            a1*a2 - b1*b2 - c1*c2 - d1*d2,   # qr
            a1*b2 + b1*a2 + c1*d2 - d1*c2,   # q1
            a1*c2 - b1*d2 + c1*a2 + d1*b2,   # q2
            a1*d2 + b1*c2 - c1*b2 + d1*a2    # q3
        )

    def magnitude(self):
        return sqrt(self.qr**2 + self.q1**2 + self.q2**2 + self.q3**2)


    def normalize(self):
        mag = self.magnitude()
        self.divscalar(mag)
        return self

    def conjugate(self):
        self.q1 *= -1
        self.q2 *= -1
        self.q3 *= -1
        return self

    def divscalar(self, sym):
        self.qr /= sym
        self.q1 /= sym
        self.q2 /= sym
        self.q3 /= sym
        return self
        
    def multscalar(self, sym):
        self.qr *= sym
        self.q1 *= sym
        self.q2 *= sym
        self.q3 *= sym
        return self
    
    

    def to_matrix(self):
        """Return as Sympy Matrix [w,x,y,z]"""
        return Matrix([self.qr, self.q1, self.q2, self.q3])

    def __repr__(self):
        return f"Quaternion({self.qr}, {self.q1}, {self.q2}, {self.q3})"



rot = Quaternion(qr, q1, q2, q3)
rotinv = rot.clone().conjugate().multscalar(s)
point = Quaternion(0, px, py, pz)

npoint = rot.mult(point).mult(rotinv)

#A*B = C
B = Matrix([[px],[py],[pz]])
C = Matrix(sp.simplify(npoint.to_matrix())[1:])


A = C.jacobian(sp.Transpose(B))      # 3x3 matrix


# simplified = sp.simplify(A.subs(qr**2 + q1**2, 1 - (q2**2 + q3**2)))
SA = A.applyfunc(lambda e: sp.simplify(e.subs(qr**2, 1 - (q1**2 + q2**2 + q3**2))))
A2d = SA.subs([(q1,0),(q2,0)])
pprint(A2d)
print(A2d)


print(SA)


