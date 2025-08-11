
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

    constructor(){
        this.id = signalId_counter()
    }

    activate(){
        if(this.activated == true){console.error("Signal already aactivated"); return}

        this.activated = true
        this.actions.forEach(action => action())
    }

    subscribe( action:()=>void){
        this.actions.push(action)
        if(this.activated == true){
            action()
        }
    }

}

