# Original soundtrack for the homage, generated in code. No sampled or quoted music.
import numpy as np, wave, sys
from scipy.signal import butter, sosfilt, fftconvolve
SR=48000; N=SR*42; t=np.arange(N)/SR; R=np.random.default_rng(7)
mix=np.zeros((2,N)); wet=np.zeros((2,N))
def filt(x,f,kind='low',o=2): return sosfilt(butter(o,f,kind,fs=SR,output='sos'),x)
def env(a,b,fi,fo):
    return np.clip((t-a)/fi,0,1)**1.5*np.clip((b-t)/fo,0,1)**1.5
def pan(x,p):
    a=(np.asarray(p)+1)*np.pi/4; return np.stack([x*np.cos(a),x*np.sin(a)])
def put(x,at,g=1,p=0,w=0.3):
    i=int(at*SR); n=min(len(x),N-i); y=pan(x[:n]*g, p[:n] if np.ndim(p) else p); mix[:,i:i+n]+=y; wet[:,i:i+n]+=y*w
noise=lambda n: R.standard_normal(n)
m=lambda n: 440*2**((n-69)/12)
def voice(f,a,b,fi,fo,cut,g,p):
    i,j=int(a*SR),int(min(b,42)*SR); tt=t[i:j]-a; x=np.zeros(j-i)
    for d in (-.0035,.0012,.004):
        ph=f*(1+d)*tt+.002*np.sin(2*np.pi*(4.6+d*90)*tt)+R.random()
        for h in range(1,9): x+=np.sin(2*np.pi*h*ph)/h**1.5
    e=np.clip(tt/fi,0,1)**1.3*np.clip((b-a-tt)/fo,0,1)**1.3
    x=filt(x*e,cut); y=pan(x*g,p); mix[:,i:j]+=y*.55; wet[:,i:j]+=y*.9
def chord(ns,a,b,fi=1.6,fo=2,cut=1100,g=.03):
    for k,n in enumerate(ns): voice(m(n),a,b,fi,fo,cut,g*(1.5 if n<48 else 1),(-.6,.5,-.25,.7,0,.3)[k%6])
# pad: slow, no melody
chord([33,45,52,59,64],0,7.6,3,2.4,900); chord([29,41,53,57,64],6,14.2,2,1.6,1200)
chord([38,50,57,64,66,69],13.8,18.6,1.6,2,1500,.032); chord([35,47,54,62,66,73],17.2,22.1,1.8,1.2,1700,.032)
chord([33,45,52,57],22,28,.8,1,900,.026)
chord([28,40,47,48],28,34.4,1.5,1.5,700,.03); chord([29,41,48,49],33.4,38.9,1.5,.12,1000,.036)
chord([33,45,52,61,64,69,76],39.75,42,.35,.95,3200,.036)
# space air
for c,p in((0,-.7),(1,.7)):
    w=filt(filt(noise(N),500),90,'high'); mix[c]+=w*.05*(env(0,14.2,3,1)*.6+env(22,28.2,.6,.5)*.5)
# sunset wind: two slow moving bands
def wind(f0,f1,rate,ph):
    n=noise(N); lo=filt(n,[f0*.7,f0*1.3],'band'); hi=filt(n,[f1*.8,f1*1.25],'band'); k=.5+.5*np.sin(2*np.pi*rate*t+ph); return lo*(1-k)+hi*k*.8
e=env(13.7,22.2,1.4,.8); mix[0]+=wind(260,620,.17,0)*e*.17; mix[1]+=wind(300,700,.14,1.7)*e*.17
# launch: ships pass left to right, with a falling pitch
def flyby(at,d,c,g,f):
    n=int(d*SR); x=np.linspace(0,d,n); k=(x-c)*2.2; amp=1/(1+k*k)*np.clip(x/.4,0,1)*np.clip((d-x)/.5,0,1)
    fr=f*(1-.28*np.tanh(k)); ph=2*np.pi*np.cumsum(fr)/SR
    y=sum(np.sin(h*ph+h)/h for h in range(1,8))*.35+filt(noise(n),1600)*1.1+filt(noise(n),160)*2.2
    put(y*amp,at,g,np.tanh((x-c)*1.1)*.9,.35)
flyby(22.5,5.2,2.6,.17,92); flyby(22.8,5,3.0,.10,118)
# trench: engine bed, rising
n0=filt(noise(N),150,o=3)*3; rise=np.clip((t-28)/10.8,0,1)
ph=2*np.pi*np.cumsum(54+14*rise)/SR
bed=(n0*.5+np.sin(ph)*.5+np.sin(2*ph+.4)*.25+np.sin(3.01*ph)*.12)*(1+.25*np.sin(2*np.pi*11*t))
bed*=env(28,38.95,.8,.12)*(.5+.5*rise); mix+=pan(bed*.15,0)
air=filt(noise(N),[500,2600],'band')*env(28,38.95,.8,.12)*(.3+.7*rise**2); mix+=pan(air*.045,.5*np.sin(2*np.pi*.7*t))
# panels rushing past
for i in range(30):
    at=28.5+i*.345; n=int(.3*SR); x=np.arange(n)/SR; put(filt(noise(n),900)*np.exp(-((x-.12)/.05)**2),at,.07,.8*(-1)**i,.1)
# two bolts: a plain falling sweep with a click
def zap(at,p,f):
    n=int(.42*SR); x=np.arange(n)/SR; fr=f*np.exp(-x*9)+170; y=np.sin(2*np.pi*np.cumsum(fr)/SR+1.6*np.sin(2*np.pi*np.cumsum(fr*.51)/SR))*np.exp(-x*9)+filt(noise(n),3000,'high')*np.exp(-x*70)*.5; put(y,at,.2,p,.6)
zap(32.40,-.45,2300); zap(32.48,.45,2050)
def boom(at,g,d,low=48):
    n=int(min(d,42-at)*SR); x=np.arange(n)/SR
    y=np.sin(2*np.pi*(low*x+16*(1-np.exp(-x*9))/9*3))*np.exp(-x*2.6/d*2)*1.3+filt(noise(n),900)*np.exp(-x*7/d)*1.5+filt(noise(n),200)*np.exp(-x*3.4/d)*3+filt(noise(n),2500,'high')*np.exp(-x*22)*.35
    put(y*np.clip(x/.004,0,1)*np.clip((x[-1]-x)/.3,0,1),at,g,0,.5)
boom(32.66,.10,.9,70)
# instruments
def beep(at,f,d,g,p=0):
    n=int(d*SR); x=np.arange(n)/SR; put(np.sin(2*np.pi*f*x)*np.clip(x/.004,0,1)*np.clip((d-x)/.012,0,1),at,g,p,.4)
for k in range(5): beep(22.9+k*.95,1180,.05,.018,.7)
for k,a in enumerate(np.cumsum([0,.9,.85,.8,.75,.7,.65,.6,.55,.5,.45,.4])): beep(29.3+a,760,.06,.022,.2)
for k in range(9): beep(37+k*.18,1240,.07,.035,0)
# torpedoes leave, then the port goes up
for at,p in((37.5,-.3),(37.56,.3)):
    n=int(1.1*SR); x=np.arange(n)/SR; put((filt(noise(n),[300,1500],'band')*1.5+np.sin(2*np.pi*(260*x-70*x*x)))*np.exp(-x*3.2)*np.clip(x/.01,0,1),at,.16,p,.5)
n=int(.55*SR); x=np.arange(n)/SR; put(filt(noise(n),[700,4000],'band')*(x/.55)**3,38.25,.16,0,.3)
boom(38.82,.34,3.2,40)
n=int(1.2*SR); x=np.arange(n)/SR
for f,g in((1760,.012),(2637,.008),(3520,.005)): put(np.sin(2*np.pi*f*x)*np.exp(-x*3.5)*np.clip(x/.01,0,1),40.15,g,(f%7-3)/5,1)
# reverb
n=int(2.6*SR); x=np.arange(n)/SR
for c in(0,1):
    ir=filt(noise(n),5200)*np.exp(-x*2.7)*np.clip(x/.015,0,1); ir/=np.sqrt((ir**2).sum()); mix[c]+=fftconvolve(wet[c],ir)[:N]*.5
mix=np.stack([filt(c,26,'high') for c in mix])
mix*=env(-1,42,.5,.35)**.7
mix/=np.percentile(abs(mix),99.9); mix=np.tanh(mix*.85)*.86
w=wave.open(sys.argv[1] if len(sys.argv)>1 else 'score.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((mix.T*32767).astype('<i2').tobytes());w.close()
for a,b in((0,14),(14,22),(22,28),(28,32.3),(32.3,33),(33,38.8),(38.8,40),(40,42)):
    s=mix[:,int(a*SR):int(b*SR)]; print(a,b,'rms %.1f peak %.2f'%(20*np.log10(np.sqrt((s**2).mean())),abs(s).max()))
