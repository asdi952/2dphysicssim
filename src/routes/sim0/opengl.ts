import { buildErrorMessage } from "vite";
import { assert, ErrorAssert } from "./error";
import { Canvas, canvas } from "./main";
import { FixedList } from "./resource";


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
    if(!canvas.context){throw new ErrorAssert("Canvas webgl2 context is undefined")}
    return canvas.context
}


class ShaderBuilder{
    program?:WebGLProgram

    build():Shader{
        if(this.program == undefined){throw new ErrorAssert("")}

        const shader = new Shader(this.program)
        return shader
    }
}

class Shader{
    program:WebGLProgram
    
    constructor(program:WebGLProgram){ this.program = program}
}


export class ShaderV0 extends ShaderBuilder{
    vertshadersource = `
        #version 300 es
        in vec2 v_position;
        in vec3 v_color;
        out vec3 f_color;

        void main() {
            gl_Position = vec4(v_position, 0.0, 1.0);
            f_color = v_color
        }
    `
    fragshadersource = `
        #version 300 es
        precision mediump float;

        in vec3 f_color;
        out vec4 outColor;

        void main() {
            outColor = vec4(1.0, 0, 0, 1.0); // Blue color
        }
    `

    constructor(gl: WebGL2RenderingContext){
        super()
        
        const vertshader = createShader(gl, gl.VERTEX_SHADER, this.vertshadersource)
        if( vertshader == null){throw new ErrorAssert("vertshader is null")}

        const fragshader = createShader(gl, gl.FRAGMENT_SHADER, this.fragshadersource)
        if( fragshader == null){throw new ErrorAssert("fragshader is null")}
        
        const program = createProgram(gl, vertshader, fragshader)
        if(program == null){throw new ErrorAssert("vertshader is null")}

        gl.deleteShader(vertshader)
        gl.deleteShader(fragshader)
        
        this.program = program
    }
}



class Viewport{
    // canvas: Canvas


}


export interface Mesh{
    getvertpos():Float32Array
    getvertcolor():Float32Array
}




export class RenderElementBuilder{
    vao?: WebGLVertexArrayObject

    build():RenderElement{
        if(this.vao == undefined){throw new ErrorAssert("")}
        const relm = new RenderElement(this.vao)
        relm.draw = this.draw.bind(relm)
        return relm
    }
    draw(gl:WebGL2RenderingContext){
        throw new ErrorAssert("Fail to implement draw()")
    }
}

export class RenderElement{
    vao: WebGLVertexArrayObject

    constructor(vao: WebGLVertexArrayObject){
        this.vao = vao
    }
    draw(gl:WebGL2RenderingContext){
        throw new ErrorAssert("Fail to implement draw()")
    }

}

export class RenderElementV0 extends RenderElementBuilder{

    vbo_position:WebGLBuffer
    vbo_color:WebGLBuffer

    vbo_elm:WebGLBuffer

    constructor(gl: WebGL2RenderingContext, vertpos:Float32Array, vertcolor:Float32Array){
        super()

        this.vao = gl.createVertexArray()
        gl.bindVertexArray(this.vao)

        this.vbo_position = gl.createBuffer()
        gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo_position)
        gl.bufferData(gl.ARRAY_BUFFER, vertpos, gl.STATIC_DRAW)

        // gl.vertexAttribPointer( shaderV0.location.vertposition,2, gl.FLOAT, false, 0, 0);
        // gl.enableVertexAttribArray(positionAttributeLocation);

        this.vbo_color = gl.createBuffer()
        gl.bindBuffer(gl.ARRAY_BUFFER,this.vbo_color)
        gl.bufferData(gl.ARRAY_BUFFER, vertcolor, gl.STATIC_DRAW)

        this.vbo_elm = gl.createBuffer()
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.vbo_elm)
        // gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ,gl.STATIC_DRAW)

        gl.bindVertexArray(null)

    }

    draw(gl:WebGL2RenderingContext){

        gl.bindVertexArray(this.vao)
        gl.drawElements(gl.TRIANGLES,6, gl.UNSIGNED_SHORT,0)
    }
}

enum ShaderObjectVertexAttribute{
    position, color
}

export class RenderShaderGroup{
    pengine: RenderEngine
    renderElms:FixedList<RenderElement> = new FixedList()
    shader: Shader
    
    constructor(pengine: RenderEngine, shader:Shader){
        this.shader = shader
        this.pengine = pengine
    }

    addelm(elm: RenderElement){
        this.renderElms.add(elm)
    }
    
    render(){
        const gl = this.pengine.gl

        gl.useProgram(this.shader.program)

        for(const elm of this.renderElms){
            

            gl.drawElements(gl.TRIANGLES,6, gl.UNSIGNED_SHORT,0)
            
        }
    }
}

export class RenderEngine{
    gl: WebGL2RenderingContext

    shadergroups: RenderShaderGroup[] = []

    constructor(gl: WebGL2RenderingContext){
        this.gl = gl
    }
}
