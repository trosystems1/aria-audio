"""usage: matte.py <birefnet.onnx> <image> <out.png>"""
import sys,numpy as np,cv2,onnxruntime as ort
im=cv2.imread(sys.argv[2])[...,::-1];h,w=im.shape[:2]
x=(cv2.resize(im,(1024,1024),interpolation=cv2.INTER_AREA).astype(np.float32)/255-[.485,.456,.406])/[.229,.224,.225]
so=ort.SessionOptions();so.enable_mem_pattern=False;so.enable_cpu_mem_arena=False
s=ort.InferenceSession(sys.argv[1],so,providers=['CPUExecutionProvider']);y=s.run(None,{s.get_inputs()[0].name:x.transpose(2,0,1)[None].astype(np.float32)})[-1].squeeze()
if y.min()<0 or y.max()>1:y=1/(1+np.exp(-y))
a=cv2.resize(y.astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC).clip(0,1)
cv2.imwrite(sys.argv[3],(a*255).astype(np.uint8))
