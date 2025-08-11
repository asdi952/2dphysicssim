import { canvas } from "./main";


export async function load_opengl(){ 
    const gl = canvas.elm?.getContext("webgl2")
    if(!gl){console.error("Fail to create context");return}

    const vertexShaderSource = `#version 300 es
        in vec2 a_position;
        void main() {
            gl_Position = vec4(a_position, 0.0, 1.0);
        }
    `

    // Fragment shader source
    const fragmentShaderSource = `#version 300 es
        precision mediump float;
        out vec4 outColor;
        void main() {
            outColor = vec4(1.0, 0, 0, 1.0); // Blue color
        }
    `

    function createShader(type:GLenum, source:string) {
        if(!gl)return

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

    function createProgram(vertexShader:WebGLShader, fragmentShader:WebGLShader) {
        if(!gl) return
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

    // Create shaders and program
    const vertexShader = createShader(gl.VERTEX_SHADER, vertexShaderSource);
    const fragmentShader = createShader( gl.FRAGMENT_SHADER, fragmentShaderSource);
    if(!(fragmentShader && vertexShader)) return

    const program = createProgram(vertexShader, fragmentShader);
    if(!program)return

    // Look up the location of the attribute
    
    //--------------------------------------------------------------------------------

    const vao = gl.createVertexArray()
    gl.bindVertexArray(vao)

    const positions = new Float32Array([
    -0.5, -0.5,  
    0.5, -0.5,  
    0.5,  0.5,
    -0.5,  0.5,  
    ]);

    const positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);

    const positionAttributeLocation = gl.getAttribLocation(program, "a_position");
    gl.vertexAttribPointer(
        positionAttributeLocation,
        2,          // size (2 components per iteration)
        gl.FLOAT,   // type
        false,      // normalize
        0,          // stride (0 = move forward size * sizeof(type) each iteration)
        0           // offset
    );
    gl.enableVertexAttribArray(positionAttributeLocation);

    const elemindex = new Uint16Array([
        0,1,2,
        0,2,3,
    ])

    const elementBuffer = gl.createBuffer()
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, elementBuffer)
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, elemindex, gl.STATIC_DRAW)


    gl.bindVertexArray(null)

    //--------------------------------------------------------------------------------

    function draw(program:WebGLProgram){
        if(!gl)return

        gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
        gl.clearColor(0.75, 0.75, 0.75, 1.0);  // light gray background
        gl.clear(gl.COLOR_BUFFER_BIT);        

        gl.bindBuffer(gl.ARRAY_BUFFER, null)
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, null)

        gl.useProgram(program);
        gl.bindVertexArray(vao)

        gl.drawElements(gl.TRIANGLES,6, gl.UNSIGNED_SHORT,0);
    }
    draw(program)

}