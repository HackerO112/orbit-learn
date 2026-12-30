import {loadMicroPython} from './micropython.mjs'
let out='',error=''
const dec=new TextDecoder()
function collect(chars){if(out.length<12000)out+=dec.decode(chars,{stream:true})}
function py(x){
 if(Array.isArray(x))return '['+x.map(py).join(',')+']'
 if(x===true)return 'True'
 if(x===false)return 'False'
 if(x===null)return 'None'
 if(typeof x==='object')return '{'+Object.entries(x).map(([k,v])=>Number(k)+': '+py(v)).join(',')+'}'
 return JSON.stringify(x)
}
export async function evaluate({code,input,fn,tests}){
 out='';error=''
 const results=[]
 try{
   const mp=await loadMicroPython({stdout:collect,stderr:collect,linebuffer:false,heapsize:2097152})
   mp.globals.set('_orbit_in',input||'')
   mp.runPython(`_orbit_lines = iter(_orbit_in.split("\\n") if _orbit_in else [])
def input(prompt=""):
    if prompt:
        print(prompt, end="")
    try:
        return next(_orbit_lines)
    except StopIteration:
        raise EOFError("Add a line in Program input for each input() call.")
`)
   mp.runPython(code)
   if(tests)for(const [args,answer] of tests){
     const call=fn+'('+args.map(py).join(', ')+')'
     mp.runPython('_orbit_answer = '+call)
     mp.runPython('_orbit_repr = repr(_orbit_answer)')
     const actual=mp.globals.get('_orbit_repr')
     mp.runPython('_orbit_ok = _orbit_answer == '+py(answer)+' and (isinstance(_orbit_answer, bool) == isinstance('+py(answer)+', bool))')
     results.push({call,expected:py(answer),actual:String(actual).slice(0,500),ok:mp.globals.get('_orbit_ok')===true})
   }
 }catch(e){error=String(e.message||e).slice(-2000)}
 return {out:out.replace(/\r\n/g,'\n').replace(/\n$/,'')+(out.length>=12000?'\n[Output limited]':''),error,results}
}
if(typeof self!=='undefined')self.onmessage=async e=>self.postMessage(await evaluate(e.data))
