import type { NumericRange } from "@sveltejs/kit"
import { assert, ErrorAssert } from "./error"
import { Color, createVertexColor, RenderElementV0, RenderEngine, RenderShaderGroup, ShaderV0 } from "./opengl"
import { Signal, Vec2 } from "./resource"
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
    
    const cart0mesh = new Float32Array([
        0,0, 
        -1,1,
        -0.5,2,
        3,1,
    ])
    
    const cart0 = new Rigidbody(Vec2.Zero(), 0, 1, cart0mesh)
    
    console.log(cart0.area, cart0.centermass, cart0.mass, cart0.rotmass)

    await s_canvasisloaded

    if(canvas.context == undefined){throw new ErrorAssert("")}
    const rengine = new RenderEngine(canvas.context)

    const shader0 = new ShaderV0(rengine.gl).build()
    const shadergroup0 = new RenderShaderGroup(rengine, shader0)

    const renderelm0 = new RenderElementV0(rengine.gl, cart0mesh, createVertexColor(cart0mesh.length/2, new Color(0,100,255))).build()
    shadergroup0.addelm(renderelm0)

    shadergroup0.render()
}

export async function main(){
    try{
        await app()
    }catch(error:any){
        switch(error.constructor){
            case ErrorAssert:
                console.error(`[ERROR]:${error.message}`)
                break;
        }
    }
}
main()