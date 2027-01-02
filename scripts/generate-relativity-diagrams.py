from pathlib import Path
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np

OUT = Path("drafts/science-flagship/einstein-relativity-assets")
OUT.mkdir(parents=True, exist_ok=True)

def save(name, draw, title, xlabel="", ylabel=""):
    fig, ax = plt.subplots(figsize=(10, 6), dpi=180)
    draw(ax)
    ax.set_title(title, fontsize=16, pad=14)
    if xlabel: ax.set_xlabel(xlabel)
    if ylabel: ax.set_ylabel(ylabel)
    ax.grid(True, alpha=.22)
    fig.tight_layout()
    fig.savefig(OUT / name, format="png", dpi=180, bbox_inches="tight")
    plt.close(fig)

def lightcone(ax):
    t = np.linspace(-5, 5, 300)
    ax.plot(t, t, linewidth=2, label="Light rays (45° when axes share units)")
    ax.plot(t, -t, linewidth=2)
    ax.fill_between(t, -np.abs(t), np.abs(t), alpha=.10, label="Timelike region")
    ax.axhline(0, color="black", lw=.8); ax.axvline(0, color="black", lw=.8)
    ax.scatter([0], [0], s=55, zorder=4, label="Event O")
    ax.text(2.8, 4.3, "Future", fontsize=11); ax.text(-4.4, -4.5, "Past", fontsize=11)
    ax.set_xlim(-5,5); ax.set_ylim(-5,5); ax.set_aspect("equal"); ax.legend(loc="upper left", fontsize=8)
save("light-cone.png", lightcone, "Light cone and causal structure", "Position x (scaled)", "c × time")

def lightclock(ax):
    ax.plot([0,0],[0,4],lw=3,label="Clock at rest")
    ax.plot([0,2],[0,2],lw=2,label="Photon path seen by moving observer")
    ax.plot([2,2],[0,4],lw=3)
    ax.scatter([0,0,2,2],[0,4,0,4],s=35)
    ax.text(.12,2,"Rest-frame path",fontsize=9); ax.text(1.0,1.1,"Longer diagonal path",rotation=45,fontsize=9)
    ax.set_xlim(-.5,2.7);ax.set_ylim(-.4,4.5);ax.set_aspect("equal");ax.legend(fontsize=8)
save("light-clock.png", lightclock, "Light-clock thought experiment (schematic)", "Horizontal position", "Vertical position")

def gamma(ax):
    beta=np.linspace(0,.995,500); g=1/np.sqrt(1-beta**2)
    ax.plot(beta,g,lw=2.5); ax.set_ylim(0,12); ax.set_xlim(0,1)
    ax.axvline(.8,ls="--",alpha=.5);ax.text(.81,2,"Speed approaches c",fontsize=9)
save("lorentz-factor.png", gamma, "Lorentz factor rises rapidly near light speed", "Speed v / c", "Lorentz factor γ")

def simultaneity(ax):
    ax.plot([-4,4],[0,0],lw=1.4)
    ax.plot([-4,4],[-1.6,1.6],lw=2,label="Moving-frame simultaneity slice")
    ax.scatter([-3,3],[0,0],s=65,label="Two spatially separated events")
    ax.scatter([-3,3],[-1.2,1.2],s=50,label="Different coordinate times")
    ax.text(-3.5,.25,"A",fontsize=10);ax.text(3.1,.25,"B",fontsize=10)
    ax.legend(fontsize=8);ax.set_xlim(-4.5,4.5);ax.set_ylim(-2,2)
save("simultaneity.png", simultaneity, "Relativity of simultaneity (conceptual diagram)", "Position", "Time coordinate")

def worldlines(ax):
    ax.plot([0,0],[0,5],lw=2.5,label="Stay-at-home worldline")
    ax.plot([0,2.2,0],[0,2.5,5],lw=2.5,label="Travelling twin: outbound and return")
    ax.plot([-2,2],[0,4],ls=":",lw=1.4,label="Light signal")
    ax.set_xlim(-2.5,2.5);ax.set_ylim(0,5.3);ax.legend(fontsize=8)
save("spacetime-worldlines.png", worldlines, "Worldlines between departure and reunion", "Position", "Time")

def equivalence(ax):
    ax.add_patch(plt.Rectangle((-.6,-.6),1.2,2.8,fill=False,lw=2))
    ax.arrow(0,1.7,0,.55,head_width=.12,head_length=.15,length_includes_head=True)
    ax.text(.05,2.0,"Support force",fontsize=9)
    ax.text(-.48,.65,"A small laboratory",rotation=90,fontsize=9)
    ax.text(1.0,1.55,"Accelerating cabin",fontsize=10)
    ax.text(1.0,.85,"Locally resembles a uniform field",fontsize=9)
    ax.text(-.1,-1.15,"Tidal gradients reveal curvature across an extended region.",ha="center",fontsize=9)
    ax.set_xlim(-1.5,4.6);ax.set_ylim(-1.5,3);ax.set_aspect("equal")
save("equivalence-principle.png", equivalence, "Equivalence principle: local comparison", "Schematic", "")

def curved(ax):
    x=np.linspace(-4,4,300); y=np.linspace(-3,3,200); X,Y=np.meshgrid(x,y)
    Z=-1.3*np.exp(-(X**2+Y**2)/3)
    cs=ax.contour(X,Y,Z,levels=14,linewidths=.9)
    ax.clabel(cs,inline=True,fontsize=6,fmt="");ax.scatter([0],[0],s=80,label="Mass-energy source")
    ax.legend(fontsize=8);ax.set_aspect("equal")
save("curved-spacetime.png", curved, "Curved spatial slice around a mass (analogy only)", "Spatial coordinate", "Spatial coordinate")

def lens(ax):
    ax.scatter([0],[0],s=110,label="Foreground lens")
    ax.scatter([5],[0],s=70,label="Background source")
    for y in [-1.2,-.7,0,.7,1.2]:
        ax.plot([-4,0,5],[y, y*.18, -y*.75],lw=1.6,alpha=.85)
    ax.scatter([-4,-4],[1.0,-1.0],marker="*",s=90,label="Observer-side image directions")
    ax.set_xlim(-5,6);ax.set_ylim(-2,2);ax.legend(fontsize=8)
save("gravitational-lensing-rays.png", lens, "Gravitational lensing: light paths are deflected", "Path coordinate", "Transverse coordinate")

def chirp(ax):
    t=np.linspace(-1,0,3000); f=18+180*(t+1)**1.5
    phase=2*np.pi*np.cumsum(f)*(t[1]-t[0]); amp=.15+.8*(t+1)
    ax.plot(t,amp*np.sin(phase),lw=.8)
    ax.set_xlabel("Time approaching merger (arbitrary units)");ax.set_ylabel("Illustrative strain")
save("gravitational-wave-chirp.png", chirp, "Inspiral waveform: frequency and amplitude increase", "", "")

def gps(ax):
    names=["Motion (special relativity)","Higher orbit (general relativity)","Net rate difference"]
    vals=[-7.2,45.7,38.5]
    ax.barh(names,vals);ax.axvline(0,color="black",lw=.8)
    for y,v in enumerate(vals):ax.text(v+(1 if v>=0 else -1),y,f"{v:+.1f}",va="center",ha="left" if v>=0 else "right",fontsize=9)
    ax.set_xlim(-15,55);ax.set_xlabel("Approximate microseconds per day")
save("gps-relativity.png", gps, "GPS satellite clock-rate contributions (approximate)", "", "")

def mercury(ax):
    th=np.linspace(0,2*np.pi,600)
    for k,shift in enumerate([0,.035,.07,.105]):
        r=1.7/(1+.38*np.cos(th-shift))
        ax.plot(r*np.cos(th),r*np.sin(th),lw=1.3,label=f"Perihelion orientation {k+1}")
    ax.scatter([0],[0],s=120,marker="*",label="Sun")
    ax.set_aspect("equal");ax.legend(fontsize=7,loc="upper right")
save("mercury-precession.png", mercury, "Perihelion precession (exaggerated schematic)", "x", "y")

print(f"Generated {len(list(OUT.glob('*.png')))} original PNG diagrams in {OUT}")
