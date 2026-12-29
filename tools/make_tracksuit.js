// Tracksuit mockup: hoodie front, its back tucked behind it, trousers below. Called by import_tracksuits.py.
// node make_tracksuit.js hoodie.png trousers.png out.png (3000 px mockups; needs ffmpeg)
const {execFileSync:x}=require('child_process');const [,,H,P,OUT,DX='135',DY='380']=process.argv;
const N=3000,W=3200,dx=+DX,dy=+DY,BG=220,opt={maxBuffer:1e9};
const load=f=>x('ffmpeg',['-v','error','-i',f,'-frames:v','1','-f','rawvideo','-pix_fmt','rgb24','-'],opt);
const h=load(H),m=load(require('path').join(__dirname,'../../Hoodie/1/1.png'));
// line between the front hoodie (below/left) and the back hoodie (above/right)
const L=[[0,1290],[700,1290],[1261,1300],[1266,1321],[1276,1347],[1297,1397],[1316,1434],[1308,1442],[1308,1454],[1330,1470],[1367,1493],[1409,1520],[1442,1549],[1480,1596],[1502,1627],[1555,1691],[1777,1803],[3000,1950]].map(([a,b],i)=>i>2&&i<13?[a-2,b+2]:[a,b]);   // 2 px inside the edge
const poly=[...L,[3000,3000],[0,3000]];
const inFront=new Uint8Array(N*N);
for(let y=0;y<N;y++){const xs=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length];if((a[1]<=y)!=(b[1]<=y))xs.push(a[0]+(y-a[1])*(b[0]-a[0])/(b[1]-a[1]));}
 xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2)for(let k=Math.max(0,Math.ceil(xs[i]));k<Math.min(N,xs[i+1]);k++)inFront[y*N+k]=1;}
// front garment = front area not reachable from the grey background (measured on the black template)
const out=new Uint8Array(N*N),st=[(N-1)*N];out[st[0]]=1;
while(st.length){const i=st.pop(),X=i%N;for(const j of [X?i-1:-1,X<N-1?i+1:-1,i-N,i+N]){if(j<0||j>=N*N||out[j]||!inFront[j])continue;if(Math.max(m[j*3],m[j*3+1],m[j*3+2])>48&&m[j*3+1]>40){out[j]=1;st.push(j);}}}
const near=j=>{for(let d=1;d<5;d++)if(!out[j-d]&&inFront[j-d])return 1;return 0;};
const lineY=X=>X<1555?1627+(X-1502)*64/53:X<1777?1691+(X-1555)*112/222:1803+(X-1777)*147/1223;
const c=Buffer.alloc(W*N*3,BG);
for(let y=0;y<N;y++)for(let X=0;X<W;X++){const o=(y*W+X)*3,bx=X-dx,by=y-dy;let b=-1,q=1;
 if(bx>=0&&bx<N&&by>=0&&!(bx<520&&by<420)){const j=by*N+bx;if(!inFront[j])b=j*3;else if(out[j]&&bx>1500&&!near(j)){const d=(by-lineY(bx))/90;if(d<1){b=j*3;q=1-Math.max(0,d);}}}
 const f=X<N&&inFront[y*N+X]?y*N+X:-1;
 const w=f>=0&&out[f]&&X>1400&&y<1950&&!near(f)?Math.max(0,Math.min(1,(y-1700)/250,(y-lineY(X)-60)/80)):1;
 for(let k=0;k<3;k++){const B=b<0?BG:BG+(h[b+k]-BG)*q;c[o+k]=f<0?B:out[f]?Math.min(255,B*(BG+(h[f*3+k]-BG)*w)/BG):h[f*3+k];}}
// white speck by the hood in the original photo
for(let y=1438;y<1458;y++)for(let X=1310;X>=1296;X--){const o=(y*W+X)*3;if(m[(y*N+X)*3]>45&&inFront[y*N+X])for(let k=0;k<3;k++)c[o+k]=c[o-36+k];}
const s=.672,t=.652,px=v=>Math.round(v);
const hx=px(630-61*s),hy=px(45-(332+dy)*s),cx=hx+1000*s,hem=hy+2682*s;
const g='color=0xDCDCDC:s=3000x3000,format=gbrp';
x('ffmpeg',['-v','error','-y','-f','lavfi','-i',g,'-f','lavfi','-i',g,'-f','rawvideo','-pix_fmt','rgb24','-s',W+'x'+N,'-i','-','-i',P,'-i',H,'-filter_complex',
`[2]format=gbrp,scale=iw*${s}:-1:flags=lanczos[h];[3]format=gbrp,crop=1360:2540:870:290,scale=iw*${t}:-1:flags=lanczos[p];[4]format=gbrp,crop=500:400:0:0[l];[0][h]overlay=${hx}:${hy}:format=gbrp[a];[1][p]overlay=${px(cx-626*t)}:${px(hem+22-54*t)}:format=gbrp[b];[a][b]blend=all_expr='min(255,A*B/220)',format=gbrp[z];[z][l]overlay=0:0:format=gbrp,format=rgb24`,'-frames:v','1',OUT],{...opt,input:c});
