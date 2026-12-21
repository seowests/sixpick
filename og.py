"""Render exact question and per-card mention counts for link previews."""
from pathlib import Path
import json,os
from PIL import Image,ImageDraw,ImageFont
fontpath=os.environ.get('KOREAN_FONT','/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc')
def make(q):
    canvas=Image.new('RGB',(1200,630),'#10111e')
    draw=ImageDraw.Draw(canvas)
    def label(x,y,text,size,color='#f5f3ff',width=1090):
        while True:
            font=ImageFont.truetype(fontpath,size,index=1)
            if draw.textlength(text,font=font)<=width:break
            size-=1
        draw.text((x,y),text,font=font,fill=color,anchor='lm')
    label(54,72,'SIX PICK     /     '+q['topic'],36,'#c4fc66')
    label(54,181,q['text'],62)
    for i,(name,mask) in enumerate(q['cards']):
        x,y=54+(i%2)*563,305+(i//2)*112
        label(x,y,'ABCD'[i],34,'#b19aff')
        label(x+56,y,name,34,width=340)
        label(x+412,y,str(bin(mask).count('1'))+' / 6',30,'#c4fc66')
        draw.line((x,y+49,x+500,y+49),'#4b4966',2)
    label(54,551,'AI 언급 수    ·    측정 주 '+q['week']+' 시작    ·    출처: GenRank.com',30,'#d5d1e3')
    canvas.save('dist/og/'+q['slug']+'.jpg',quality=89,optimize=True)
if __name__=='__main__':
    Path('dist/og').mkdir(exist_ok=True)
    for path in Path('dist/q').glob('*.html'):
        make(json.loads(path.read_text().split('id="question">')[1].split('</script>')[0]))
