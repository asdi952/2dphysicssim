import { assert, ErrorAssert } from "./error"
import { Vec2 } from "./resource"

export class RigidbodyCollisionMesh{
    mesh: Float32Array
    constructor(mesh: Float32Array){
        assert(mesh.length %2 == 0, "collison mesh has to have pair of 2 ")

        this.mesh = mesh
    }
    clone(){
        return new RigidbodyCollisionMesh(this.mesh.slice())
    }
    translatevec2(vec: Vec2){
        for(let i=0; i< this.mesh.length;i+=2){ 
            this.mesh[i] += vec.x
            this.mesh[i+1] += vec.y
        }
    }
}

export class Rigidbody{
   
  

    static get_area(colmesh: RigidbodyCollisionMesh):{area:number, tareas:number[]}{
        const tareas = new Array(colmesh.mesh.length/2)
        let area = 0
        
        let vertex = Vec2.Defined(colmesh.mesh[0], colmesh.mesh[1])
        let lvertex

        for(let i=2; i<colmesh.mesh.length; i+=2){
            lvertex = vertex;
            vertex = Vec2.Defined(colmesh.mesh[i], colmesh.mesh[i+1])

            const tarea = Math.abs(vertex.y*lvertex.x - vertex.x*lvertex.y)
            tareas[i/2] = tarea 
            area += tarea
        }
        return {area, tareas}
    }
    static get_centerofmass(colmesh: RigidbodyCollisionMesh, area:number, tareas:number[]): Vec2{
        let cmass = Vec2.Zero()

        let vertex = Vec2.Defined(colmesh.mesh[0], colmesh.mesh[1])
        let lvertex

        for(let i=2; i<colmesh.mesh.length; i+=2){
            lvertex = vertex;
            vertex = Vec2.Defined(colmesh.mesh[i], colmesh.mesh[i+1])

            cmass.x += tareas[i/2]*(vertex.x - lvertex.x)
            cmass.y += tareas[i/2]*(vertex.y - lvertex.y)
        }

        cmass.divscalar_s(6 * area)
        return cmass
    }

    static get_rotationalmass(colmesh: RigidbodyCollisionMesh, tareas:number[]):number{
        let vertex = Vec2.Defined(colmesh.mesh[0], colmesh.mesh[1])
        let lvertex

        let p2 = Vec2.Defined( Math.pow(vertex.x,2), Math.pow(vertex.y,2))
        let lp2:Vec2

        let rotmass = 0

        for(let i=2; i<colmesh.mesh.length; i+=2){
            lvertex = vertex;
            vertex = Vec2.Defined(colmesh.mesh[i], colmesh.mesh[i+1])

            lp2 = p2
            p2 = Vec2.Defined( Math.pow(vertex.x,2), Math.pow(vertex.y,2))

            rotmass += tareas[i/2]*(lp2.x + lp2.y + p2.x + p2.y + vertex.x*lvertex.x + vertex.y*lvertex.y)
        }
        rotmass /= 12

        return rotmass
    }
    //-----------------------------------------------------------------------------------------
    //-----------------------------------------------------------------------------------------
    //-----------------------------------------------------------------------------------------

    colmesh: RigidbodyCollisionMesh

    density:number

    area?:number
    mass?: number
    rotmass?: number
    centermass?: Vec2

    position: Vec2
    velocity: Vec2 = Vec2.Zero()
    acceleration: Vec2 = Vec2.Zero()

    rotposition: number
    rotvelocity: number = 0
    rotacceleration: number = 0

    //-----------------------------------------------------------------------------------------
    //-----------------------------------------------------------------------------------------
    //-----------------------------------------------------------------------------------------

      constructor(position: Vec2, rotposition: number, density:number, colmesh: Float32Array){
        this.position = position
        this.rotposition = rotposition
        this.density = density

        this.colmesh = new RigidbodyCollisionMesh(colmesh.slice())  // vertex cloned

        this.proc_colmesh()
        this.centrate_colmesh_cmass()
    }

    proc_colmesh(){
        const {area, tareas} = Rigidbody.get_area(this.colmesh)
        const cmass = Rigidbody.get_centerofmass(this.colmesh, area, tareas)
        const rotmass = Rigidbody.get_rotationalmass(this.colmesh, tareas)

        this.area = area
        this.centermass = cmass
        this.mass = area * this.density
        this.rotmass = rotmass * this.density
    }
    centrate_colmesh_cmass(){
        if(!this.centermass ){throw ErrorAssert.create("varialbes not defined")}
        
        this.colmesh.translatevec2(this.centermass?.mulscalar(-1))
    }

}
