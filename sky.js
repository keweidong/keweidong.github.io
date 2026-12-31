// Draw the panorama once at a low resolution. Stars stay still when the window resizes.
(() => {
  const canvas = document.querySelector('canvas');
  const c = canvas.getContext('2d');
  if (!c) return;

  function sky() {
    const w = Math.round(canvas.clientWidth / (canvas.clientWidth < 600 ? 2 : 2.6));
    const h = Math.round(canvas.clientHeight / (canvas.clientWidth < 600 ? 2 : 2.6));
    if (w === canvas.width && h === canvas.height) return;
    canvas.width = w;
    canvas.height = h;
    let seed = 47;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    function block(color,x,y,width=1,height=1) {
      c.fillStyle=color;
      c.fillRect(Math.round(x),Math.round(y),width,height);
    }
    const dusk=c.createLinearGradient(0,0,0,h);
    ['#11122b','#1e1b48','#34286a','#67439b','#ff9288','#211839'].forEach((v,i)=>dusk.addColorStop(i/5,v));
    block(dusk,0,0,w,h);
    const px=Math.round(w*(w/h<3?.884:.79)),py=Math.round(h*.355);
    const radius=Math.round(Math.min(w*.057,h*.174));
    const halo=c.createRadialGradient(px,py,1,px,py,3.5*radius);
    halo.addColorStop(0,'#de82fd89');halo.addColorStop(1,'#9e46e000');
    block(halo,0,0,w,h);

    for(let i=0;i<w*.49;i++){
      const x=random()*w,y=random()*h*.7;
      const color=['#dcd5ff','#8075c6','#5950a1','#b5dfff','#9385ba'][i%5];
      block(color,x,y);
      if(i%14===4 && Math.abs(x-w*.5)>70){
        block(color,x-1,y,3,1);block(color,x,y-2,1,5);block('#fffde9',x,y);
      }
    }
    for(const [u,v,size] of [[.215,.17,.09],[.72,.095,.044],[.94,.36,.048],[.118,.41,.034]]){
      let len=Math.round(w*size);
      for(let i=0;i<len;i++)block(['#fff9fa','#ceb9ff','#9776eb','#594dae','#433484'][Math.floor(5*i/len)],w*u-i,h*v+i*.44);
      block('#ffedf9',u*w-len*.02,h*v,2,1);
    }
    // Ringed planet, drawn one horizontal scanline at a time.
    function ring(front) {
      for(let i=0;i<=480;i++){
        const angle=Math.PI*(i/480+(front?0:1));
        for(let d=0;d<3;d++){
          const x=(radius*1.65-d)*Math.cos(angle), y=radius*.32*Math.sin(angle);
          block(['#ffc0eb','#d691fb','#9b67df'][d],px+x*.937+y*.35,py-x*.35+y*.937);
        }
      }
    }
    ring(false);
    const colors=['#ffdbb6','#ffb69c','#fc8aaa','#e675b9','#bd5bcc','#884dc4','#603db2'];
    for(let y=-radius;y<=radius;y++){
      const dx=Math.floor(Math.sqrt(radius*radius-y*y));
      for(let x=-dx;x<=dx;x++){
        const k=(y+radius)/(2*radius+1);
        const shade=Math.min(6,Math.floor(k*6.8)+(x>radius*.55&&y>0?1:0));
        const cloud=Math.sin(.41*y)*3+Math.cos(.29*y)*6;
        block(colors[Math.max(0,shade-(x<cloud&&y%4===1?1:0))],px+x,py+y);
      }
    }
    ring(true);
    // Rose clouds break up the horizon behind the nearer ridges.
    for(let i=0;i<33;i++){
      const x=random()*w,y=(.5+.28*random())*h;
      const size=5+Math.floor(18*random());
      for(let j=0;j<4;j++)block(i%2?'#fb91ca36':'#9a76ff59',x-j*2+random()*9,y+j,size+j*4);
    }
    function ridge(y,amp,rough,k,color,lit){
      let drift=0,prev=0;
      for(let x=0;x<w;x++){
        drift=drift*.79+(random()-.5)*rough;
        const wave=Math.sin(x*.032+k)+.5*Math.sin(x*.108+k)+.28*Math.sin(x*.185);
        const valley=.09*Math.cos((x/w-.5)*Math.PI*2);
        const top=Math.round((y+valley+wave*amp)*h+drift);
        block(color,x,top,1,h);
        if(top<prev)block(lit,x,top,1,prev-top+1);
        prev=top;
      }
    }
    ridge(.711,.037,1.7,.5,'#69449c','#9b62b7');
    ridge(.782,.043,1.9,3.4,'#482f80','#6e45a3');
    ridge(.83,.046,1.4,2.1,'#2b215e','#433078');
    ridge(.898,.023,1.1,4.7,'#1d1841','#34235d');
    for(let i=0;i<w*.42;i++){
      const x=random()*w,side=Math.abs(2*x/w-1),y=h*(1.01-.173*side*side);
      const length=(.034+random()*.172)*h*side;
      for(let j=0;j<=length;j++){
        const dx=Math.floor(j*.19*(1+.35*Math.cos(j*1.56)));
        block('#14132e',x-dx,y-length+j,2*dx+1,1);
      }
      block('#14132e',x-2,y,5,h);
    }
    const fade=c.createLinearGradient(0,h*.74,0,h*.985);
    fade.addColorStop(0,'#0e0f1e00');fade.addColorStop(1,'#0e0f1e');
    block(fade,0,0,w,h);
  }
  sky();
  window.addEventListener('resize',sky);
})();
