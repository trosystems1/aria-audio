"""Finish the empty cabin behind ARIA (window frame, Earth, wall) so it holds up when the camera sees it from outside.
usage: room_plate.py <bg.jpg from aria_live.py> <matte.png> <out.jpg>"""
import sys,numpy as np,cv2
im=cv2.imread(sys.argv[1]).astype(np.float32);a=cv2.imread(sys.argv[2],0).astype(np.float32)/255;H,W=a.shape
Y,X=np.mgrid[0:H,0:W].astype(np.float32);rm=lambda x,y:cv2.remap(im,x.astype(np.float32),y.astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
tri=lambda v,p:p-np.abs(np.mod(v,2*p)-p)
limb=lambda x:222+np.where(x<1290,(x-1290)**2*68/550**2,(x-1290)**2*148/630**2)
s=lambda d,w:np.clip(d/w+.5,0,1)[...,None]
xs=1612+tri(X-740,300);ys=Y-limb(X)+limb(xs)
earth=rm(xs,np.minimum(ys,792-np.abs(ys-792)));sky=np.array([40,27,25],np.float32)*(1+.25*(1-Y/300))[...,None]
glass=earth*s(Y-limb(X)+34,30)+sky*(1-s(Y-limb(X)+34,30))
low=rm(1470+tri(X-1000,440),Y)                                          # wall under the windows
out=glass.copy()
yt=60-(X-830)*.098                                                    # top frame: carry on the visible left piece
top=rm(np.full_like(X,1120),np.clip(Y-yt+32,0,60));k=s(26-(Y-yt),6);out=out*(1-k)+top*k
yb=np.clip(Y,0,H-1);bot=rm(1700+tri(X-760,180),yb);k=s(Y-792,8);out=out*(1-k)+bot*k
k=s(Y-852,14);out=out*(1-k)+low*k
fr=np.where((Y<520)[...,None],rm(X,np.clip(Y,0,430)),rm(X+885,Y));k=s(772-X,10)*s(Y-120,30);out=out*(1-k)+fr*k   # left frame and its lower corner
wall=rm(np.full_like(X,612),np.full_like(Y,420));k=s(646-X,10);out=out*(1-k)+wall*k
m=cv2.dilate((a>.02).astype(np.float32),np.ones((31,31)));m=cv2.GaussianBlur(m,(0,0),9)[...,None]
out=cv2.GaussianBlur(out,(0,0),2.2);r=im*(1-m)+out*m
cv2.imwrite(sys.argv[3],np.clip(r,0,255).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,96])
