import { Vec2 } from "./resource"

export class Matrix3x3{
    mat:Float32Array
    constructor(mat: Float32Array){
        this.mat = mat
    }
    static Zero(){
        return new Matrix3x3(new Float32Array(Array(3*3).map(_=>0)))
    }
    static Indentity(){
        return new Matrix3x3(new Float32Array([1,0,0, 0,1,0, 0,0,1]))
    }
}

export class Matrix4x4 {
    mat: Float32Array

    constructor(mat: Float32Array) {
        this.mat = mat
    }

    static Zero() {
        return new Matrix4x4(new Float32Array(16)) // 16 zeros
    }

    static Identity() {
        return new Matrix4x4(new Float32Array([
            1, 0, 0, 0,
            0, 1, 0, 0,
            0, 0, 1, 0,
            0, 0, 0, 1
        ]))
    }

    static FromMatrix3x3(mat3: Matrix3x3) {
        const mat = new Float32Array(16)
        for (let i = 0; i < 3; i++) {
            for (let k = 0; k < 3; k++) {
                mat[i * 4 + k] = mat3.mat[i * 3 + k]
            }
            mat[i * 4 + 3] = 0
        }
        mat[12] = 0
        mat[13] = 0
        mat[14] = 0
        mat[15] = 1
        return new Matrix4x4(mat)
    }

    /** Multiply this matrix by another (this * other) */
    multiply(other: Matrix4x4): Matrix4x4 {
        const a = this.mat
        const b = other.mat
        const out = new Float32Array(16)

        for (let row = 0; row < 4; row++) {
            for (let col = 0; col < 4; col++) {
                out[row * 4 + col] =
                    a[row * 4 + 0] * b[col + 0] +
                    a[row * 4 + 1] * b[col + 4] +
                    a[row * 4 + 2] * b[col + 8] +
                    a[row * 4 + 3] * b[col + 12]
            }
        }

        return new Matrix4x4(out)
    }
}



export class Transform2D{
    position:Vec2
    scale:Vec2 = Vec2.One()
    rot:number = 0

    constructor(position:Vec2){
        this.position = position
    }

}

export function getpropmat(tranform: Transform2D){
    // ⎡sx⋅cos(rot)  -sy⋅sin(rot)  px⎤
    // ⎢sx⋅sin(rot)  sy⋅cos(rot)   py⎥
    // ⎣     0            0       1 ⎦
    const t = tranform
    return new Matrix3x3(new Float32Array([
        t.scale.x*Math.cos(t.rot), -t.scale.y*Math.sin(t.rot), t.position.x,
        t.scale.x*Math.sin(t.rot), t.scale.y*Math.cos(t.rot), t.position.y,
        0, 0, 1
    ]))

}
// export function getviewmat(tranform: Transform2D){
//     // ⎡sx⋅cos(rot)  -sx⋅sin(rot)  px⋅sx⋅cos(rot) - py⋅sx⋅sin(rot)⎤
//     // ⎢sy⋅sin(rot)  sy⋅cos(rot)   px⋅sy⋅sin(rot) + py⋅sy⋅cos(rot)⎥
//     // ⎣     0            0                       1               
//     const t = tranform
//     return new Float32Array([
//         t.scale.x*Math.cos(t.rot), -t.scale.x*Math.sin(t.rot), t.position.x*t.scale.x*Math.cos(t.rot) - t.position.y*t.scale.x*Math.sin(t.rot),
//         t.scale.y*Math.sin(t.rot), t.scale.y*Math.cos(t.rot), t.position.x*t.scale.y*Math.sin(t.rot) - t.position.y*t.scale.y*Math.cos(t.rot),
//         0, 0, 1
//     ])

// }

export function getviewmat(transform: Transform2D) {
    const c = Math.cos(-transform.rot)
    const s = Math.sin(-transform.rot)

    const sx = 1.0 / transform.scale.x
    const sy = 1.0 / transform.scale.y
    const tx = -transform.position.x
    const ty = -transform.position.y

    return new Float32Array([
        c * sx, -s * sy, c*tx - s*ty,
        s * sx,  c * sy, s*tx + c*ty,
        0, 0, 1
    ])
}

export function orthographic(left: number, right: number, bottom: number, top: number, near: number, far: number): Matrix4x4 {
    const rl = right - left
    const tb = top - bottom
    const fn = far - near

    return new Matrix4x4(new Float32Array([
        2 / rl, 0,       0,       -(right + left) / rl,
        0,      2 / tb,  0,       -(top + bottom) / tb,
        0,      0,      -2 / fn,  -(far + near) / fn,
        0,      0,       0,        1
    ]))
}