import type { NumericRange } from "@sveltejs/kit";
import { assert, ErrorAssert } from "./error";
import { FixedList, Vec2 } from "./resource";
import { render } from "svelte/server";
import { canvas } from "./main";
import { getviewmat, Matrix3x3, Matrix4x4, orthographic, Transform2D } from "./primitives";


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
    uniformloc:Map<string, WebGLUniformLocation>

    program: WebGLProgram
    constructor(gl: WebGL2RenderingContext,vertattrloc:Map<string, number>, uniform_names:Set<string>, program: WebGLProgram){
        this.program = program
        this.vertattrloc = vertattrloc
        this.uniformloc = new Map()

        gl.useProgram(program)
        for(const uname of uniform_names){
            const loc = gl.getUniformLocation(program, uname)
            if(loc == null){throw ErrorAssert.create(`a uniform shader "${uname}" doesnt exist in shader program`)}

            this.uniformloc.set(uname, loc)
        }
        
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

        uniform mat4 mvpmat;

        void main() {
            gl_Position = mvpmat * vec4(v_position, 0.0, 1.0);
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
        
        const uniform_names = new Set<string>
        uniform_names.add("mvpmat" )

        return new Shader(gl, vertattrloc, uniform_names, program)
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

export class RenderElementUser{
    propmat: Matrix4x4 
    constructor(propmat: Matrix4x4 ){
        this.propmat = propmat
    }
}

export class RenderElement{
    vbo_position:WebGLBuffer
    vbo_color:WebGLBuffer
    vbo_elm:WebGLBuffer
    vao: WebGLVertexArrayObject
    elemlength:number

    user: RenderElementUser

    constructor( vbo_position:WebGLBuffer, vbo_color:WebGLBuffer ,vbo_elm:WebGLBuffer, vao: WebGLVertexArrayObject, elemlength:number, user: RenderElementUser){
        this.vbo_position = vbo_position;
        this.vbo_color = vbo_color;
        this.vbo_elm = vbo_elm;
        this.vao = vao;
        this.elemlength = elemlength;
        this.user = user
    }
}

interface IRenderElementInit{
    init:(gl: WebGL2RenderingContext, shader: Shader)=>RenderElement
}
export class RenderElementV0 implements IRenderElementInit{
    mesh:MeshV0
    user: RenderElementUser
    constructor( mesh:MeshV0, user: RenderElementUser){
        this.mesh = mesh
        this.user = user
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
            elemlength,
            this.user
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

        const mvpmatloc = this.shader.uniformloc.get("mvpmat")
        if(mvpmatloc == undefined){throw ErrorAssert.create("mvpmat does exist in shader uniform")}
        
        for(const elm of this.renderElms){
            // const mpv = this.pengine.camera.viewmat.multiply(elm.user.propmat)
            // const mpv = elm.user.propmat
            const mpv = this.pengine.projmat.multiply(elm.user.propmat)

            gl.uniformMatrix4fv(mvpmatloc,false, mpv.mat)

            gl.bindVertexArray(elm.vao)
            gl.drawElements(gl.TRIANGLES,elm.elemlength, gl.UNSIGNED_SHORT,0)
        }
    }
}










export class Camera{
    transform: Transform2D
    viewmat:Matrix4x4 = Matrix4x4.Identity()

    constructor(transform: Transform2D){
        this.transform = transform
    }

    calc_viewmatrix(){
        this.viewmat = Matrix4x4.FromMatrix3x3(new Matrix3x3(getviewmat(this.transform))) 
    }


}

export class RenderEngine{
    gl: WebGL2RenderingContext

    shadergroups: RenderShaderGroup[] = []

    camera: Camera
    projmat: Matrix4x4

    constructor(gl: WebGL2RenderingContext, camera: Camera){
        this.gl = gl
        this.camera = camera
        // this.projmat = orthographic(0,1000,0,1000,1,100)
        this.projmat = orthographic(0, 100, 0, 100, -1, 1)
    }
    addGroup(group:RenderShaderGroup){
        this.shadergroups.push(group) 
        return this
    }

    render(){
        const gl = this.gl

        this.camera.calc_viewmatrix()

        for(const group of this.shadergroups){
            gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
            gl.clearColor(0.75, 0.75, 0.75, 1.0);  // light gray background
            gl.clear(gl.COLOR_BUFFER_BIT); 
            group.render()
        }
    }
}
