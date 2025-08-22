import type { NumericRange } from "@sveltejs/kit";
import { assert, ErrorAssert } from "./error";
import { FixedList, Vec2 } from "./resource";
import { render } from "svelte/server";
import { canvas } from "./main";


// export async function load_opengl(){ 
//     const gl = canvas.elm?.getContext("webgl2")
//     if(!gl){console.error("Fail to create context");return}

//     const vertexShaderSource = `#version 300 es
//         in vec2 a_position;
//         void main() {
//             gl_Position = vec4(a_position, 0.0, 1.0);
//         }
//     `

//     // Fragment shader source
//     const fragmentShaderSource = `#version 300 es
//         precision mediump float;
//         out vec4 outColor;
//         void main() {
//             outColor = vec4(1.0, 0, 0, 1.0); // Blue color
//         }
//     `

//     function createShader(type:GLenum, source:string) {
//         if(!gl)return

//         const shader = gl.createShader(type)!
//         gl.shaderSource(shader, source);
//         gl.compileShader(shader);
//         if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
//           console.error("Shader compile failed: ", gl.getShaderInfoLog(shader));
//           gl.deleteShader(shader);
//           return null;
//         }
//         return shader;
//     }

//     function createProgram(vertexShader:WebGLShader, fragmentShader:WebGLShader) {
//         if(!gl) return
//         const program = gl.createProgram();
//         gl.attachShader(program, vertexShader);
//         gl.attachShader(program, fragmentShader);
//         gl.linkProgram(program);
//         if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
//             console.error("Program link failed: ", gl.getProgramInfoLog(program));
//             gl.deleteProgram(program);
//             return null;
//         }
//         return program;
//     }

//     // Create shaders and program
//     const vertexShader = createShader(gl.VERTEX_SHADER, vertexShaderSource);
//     const fragmentShader = createShader( gl.FRAGMENT_SHADER, fragmentShaderSource);
//     if(!(fragmentShader && vertexShader)) return

//     const program = createProgram(vertexShader, fragmentShader);
//     if(!program)return

//     // Look up the location of the attribute
    
//     //--------------------------------------------------------------------------------

//     const vao = gl.createVertexArray()
//     gl.bindVertexArray(vao)

//     const positions = new Float32Array([
//     -0.5, -0.5,  
//     0.5, -0.5,  
//     0.5,  0.5,
//     -0.5,  0.5,  
//     ]);

//     const positionBuffer = gl.createBuffer();
//     gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
//     gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);

//     const positionAttributeLocation = gl.getAttribLocation(program, "a_position");
//     gl.vertexAttribPointer(
//         positionAttributeLocation,
//         2,          // size (2 components per iteration)
//         gl.FLOAT,   // type
//         false,      // normalize
//         0,          // stride (0 = move forward size * sizeof(type) each iteration)
//         0           // offset
//     );
//     gl.enableVertexAttribArray(positionAttributeLocation);

//     const elemindex = new Uint16Array([
//         0,1,2,
//         0,2,3,
//     ])

//     const elementBuffer = gl.createBuffer()
//     gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, elementBuffer)
//     gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, elemindex, gl.STATIC_DRAW)


//     gl.bindVertexArray(null)

//     //--------------------------------------------------------------------------------

//     function draw(program:WebGLProgram){
//         if(!gl)return

//         gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
//         gl.clearColor(0.75, 0.75, 0.75, 1.0);  // light gray background
//         gl.clear(gl.COLOR_BUFFER_BIT);        

//         gl.useProgram(program);
//         gl.bindVertexArray(vao)

//         gl.drawElements(gl.TRIANGLES,6, gl.UNSIGNED_SHORT,0);
//     }
//     draw(program)

// }

export class Canvas{
    elm?:HTMLCanvasElement
    height:number
    width:number
    context?: WebGL2RenderingContext

    constructor(height:number, width:number){
        this.width = width
        this.height = height
    }
    
}

export class Color{
    r:number
    g:number
    b:number

    constructor(r:number, g:number, b:number){
        this.r =r; this.g =g;this.b =b
    }
}

export function createVertexColor(vertexlen:number, color:Color){
    const c = new Float32Array(vertexlen * 3)
    for(let i=0; i<c.length; i+= 3){
        c[i] = color.r/255
        c[i+1] = color.g/255
        c[i+2] = color.b/255
    }
    return c
}

export function createElmIndex(elmlength:number):Uint16Array{
    const elms = new Uint16Array(elmlength * 3)
    for(let i=0; i<elmlength; i+=3){
            const k = i/3
            elms[i] = 0
            elms[i+1] = k + 1 
            elms[i+2] = k + 2
    }
    return elms
}


function createShader(gl: WebGL2RenderingContext, type:GLenum, source:string) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error("Shader compile failed: ", gl.getShaderInfoLog(shader));
      gl.deleteShader(shader);
      return null;
    }
    return shader;
}

function createProgram(gl: WebGL2RenderingContext, vertexShader:WebGLShader, fragmentShader:WebGLShader) {
    const program = gl.createProgram();
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        console.error("Program link failed: ", gl.getProgramInfoLog(program));
        gl.deleteProgram(program);
        return null;
    }
    return program;
}
export function getGlContext(){
    if(!canvas.context){throw ErrorAssert.create("Canvas webgl2 context is undefined")}
    return canvas.context
}


class Shader{
    vertattrloc:Map<string, number>
    program: WebGLProgram
    constructor(vertattrloc:Map<string, number>, program: WebGLProgram){
        this.program = program
        this.vertattrloc = vertattrloc
    }
}

interface IShaderInit{
    init: (gl: WebGL2RenderingContext)=>Shader
}

export class ShaderV0 implements IShaderInit{
    vertshadersource = `#version 300 es
        in vec2 v_position;
        in vec3 v_color;
        out vec3 f_color;

        void main() {
            gl_Position = vec4(v_position, 0.0, 1.0);
            f_color = v_color;
        }
    `
    fragshadersource = `#version 300 es
        precision mediump float;

        in vec3 f_color;
        out vec4 outColor;

        void main() {
            outColor = vec4(f_color, 1.0); // Blue color
        }
    `

    init(gl: WebGL2RenderingContext){
        const vertshader = createShader(gl, gl.VERTEX_SHADER, this.vertshadersource)
        if( !vertshader){throw ErrorAssert.create("vertshader is null")}
        
        const fragshader = createShader(gl, gl.FRAGMENT_SHADER, this.fragshadersource)
        if( !fragshader){throw ErrorAssert.create("fragshader is null")}
        
        const program = createProgram(gl, vertshader, fragshader)
        if(!program){ throw ErrorAssert.create("vertshader is null")}

        gl.deleteShader(vertshader)
        gl.deleteShader(fragshader)
        

        const attrpos = gl.getAttribLocation(program, "v_position")
        assert(attrpos != -1, "")

        const attrcolor = gl.getAttribLocation(program, "v_color")
        assert(attrcolor != -1, "")

        const vertattrloc = new Map<string, number>
        vertattrloc.set("position", attrpos)
        vertattrloc.set("color", attrcolor)

        return new Shader(vertattrloc, program)
    }

}


export class MeshV0{
    vertpos:Float32Array
    vertcolor:Float32Array
    elmsindex:Uint16Array

    constructor(vertpos:Float32Array, vertcolor:Float32Array, elmsindex:Uint16Array){
        this.vertpos = vertpos
        this.vertcolor = vertcolor
        this.elmsindex = elmsindex
    }
}

export class RenderElement{
    vbo_position:WebGLBuffer
    vbo_color:WebGLBuffer
    vbo_elm:WebGLBuffer
    vao: WebGLVertexArrayObject
    elemlength:number

    constructor( vbo_position:WebGLBuffer, vbo_color:WebGLBuffer ,vbo_elm:WebGLBuffer, vao: WebGLVertexArrayObject, elemlength:number){
        this.vbo_position = vbo_position;
        this.vbo_color = vbo_color;
        this.vbo_elm = vbo_elm;
        this.vao = vao;
        this.elemlength = elemlength;
    }
}

interface IRenderElementInit{
    init:(gl: WebGL2RenderingContext, shader: Shader)=>RenderElement
}
export class RenderElementV0 implements IRenderElementInit{
    mesh:MeshV0
    constructor( mesh:MeshV0){
        this.mesh = mesh
    }

    init(gl: WebGL2RenderingContext, shader: Shader) {
        const vao = gl.createVertexArray();
        gl.bindVertexArray(vao);
    
        // --- Position buffer ---
        const vbo_position = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, vbo_position);
        gl.bufferData(gl.ARRAY_BUFFER, this.mesh.vertpos, gl.STATIC_DRAW);
    
        const attrpos = shader.vertattrloc.get("position");
        assert(attrpos !== undefined, "position attribute not found");
        gl.vertexAttribPointer(attrpos as GLint, 2, gl.FLOAT, false, 0, 0);
        gl.enableVertexAttribArray(attrpos as GLint);
    
        // --- Color buffer ---
        const vbo_color = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, vbo_color);
        gl.bufferData(gl.ARRAY_BUFFER, this.mesh.vertcolor, gl.STATIC_DRAW);
    
        const attrcolor = shader.vertattrloc.get("color");
        assert(attrcolor !== undefined, "color attribute not found");
        gl.vertexAttribPointer(attrcolor as GLint, 3, gl.FLOAT, false, 0, 0);
        gl.enableVertexAttribArray(attrcolor as GLint);
    
        // --- Element buffer ---
        const vbo_elm = gl.createBuffer();
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, vbo_elm);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, this.mesh.elmsindex, gl.STATIC_DRAW);
    
        assert(this.mesh.elmsindex.length % 3 === 0, "elm must be triangles");
        const elemlength = this.mesh.elmsindex.length / 3;
    
        gl.bindVertexArray(null);
    
        // ✅ store in your RenderElementShare
        return new RenderElement(
            vbo_position,
            vbo_color,
            vbo_elm,
            vao,
            elemlength
        );
    }
}

enum ShaderObjectVertexAttribute{
    position, color
}

export class RenderShaderGroup{
    pengine: RenderEngine
    renderElms:FixedList<RenderElement> = new FixedList()
    shader: Shader
    
    constructor(pengine: RenderEngine, shader:IShaderInit){
        this.shader = shader.init(pengine.gl)
        this.pengine = pengine
    }

    addelm(elm: IRenderElementInit){
        this.renderElms.add(elm.init(this.pengine.gl, this.shader))
        return this
    }
    
    render(){
        const gl = this.pengine.gl

        gl.useProgram(this.shader.program)

        for(const elm of this.renderElms){
            console.log(elm)
            gl.bindVertexArray(elm.vao)
            gl.drawElements(gl.TRIANGLES,elm.elemlength, gl.UNSIGNED_SHORT,0)
        }
    }
}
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

export class Transform{
    position:Vec2
    scale:Vec2 = Vec2.Zero()
    rot:number = 0

    mat: Matrix3x3 = Matrix3x3.Indentity()
    constructor(position:Vec2){
        this.position = position
    }

    calc_transformMatrix(){
        this.mat.mat = new Float32Array([
            this.scale.x*Math.cos(this.rot) , -this.scale.y*Math.sin(this.rot), this.position.x,
            this.scale.x*Math.sin(this.rot), this.scale.y*Math.cos(this.rot),this.position.y,
            0 , 0 ,1
        ])
    }
}

class Camera{
    position: Vec2
    viewsize: Vec2
    constructor(position: Vec2, viewsize: Vec2){
        this.position = position
        this.viewsize = viewsize
    }
}

export class RenderEngine{
    gl: WebGL2RenderingContext

    shadergroups: RenderShaderGroup[] = []

    camera: Camera

    constructor(gl: WebGL2RenderingContext, camera: Camera){
        this.gl = gl
        this.camera = camera
    }
    addGroup(group:RenderShaderGroup){
        this.shadergroups.push(group) 
        return this
    }

    render(){
        const gl = this.gl

        for(const group of this.shadergroups){
            gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
            gl.clearColor(0.75, 0.75, 0.75, 1.0);  // light gray background
            gl.clear(gl.COLOR_BUFFER_BIT); 
            group.render()
        }
    }
}
