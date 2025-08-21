import { assert, ErrorAssert } from "./error"
import { Color, createElmIndex, createVertexColor, getShareRenderElement, MeshV0, RenderElementV0, RenderEngine, RenderShaderGroup, ShaderV0 } from "./opengl"
import { delay, Signal, Vec2 } from "./resource"
import { Rigidbody } from "./rigidbody"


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

    const  cart0mesh = new MeshV0(
        cart0vertex, 
        createVertexColor(cart0vertex.length/2, new Color(0,100,255)), 
        createElmIndex(cart0vertex.length - 2)
    )
    
    const cart0 = new Rigidbody(Vec2.Zero(), 0, 1, cart0vertex)
    
    console.log(cart0.area, cart0.centermass, cart0.mass, cart0.rotmass)

    await s_canvasisloaded
        
    if(!canvas.elm){throw ErrorAssert.create("canvas elem not created")}
    const context = canvas.elm.getContext("webgl2")
    if(!context){throw ErrorAssert.create(" cnavas context not able to be created")}
    canvas.context = context

    const rengine = new RenderEngine(canvas.context)

    const shader0 = new ShaderV0(rengine.gl)
    const shadergroup0 = new RenderShaderGroup(rengine, shader0.share)

    const renderelm0 = new RenderElementV0(cart0mesh)
    // renderelm0.init()
    console.log("renderelm0.share", renderelm0.share)
    shadergroup0.addelm(getShareRenderElement(renderelm0))

    shadergroup0.render()
}

export async function main(){
    try{
        // const a = await mapStack(new Error().stack)
        // console.log(parseStack(a ?? []))
        // throw ErrorAssert.create("asd")
        await app()
    }catch(error:any){
        console.log("error.constructor",error.constructor)
        switch(error.constructor){
            case ErrorAssert:
                const location = await error.location
                const url = new URL(location.fileName)
                const filename = url.pathname.startsWith('/') ? url.pathname.slice(1): url.pathname;

                console.error(`[ASSERT_ERROR - ${location?.lineNumber} ${filename}]:\n${error.message??""}`)
                break;
        }
    }
}
main()