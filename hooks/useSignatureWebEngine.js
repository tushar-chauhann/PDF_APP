import { useMemo } from "react";

export default function useSignatureWebEngine(
  webviewRef,
  onSave,
  onClose,
  color,
  width,
  setProcessedImage,
  setIsProcessing
) {
  const webviewHtml = useMemo(
    () => `<!DOCTYPE html><html><head>
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<style>html,body{margin:0;padding:0;}</style>
</head><body><script>
  function drawTyped({text, color, fontFamily='serif', fontWeight='normal', width=1200, height=400}) {
    const c=document.createElement('canvas'); c.width=width; c.height=height;
    const ctx=c.getContext('2d'); ctx.clearRect(0,0,width,height);
    ctx.fillStyle=color; ctx.strokeStyle=color; let size=150;
    ctx.textAlign='center'; ctx.textBaseline='middle';
    while(true){ ctx.font = fontWeight + ' ' + size + 'px ' + fontFamily;
      const m = ctx.measureText(text||'');
      if(m.width < width*0.85 || size<=36) break; size -= 4;
    }
    ctx.font = fontWeight + ' ' + size + 'px ' + fontFamily;
    ctx.fillText(text||'', width/2, height/2);
    window.ReactNativeWebView.postMessage(JSON.stringify({ok:true,type:'type',data:c.toDataURL('image/png')}));
  }

  function perfectBackgroundRemoval({src}) {
    const img = new Image(); img.crossOrigin='anonymous';
    img.onload = () => {
      const c=document.createElement('canvas'); c.width=img.width;c.height=img.height;
      const ctx=c.getContext('2d'); ctx.drawImage(img,0,0);
      const imageData=ctx.getImageData(0,0,c.width,c.height);
      const data=imageData.data; const histogram=new Array(256).fill(0);
      for (let i=0;i<data.length;i+=4){
        const br=Math.round((data[i]+data[i+1]+data[i+2])/3);
        histogram[br]++; }
      let total=img.width*img.height, sum=0;
      for (let i=0;i<256;i++) sum+=i*histogram[i];
      let sumB=0,wB=0,wF=0,maxVar=0,thr=0;
      for (let i=0;i<256;i++){
        wB+=histogram[i]; if(wB===0) continue;
        wF=total-wB; if(wF===0) break;
        sumB+=i*histogram[i]; let mB=sumB/wB; let mF=(sum-sumB)/wF;
        let v=wB*wF*(mB-mF)*(mB-mF); if(v>maxVar){maxVar=v;thr=i;}
      }
      thr=Math.max(thr-20,50);
      for (let i=0;i<data.length;i+=4){
        const br=(data[i]+data[i+1]+data[i+2])/3;
        if(br>thr){data[i+3]=0;} else {
          data[i]=0; data[i+1]=0; data[i+2]=0; data[i+3]=255;
        }
      }
      const temp=new Uint8ClampedArray(data);
      for(let y=1;y<img.height-1;y++){
        for(let x=1;x<img.width-1;x++){
          const idx=(y*img.width+x)*4;
          if(temp[idx+3]>0){
            let count=0;
            for(let dy=-1;dy<=1;dy++){
              for(let dx=-1;dx<=1;dx++){
                if(dx===0&&dy===0) continue;
                const ni=((y+dy)*img.width+(x+dx))*4;
                if(temp[ni+3]>0) count++;
              }
            }
            if(count<2) data[idx+3]=0;
          }
        }
      }
      ctx.putImageData(imageData,0,0);
      window.ReactNativeWebView.postMessage(JSON.stringify({ok:true,type:'removeBg',data:c.toDataURL('image/png')}));
    };
    img.onerror=()=>window.ReactNativeWebView.postMessage(JSON.stringify({ok:false,type:'removeBg'}));
    img.src=src;
  }

  document.addEventListener('message', e=>{
    try{
      const msg=JSON.parse(e.data);
      if(msg.cmd==='type') drawTyped(msg.payload);
      if(msg.cmd==='removeBg') perfectBackgroundRemoval(msg.payload);
    }catch(_){}
  });
</script></body></html>`,
    []
  );

  const runWebTask = (cmd, payload) => {
    if (!webviewRef.current) return;
    webviewRef.current.postMessage(JSON.stringify({ cmd, payload }));
  };

  const onWebViewMessage = (e) => {
    try {
      const msg = JSON.parse(e.nativeEvent.data);
      if (!msg.ok) return;

      if (msg.type === "type") {
        onSave(msg.data, color, width, null);
        onClose();
      }

      if (msg.type === "removeBg") {
        setProcessedImage(msg.data);
        setIsProcessing(false);
      }
    } catch (_) {}
  };

  return {
    webviewHtml,
    runWebTask,
    onWebViewMessage,
  };
}
