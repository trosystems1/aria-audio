"""BGM + synthesized sound design, 8s stereo. usage: audio.py <bgm.mp3> <out.wav>"""
import sys,subprocess,wave,numpy as np
SR=48000;N=8*SR;r=np.random.default_rng(3);t=np.arange(N)/SR
b=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-t','8','-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2)
m=np.zeros((N,2));m[:len(b)]=b[:N]*.95
def noise(lo,hi):
    F=np.fft.rfft(r.standard_normal((N,2)),axis=0);f=np.fft.rfftfreq(N,1/SR)[:,None];F*=1/(1+(lo/np.maximum(f,1))**4)/(1+(f/hi)**4);x=np.fft.irfft(F,N,axis=0);return x/np.abs(x).max()
def whoosh(at,up,dn,g):
    e=np.where(t<at,np.exp((t-at)/up*3.2),np.exp(-(t-at)/dn*3.2))[:,None];return g*(noise(180,1400)*e+noise(1500,8000)*e**2.2*.6)
def hit(at,g,f0=88,f1=34,d=.9):
    s=np.maximum(t-at,0);on=(t>=at);ph=2*np.pi*(f1*s+(f0-f1)*.07*(1-np.exp(-s/.07)));x=np.sin(ph)*np.exp(-s/d*2.6)*on*np.minimum(s/.003,1);return g*np.tanh(x*1.6)[:,None]+g*.35*noise(200,3500)*(np.exp(-s/.10)*on)[:,None]
def shimmer(at,g):
    x=np.zeros((N,2));s=np.maximum(t-at,0)
    for i,f in enumerate([1174.7,1760,2349.3,2637,3520,4698.6]):
        d=i*.045;e=np.exp(-np.maximum(s-d,0)/.8)*(s>d)*np.minimum(np.maximum(s-d,0)/.01,1);v=np.sin(2*np.pi*f*t+3*np.sin(2*np.pi*4*t)*.05)*e/(1+i*.35);p=.5+.4*np.sin(i*2.1);x+=np.stack([v*(1-p),v*p],1)
    return g*x
m+=noise(30,110)*.10*np.clip(1-(t-1.4)/.3,0,1)[:,None]            # deep-space rumble
m+=hit(.62,.22)+whoosh(1.62,.55,.45,.22)+hit(1.62,.34)            # sunrise / cut to the ship
m+=whoosh(3.32,1.0,.6,.22)                                        # through the window
m+=whoosh(5.62,.75,.6,.26)+hit(5.62,.42)+hit(6.62,.20)+shimmer(5.95,.05)
m*=np.minimum(t/.05,1)[:,None]*np.clip((8-t)/.35,0,1)[:,None]
m=np.tanh(m*1.05);m*=.89/np.abs(m).max()
w=wave.open(sys.argv[2],'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((m*32767).astype('<i2').tobytes())
