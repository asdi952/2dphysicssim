import { load_opengl } from "./opengl"
import { Signal } from "./resource"



class Canvas{
    elm?:HTMLCanvasElement
    height:number
    width:number
    context?: WebGLRenderingContext

    constructor(height:number, width:number){
        this.width = width
        this.height = height
    }
    
}

export const canvas = new Canvas(800,900)
export const signal_canvasloaded = new Signal()



class Vec2{
    x:number
    y:number
    constructor(x:number, y:number){ this.x = x; this.y = y;}
    static Defined(x:number, y:number){return new Vec2(x,y)}
    static Zero(){ return Vec2.Defined(0,0)}
    static One(){ return Vec2.Defined(1,1)}
}





export async function main(){
    signal_canvasloaded.subscribe(()=>{ load_opengl()})
}
main()