import sys, os
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
SRC, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
SPARK = (2360, 1180, 2500, 1340)  # 생성기 워터마크 위치

def load(n): return Image.open(os.path.join(SRC, n)).convert('RGB')

def save(im, name, q=80, **kw):
    p = os.path.join(OUT, name); im.save(p, 'WEBP', quality=q, method=6, **kw)
    print(name, im.size, os.path.getsize(p)//1024, 'KB')

def wipe_spark(im):
    im = im.copy(); ImageDraw.Draw(im).rectangle(SPARK, fill=(255,255,255)); return im

def cutout(im, pad=24):
    """흰 배경(가장자리와 이어진 부분)을 투명하게, 경계는 부드럽게."""
    a = np.asarray(im).astype(np.int16)
    nonwhite = (a.min(axis=2) < 238)
    ys, xs = np.where(nonwhite)
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    im = im.crop((max(0,x0-pad), max(0,y0-pad), min(im.width,x1+pad), min(im.height,y1+pad)))
    key = im.copy()
    w, h = key.size
    for pt in [(0,0),(w-1,0),(0,h-1),(w-1,h-1)]:
        ImageDraw.floodfill(key, pt, (255,0,255), thresh=40)
    k = np.asarray(key).astype(np.int16)
    bg = (k[...,0]==255)&(k[...,1]==0)&(k[...,2]==255)
    bgm = Image.fromarray((bg*255).astype(np.uint8))
    ring = np.asarray(bgm.filter(ImageFilter.MaxFilter(5))) > 0  # 배경 + 2px 테두리
    edge = ring & ~bg
    c = np.asarray(im).astype(np.float32)
    alpha = np.full(bg.shape, 255.0)
    alpha[bg] = 0
    m = c.min(axis=2)
    ea = np.clip((255 - m) / 110.0, 0, 1)
    alpha[edge] = ea[edge] * 255
    # 흰색 섞임 빼기
    af = np.clip(alpha/255.0, 1e-3, 1)[...,None]
    fg = np.clip((c - (1-af)*255) / af, 0, 255)
    out = np.dstack([np.where(edge[...,None], fg, c), alpha]).astype(np.uint8)
    return Image.fromarray(out, 'RGBA')

def fit(im, w):
    if im.width > w: im = im.resize((w, round(im.height*w/im.width)), Image.LANCZOS)
    return im

# 1) 사진형 그림: 워터마크가 있는 아래쪽을 잘라 냄
for n, out, w in [('banner-square.png','hero-square',1600), ('contest-stage.png','contest-stage',1400), ('checkin-board.png','checkin-board',1400)]:
    im = load(n).crop((0, 0, 2688, 1160))
    save(fit(im, w), out+'.webp', q=74)
    save(fit(im, 820), out+'-sm.webp', q=72)

# 2) 로고·마스코트·배지: 흰 배경 빼기
save(fit(cutout(wipe_spark(load('logo.png'))), 256), 'logo.webp', q=85)

save(fit(cutout(wipe_spark(load('mascot-lantern.png'))), 360), 'mascot-lantern.webp', q=82)
save(fit(cutout(wipe_spark(load('meetup-badge.png'))), 280), 'meetup-badge.webp', q=85)
# 파비콘용 png 도 하나
fav = fit(cutout(wipe_spark(load('logo.png'))), 64); fav.save(os.path.join(OUT,'favicon.png'))

# 3) 아이콘 4x2 (두루마리는 워터마크와 겹쳐서 쓰지 않음)
sheet = load('icons-sheet.png')
names = [['home','wallet','calendar','trophy'], ['people','profile','gear',None]]
cw, ch = 2688//4, 1512//2
for r in range(2):
    for cidx in range(4):
        n = names[r][cidx]
        if not n: continue
        cell = sheet.crop((cidx*cw, r*ch, (cidx+1)*cw, (r+1)*ch))
        ic = cutout(cell, pad=12)
        s = max(ic.size); sq = Image.new('RGBA', (s, s), (0,0,0,0))
        sq.paste(ic, ((s-ic.width)//2, (s-ic.height)//2))
        save(sq.resize((96,96), Image.LANCZOS), 'icon-'+n+'.webp', q=88)

# 4) 무늬: 선만 남겨 투명 배경 금색 선으로
pat = load('pattern.png').crop((0, 0, 672, 514)).convert('L')
a = np.asarray(pat).astype(np.float32)
alpha = np.clip((245 - a) * 3.2, 0, 255).astype(np.uint8)
gold = np.zeros((a.shape[0], a.shape[1], 4), np.uint8); gold[...,0]=214; gold[...,1]=176; gold[...,2]=92; gold[...,3]=alpha
save(Image.fromarray(gold,'RGBA').resize((336,257), Image.LANCZOS), 'pattern.webp', q=80)
