"""Bring the ARIA still to life without redrawing her: parallax, breathing, head sway, a blink, drifting Earth, lens blur, grain.
usage: aria_live.py <still> <matte> <outdir> <nframes> <blink_frame> [frame,frame..]"""
import sys,os,numpy as np,cv2
from concurrent.futures import ThreadPoolExecutor
im=cv2.imread(sys.argv[1]).astype(np.float32)/255;a=cv2.imread(sys.argv[2],0).astype(np.float32)/255;out=sys.argv[3];N=int(sys.argv[4]);BF=int(sys.argv[5])
os.makedirs(out,exist_ok=True);H,W=a.shape;Y,X=np.mgrid[0:H,0:W].astype(np.float32);cv2.setNumThreads(1)
lin=im**2.2
# clean plate behind her: normalised blurs, fine to coarse
w0=(cv2.dilate(a,np.ones((9,9)))<.02).astype(np.float32);bg=np.zeros_like(lin);done=np.zeros((H,W),np.float32)
for s in (3,6,12,25,50,110):
    w=cv2.GaussianBlur(w0,(0,0),s);c=cv2.GaussianBlur(lin*w0[...,None],(0,0),s)/np.maximum(w,1e-4)[...,None];k=np.clip(w*6,0,1)*(1-done);bg+=c*k[...,None];done+=k
bg/=np.maximum(done,1e-3)[...,None];bg=lin*w0[...,None]+bg*(1-w0[...,None])
def disc(img,r):
    k=np.zeros((2*r+1,2*r+1),np.float32);cv2.circle(k,(r,r),r,1,-1,cv2.LINE_AA);return cv2.filter2D(img,-1,k/k.sum())
bg=disc(bg+np.maximum(bg-.55,0)*1.6,5)                       # deeper, optical (not gaussian) defocus with highlight bloom
def soft(d,w):return 1/(1+np.exp(-d/w))
win=soft(X-770,14)*soft(1440-X,14)*soft(790-Y,14)+soft(X-1625,14)*soft(780-Y,14)   # Earth seen through the two windows
head=soft(1.25-np.hypot((X-970)/265,(Y-290)/330),.09);torso=soft(Y-600,45)
eyes=[(860,928,303,(892,289),(895,314)),(1008,1088,297,(1043,279),(1045,304))]
def lid(x,c,e):  # parabola through corners(x0,x1,yc) and an apex
    x0,x1,yc,*_=c;m=(x-x0)/(x1-x0);return yc+(e[1]-yc)*4*m*(1-m)
rng=np.random.default_rng(1);pore=cv2.GaussianBlur(rng.standard_normal((H,W)).astype(np.float32),(0,0),.8)-cv2.GaussianBlur(rng.standard_normal((H,W)).astype(np.float32),(0,0),2.2)*.8
hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV);skin=((hsv[...,0]<28)|(hsv[...,0]>345))&(hsv[...,1]>.18)&(hsv[...,1]<.75)&(hsv[...,2]>.3)
skin=cv2.GaussianBlur(skin.astype(np.float32),(0,0),4)*soft(1-np.hypot((X-970)/170,(Y-310)/250),.08)
fg=lin*(1+.055*pore*skin)[...,None]                             # pore-scale texture, locked to the skin
def rm(i,x,y):return cv2.remap(i,x.astype(np.float32),y.astype(np.float32),cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REFLECT)
def frame(n,plate=False):
    t=n/24;p=n/max(N-1,1);z=1+.030*p;hx=.9*np.sin(t*2.1)+.5*np.sin(t*5.3+1);hy=.7*np.sin(t*1.7+.6)+.35*np.sin(t*4.1)   # push-in + operator
    x=(X-960-hx)/z+960;y=(Y-430-hy)/z+430
    zb=1+.012*p;xb=(X-960-hx*.6)/zb+960+3.0*p;yb=(Y-430-hy*.6)/zb+430
    B=rm(bg,xb+win*(5-11*p),yb+win*(-2+3*p))
    ang=np.deg2rad(.45*np.sin(t*1.55-.5));dx=1.8*np.sin(t*1.3+.4);dy=1.3*np.sin(t*1.9)
    ex,ey=x-970,y-560;xx=x+head*(ey*ang-dx);yy=y+head*(-ex*ang-dy)
    br=np.sin(t*2*np.pi/3.4);yy=yy+torso*1.5*br;xx=xx-torso*(x-960)*.0018*br
    k=max(0,1-abs(n-BF)/2.4);k=k*k*(3-2*k)
    if k>0:
        for e in eyes:
            m=np.clip((xx-e[0])/(e[1]-e[0]),0,1);inx=(xx>e[0]-3)&(xx<e[1]+3)
            yu=lid(np.clip(xx,e[0],e[1]),e,e[3])-1;yl=lid(np.clip(xx,e[0],e[1]),e,e[4])+1;top=yu-15;yn=yu+k*(yl-yu)*.96
            r=inx&(yy>top)&(yy<yn);s=np.clip((yy-top)/np.maximum(yn-top,1),0,1);yy=np.where(r,top+s*(yu-top),yy)
    F=rm(fg,xx,yy);A=np.clip(rm(a,xx,yy),0,1);A=np.clip((A-.04)/.92,0,1)[...,None]
    if plate:A=A*0
    else:cv2.imwrite(f'{out}/a{n:04d}.png',(A[...,0]*255+.5).astype(np.uint8))   # matte, for seating her in the 3D cabin
    wrap=cv2.GaussianBlur(B,(0,0),16)*np.clip(1-cv2.GaussianBlur(A[...,0],(0,0),7),0,1)[...,None]
    c=(F+wrap*.16)*A+B*(1-A)
    c+=cv2.GaussianBlur(np.maximum(c-.6,0),(0,0),20)*.35
    l=c@np.array([.07,.72,.21],np.float32);c=l[...,None]+(c-l[...,None])*np.array([.93,.96,.97],np.float32)
    hi=np.clip(c-.62,0,None);c=np.minimum(c,.62)+.34*(1-np.exp(-hi/.34))
    c=np.clip(c,0,1)**(1/2.2)
    g=np.random.default_rng(100+n).standard_normal((H,W,1)).astype(np.float32);g=cv2.GaussianBlur(g,(0,0),.7)[...,None]*1.7;c+=g*.0105*(1.15-c.mean(2,keepdims=True))
    cv2.imwrite(f'{out}/bg.jpg' if plate else f'{out}/{n:04d}.jpg',(np.clip(c,0,1)*255+.5).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,97])
L=[int(v) for v in sys.argv[6].split(',')] if len(sys.argv)>6 else range(N)
frame(8,True)                                                  # the room without her
with ThreadPoolExecutor(3) as ex:list(ex.map(frame,L))
