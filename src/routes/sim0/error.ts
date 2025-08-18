export class ErrorAssert extends Error{
    constructor(msg:any){
        super(msg)
    }
}

export function assert(condition: boolean, errmsg:string){
    if(!condition) throw new ErrorAssert(errmsg)
}