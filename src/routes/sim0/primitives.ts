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

export class Matrix4x4{
    mat:Float32Array
    constructor(mat: Float32Array){
        this.mat = mat
    }
    static Zero(){
        return new Matrix4x4(new Float32Array(Array(4*4).map(_=>0)))
    }
    static Indentity(){
        return new Matrix3x3(new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]))
    }
    static FromMatrix3x3(mat3: Matrix3x3){
        const mat = new Float32Array(4*4)
        for(let i=0; i<3; i++){
            for(let k=0; k<3; k++){
                mat[i*4 + k] = mat3.mat[i*3 + k]
            }
            mat[i*4 + 3] = 0
        }
        mat[3*4] = 0
        mat[3*4 + 1] = 0
        mat[3*4 + 2] = 0
        mat[3*4 + 3] = 1
        const mat4 = new Matrix4x4(mat)
        return mat4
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
export function getviewmat(tranform: Transform2D){
    // ⎡sx⋅cos(rot)  -sx⋅sin(rot)  px⋅sx⋅cos(rot) - py⋅sx⋅sin(rot)⎤
    // ⎢sy⋅sin(rot)  sy⋅cos(rot)   px⋅sy⋅sin(rot) + py⋅sy⋅cos(rot)⎥
    // ⎣     0            0                       1               
    const t = tranform
    return new Float32Array([
        t.scale.x*Math.cos(t.rot), -t.scale.x*Math.sin(t.rot), t.position.x*t.scale.x*Math.cos(t.rot) - t.position.y*t.scale.x*Math.sin(t.rot),
        t.scale.y*Math.sin(t.rot), t.scale.y*Math.cos(t.rot), t.position.x*t.scale.y*Math.sin(t.rot) - t.position.y*t.scale.y*Math.cos(t.rot),
        0, 0, 1
    ])

}