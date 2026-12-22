import json,sys,random
from PIL import Image,ImageDraw,ImageFont
S,P=sys.argv[1:3];random.seed(3);F=lambda s:ImageFont.truetype(S+'/3d/mona.ttf',s)
col={'K':'#C8261D','S':'#17181C','M':'#1C4FC0','R':'#D99A00'}
names=['M4','M5','M7','M8','M9','K3','K4','S1','S2','S3','K12','R5','M1','R1']
W,H=210,320;at=Image.new('RGB',(W*7,H*2),'#F6EFDC');d=ImageDraw.Draw(at)
for i,n in enumerate(names):
    x,y=i%7*W,i//7*H;c=col[n[0]];t=n[1:];d.text((x+W/2,y+118),t,font=F(170 if len(t)<2 else 140),fill=c,anchor='mm');r=30;d.ellipse((x+W/2-r,y+252-r,x+W/2+r,y+252+r),outline=c,width=12)
at.save(S+'/3d/tex/tiles.png');json.dump(names,open(S+'/3d/tex/tiles.json','w'))
# newspaper
n=Image.new('RGB',(1024,680),'#DDD9CF');d=ImageDraw.Draw(n);d.text((512,70),'GÜNDEM',font=F(104),fill='#2B2A28',anchor='mm');d.rectangle((40,132,984,137),fill='#2B2A28');d.rectangle((40,160,520,400),fill='#8E8A82');d.polygon([(40,400),(190,250),(300,340),(400,230),(520,400)],fill='#5F5C56')
def lines(x0,x1,y0,y1,h=7,g=15):
    y=y0
    while y<y1:d.rectangle((x0,y,x1-random.choice([0,0,0,20,60]),y+h),fill='#8B877F');y+=g
for y in(164,206):d.rectangle((548,y,984-(y>170)*110,y+26),fill='#3A3835')
lines(548,755,256,650);lines(777,984,256,650);lines(40,270,424,650);lines(290,520,424,650);n.save(S+'/3d/tex/news.png')
# helicorder sheet, one turn = 60 s, axis = image x, time = image y (down)
z=json.load(open(S+'/anto.json'));v=z['v'];hz=z['hz'];TW,TH=2048,2048;im=Image.new('RGB',(TW,TH),'#FBFAF4');d=ImageDraw.Draw(im)
for k in range(1,60):
    y=k*TH/60;d.line((0,y,TW,y),fill='#E4E1D6' if k%10 else '#CBC6B6',width=2)
turns=15;per=int(60*hz)
for t in range(turns):
    x0=TW*(.06+.88*(t+.5)/turns);pts=[(x0+v[t*per+i]/999*TW*.2,i/per*TH) for i in range(min(per+1,len(v)-t*per))];d.line(pts,fill='#17181C',width=4,joint='curve')
im.save(S+'/3d/tex/paper.png')
s=Image.open(P+'/public/images/projects/gundemai/bugunun-gundemi.png').convert('RGB');print(s.size);s.save(S+'/3d/tex/screen.png');s.resize((405,720)).save(S+'/3d/tex/_s.png')
Image.open(S+'/3d/tex/paper.png').resize((720,720)).save(S+'/3d/tex/_p.png')
