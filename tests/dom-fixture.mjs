// Minimal DOM for exercising the actual React renderer without a browser.
const html='http://www.w3.org/1999/xhtml';
class Node {
  constructor(type,name,doc) {
    this.nodeType=type;this.nodeName=name;this.ownerDocument=doc;this.parentNode=null;this.childNodes=[];
  }
  get firstChild(){return this.childNodes[0]||null;}
  get nextSibling(){return this.parentNode?.childNodes[this.parentNode.childNodes.indexOf(this)+1]||null;}
  get textContent(){return this.nodeType===3?this.nodeValue:this.childNodes.map(n=>n.textContent).join('');}
  set textContent(v){this.childNodes=[];if(v!=null && String(v)!=='')this.appendChild(this.ownerDocument.createTextNode(String(v)));}
  appendChild(n){return this.insertBefore(n,null);}
  insertBefore(n,before){
    if(n.parentNode)n.parentNode.removeChild(n);
    const i=before?this.childNodes.indexOf(before):-1;
    this.childNodes.splice(i<0?this.childNodes.length:i,0,n);n.parentNode=this;return n;
  }
  removeChild(n){const i=this.childNodes.indexOf(n);if(i>=0)this.childNodes.splice(i,1);n.parentNode=null;return n;}
  getRootNode(){let n=this;while(n.parentNode)n=n.parentNode;return n;}
  addEventListener(){} removeEventListener(){}
}
class Element extends Node {
  constructor(name,doc,ns=html){
    super(1,name.toUpperCase(),doc);this.tagName=name.toUpperCase();this.localName=name;this.namespaceURI=ns;
    this.attributes=new Map();this.style={setProperty(){},removeProperty(){}};this.dataset={};
  }
  setAttribute(k,v){this.attributes.set(k,String(v));}
  setAttributeNS(ns,k,v){this.setAttribute(k,v);}
  removeAttribute(k){this.attributes.delete(k);}
  removeAttributeNS(ns,k){this.removeAttribute(k);}
  getAttribute(k){return this.attributes.get(k)??null;}
  hasAttribute(k){return this.attributes.has(k);}
  getElementsByTagName(){return [];}
  querySelectorAll(){return [];}
  focus(){}
}
class Input extends Element {
  get value(){return this._value||'';} set value(v){this._value=String(v);}
  get checked(){return !!this._checked;} set checked(v){this._checked=!!v;}
}
class TextArea extends Input {}
class Select extends Element {get options(){return this.childNodes.filter(n=>n.localName==='option');}}
class Text extends Node {
  constructor(value,doc){super(3,'#text',doc);this.nodeValue=value;}
}
export function installDOM(){
  const doc=new Node(9,'#document',null);doc.ownerDocument=doc;
  doc.createElement=name=>name==='input'?new Input(name,doc):name==='textarea'?new TextArea(name,doc):name==='select'?new Select(name,doc):new Element(name,doc);
  doc.createElementNS=(ns,name)=>new Element(name,doc,ns);
  doc.createTextNode=v=>new Text(String(v),doc);
  doc.documentElement=doc.createElement('html');doc.appendChild(doc.documentElement);
  doc.body=doc.createElement('body');doc.documentElement.appendChild(doc.body);
  doc.head=doc.createElement('head');doc.documentElement.appendChild(doc.head);doc.activeElement=doc.body;
  const root=doc.createElement('div');root.setAttribute('id','root');doc.body.appendChild(root);
  doc.getElementById=id=>id==='root'?root:null;doc.querySelectorAll=()=>[];doc.getElementsByTagName=()=>[];
  const win={document:doc,HTMLInputElement:Input,HTMLTextAreaElement:TextArea,HTMLSelectElement:Select,
    HTMLIFrameElement:class {},HTMLElement:Element,Element,Node,addEventListener(){},removeEventListener(){},
    location:{pathname:'/',search:'',hostname:'localhost'},navigator:{language:'en-GB',userAgent:''}};
  win.window=win;doc.defaultView=win;
  Object.assign(globalThis,{window:win,document:doc,location:win.location,
    localStorage:{getItem(){return null;},setItem(){},removeItem(){}}});
  Object.defineProperty(globalThis,'navigator',{value:win.navigator,configurable:true});
  return {doc,root,win};
}
