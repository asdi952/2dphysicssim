import { assert, ErrorAssert } from "./error"

export function UniqueId(){
    let id = 0

    function getUniqueId(){
        const nid = id
        id++
        return nid
    }
    return getUniqueId
}

const signalId_counter = UniqueId()

export class Signal{
    private id:number
    private activated:boolean = false
    private actions: (()=>void)[] = []
    private promise: Promise<void>
    private promiseresolve?: ()=>void

    constructor(){
        this.id = signalId_counter()
        this.promise = new Promise((resolve)=>{ this.promiseresolve = resolve})
    }

    activate(){
        if(this.activated == true){console.error("Signal already aactivated"); return}

        this.activated = true
        this.actions.forEach(action => action())

        if(this.promiseresolve == undefined){throw ErrorAssert.create("promise resolve not settup")}
        this.promiseresolve()
    }

    subscribe( action:()=>void): Promise<void>{
        this.actions.push(action)
        if(this.activated == true){
            action()
        }
        return this.promise
    }

    wait():Promise<void>{
        return this.promise
    }

}

export function delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
}

export class Vec2{
    x:number
    y:number
    constructor(x:number, y:number){ this.x = x; this.y = y;}
    static Defined(x:number, y:number){return new Vec2(x,y)}
    static Zero(){ return Vec2.Defined(0,0)}
    static One(){ return Vec2.Defined(1,1)}

    clone(){ return new Vec2(this.x, this.y)}

    divscalar_s(value:number){
        if(value == 0){console.error("Vec2 divided by zero"); return}
        this.x /= value
        this.y /= value
    }

    mulscalar(value: number): Vec2{
        const vec2 = this.clone()
        vec2.x *= value
        vec2.y *= value
        return vec2
    }
    mulscalar_s(value: number): Vec2{
        this.x *= value
        this.y *= value
        return this
    }

}
class FixedListNode<Type>{
    data:Type | null
    empty:boolean

    constructor(data:Type, empty:boolean){
        this.data = data
        this.empty = empty
    }
}

export class FixedList<Type>{
    arr:FixedListNode<Type>[] = []
    free:number[] = []

    add(value: Type){
        let findex = this.free.pop()
        if(findex != undefined ){
            this.arr[findex].data = value
            this.arr[findex].empty = false
        }else{
            findex = this.arr.length
            this.arr.push(new FixedListNode(value, false))
        }
        return findex
    }
    
    remove_index(index:number){
        assert(index < this.arr.length, "index higer than array")

        if(index == this.arr.length-1){
            this.arr.pop()
        }else{
            this.arr[index].data = null
            this.arr[index].empty = true
            this.free.push(index)
        }
    }

    get(index: number):Type{
        return this.arr[index].data as Type
    }

    *[Symbol.iterator](){
        for(const elm of this.arr){
            if(elm.empty == false){
                yield elm.data as Type
            }
        }
    }
}