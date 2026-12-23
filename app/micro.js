/* Hilo de sonido: pasa lo que oye el micrófono a 16 kHz y lo entrega en trozos de 20 ms. */
registerProcessor('micro',class extends AudioWorkletProcessor{
  constructor(){super();this.r=sampleRate/16000;this.b=new Float32Array(320);this.n=this.s=this.k=this.p=0;this.z=[0,0,0,0];
    // filtro para que los agudos que no caben en 16 kHz no se conviertan en ruido
    const w=2*Math.PI*Math.min(7000,sampleRate*.45)/sampleRate,a=Math.sin(w)/1.414,c=Math.cos(w),q=1+a;this.f=[(1-c)/2/q,(1-c)/q,-2*c/q,(1-a)/q]}
  process(E){const x=E[0][0];if(!x)return true;const [b0,b1,a1,a2]=this.f,z=this.z;
    for(const v of x){const y=b0*v+b1*z[0]+b0*z[1]-a1*z[2]-a2*z[3];z[1]=z[0];z[0]=v;z[3]=z[2];z[2]=y;this.s+=y;this.k++;
      if(++this.p>=this.r){this.p-=this.r;this.b[this.n++]=this.s/this.k;this.s=this.k=0;if(this.n===320){this.port.postMessage(this.b.slice());this.n=0}}}
    return true}
});
