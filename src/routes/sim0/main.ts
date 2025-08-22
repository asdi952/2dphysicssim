import { assert, ErrorAssert } from "./error"
import { Canvas, Color, createElmIndex, createVertexColor, MeshV0, RenderElementV0, RenderEngine, RenderShaderGroup, ShaderV0 } from "./opengl"
import { delay, Signal, Vec2 } from "./resource"
import { Rigidbody } from "./rigidbody"




export const canvas = new Canvas(800,900)
export const signal_canvasloaded = new Signal()

async function app(){
    // const s_canvasisloaded = signal_canvasloaded.subscribe(()=>{ load_opengl()})
    const s_canvasisloaded = signal_canvasloaded.wait()
    
    const cart0vertex = new Float32Array([
        0,0, 
        -1,1,
        -0.5,2,
        3,1,
    ])
    
    const cart0rigi = new Rigidbody(Vec2.Zero(), 0, 1, cart0vertex)
    console.log(cart0rigi.colmesh.mesh)

    const  cart0mesh = new MeshV0(
        cart0rigi.colmesh.mesh, 
        createVertexColor(cart0vertex.length/2, new Color(0,100,255)), 
        createElmIndex(cart0vertex.length - 2)
    )

    const  square = new MeshV0(
        new Float32Array([-0.2,-0.2, 0.2,-0.2, 0.2,0.2, -0.2,0.2]), 
        createVertexColor(cart0vertex.length/2, new Color(0,150,0)), 
        createElmIndex(cart0vertex.length - 2)
    )
    
    

    await s_canvasisloaded
        
    if(!canvas.elm){throw ErrorAssert.create("canvas elem not created")}
    const context = canvas.elm.getContext("webgl2")
    if(!context){throw ErrorAssert.create(" cnavas context not able to be created")}
    canvas.context = context

    const rengine = new RenderEngine(canvas.context)

    const shadergroup0 = new RenderShaderGroup(rengine, new ShaderV0())
        .addelm(new RenderElementV0(cart0mesh))
        .addelm(new RenderElementV0(square))
    
    rengine.addGroup(shadergroup0)
    rengine.render()
}

export async function main(){
    try{
        // const a = await mapStack(new Error().stack)
        // console.log(parseStack(a ?? []))
        await app()

    }catch(error:any){

        switch(error.constructor){
            case ErrorAssert:
                const err = error as ErrorAssert
                const location = await err.location
                if(location == undefined)return
                
                console.error(`[ASSERT_ERROR -]: ${error.message??""}\n${location?.map(loc =>{
                    const url = new URL(loc.fileName ?? "")
                    const filename = url.pathname.startsWith('/') ? url.pathname.slice(1): url.pathname;
                    return `\t${loc.lineNumber} %c${loc.functionName}%c ${filename} `
                }).join("\n")}`,  ...location.flatMap(() => ['color:red;font-weight:bold', '']))
                break;
        }
    }
}
main()