import StackTrace, { type StackFrame }  from "stacktrace-js"
// import StackFrame from "stackframe"
// import StackTraceGPS  from "stacktrace-gps"



export class ErrorAssert extends Error {
    location?: Promise<StackFrame>

    constructor(msg: string, stackline:number) {
        super(msg);
        this.name = "ErrorAssert";
        if (typeof window === 'undefined') {return}


        this.location = (async ()=>{
            const frames = await StackTrace.fromError(this)
            return frames[stackline]
        })()
        

    }

    static create(msg:string){
        return new ErrorAssert(msg, 1)
    }
}



export function assert(condition: boolean, errmsg: string) {
    if (!condition) throw new ErrorAssert(errmsg, 1);
}