"""Paint an original pixel-textured sprite for the fixed-view Docket climber."""
from pathlib import Path
import random
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1] / "art" / "hanging-docket"
W, H = 192, 188
RNG = random.Random(903179)


def polygon(draw, points, color, edge=None):
    if edge:
        draw.line(points + [points[0]], fill=edge, width=3)
    draw.polygon(points, fill=color)


def texture(img, key):
    pix = img.load()
    for y in range(H):
        for x in range(W):
            r, g, b, a = pix[x, y]
            if not a:
                continue
            wear = RNG.randrange(-7, 8) + (3 if (x+3*y+key) % 7 == 0 else 0)
            pix[x, y] = tuple(max(0, min(255, n+wear)) for n in (r,g,b))+(a,)


def sprite(outstretched):
    im = Image.new("RGBA", (W,H))
    d = ImageDraw.Draw(im)
    edge = "#201a23"
    # Rear limbs stay behind the linen coat. The soles remain on the floor.
    polygon(d, [(72,118),(98,131),(116,146),(124,170),(146,175),(145,182),(118,182),(108,161),(96,152),(81,154)], "#363039", edge)
    polygon(d, [(65,127),(84,139),(74,156),(67,176),(78,179),(77,184),(51,184),(51,172),(60,157)], "#39323a", edge)
    polygon(d, [(102,128),(113,143),(114,154),(104,147),(97,140)], "#595051")
    polygon(d, [(59,174),(64,159),(70,153),(64,176)], "#675759")
    d.line([(56,181),(77,181)],fill="#65524a",width=2)

    # Far arm and claw are thinner and colder than the forearm.
    polygon(d, [(119,57),(145,71),(157,95),(163,120),(160,133),(156,135),(154,126),(150,138),(146,138),(147,123),(140,108),(127,99),(107,87)], "#45383c", edge)
    polygon(d, [(141,86),(148,96),(155,118),(150,121),(142,106),(132,94)], "#66514d")
    polygon(d, [(151,124),(162,122),(163,130),(161,136),(156,132),(151,140),(147,138)], "#8a7461",edge)
    # Torn operator's coat, light on the bony leading shoulder.
    polygon(d,[(73,52),(102,48),(124,57),(141,80),(138,113),(143,139),(131,145),(123,136),(109,151),(99,141),(84,150),(78,144),(61,146),(61,134),(54,125),(57,90)],"#524447",edge)
    polygon(d,[(66,65),(81,55),(100,52),(98,71),(93,89),(79,104),(64,110),(60,95)],"#806b61")
    polygon(d,[(111,55),(127,61),(136,77),(136,100),(129,106),(121,79)],"#66534e")
    polygon(d,[(99,69),(110,74),(115,91),(107,112),(116,142),(100,141),(86,148),(89,121),(94,99)],"#3b303c")
    for coords in [[(65,79),(75,89),(70,112)],[(64,116),(79,118),(76,136)],[(118,85),(126,100),(121,123)],[(110,109),(112,122),(126,134)],[(91,80),(87,95),(83,98)],[(76,59),(87,57),(91,60)]]:
        d.line(coords,fill="#ab8b70",width=1)
    d.line([(94,91),(96,108),(93,123),(98,143)],fill="#201d24",width=2)
    for x,y in [(99,95),(97,106),(98,118),(97,129)]:
        d.ellipse((x,y,x+2,y+2),fill="#c3a27d")
    # Neck, hood, and unglazed cracked mask: no clean cartoon outline.
    polygon(d,[(81,43),(105,45),(112,55),(104,63),(93,61),(79,54)],"#5f514b",edge)
    polygon(d,[(78,46),(70,29),(71,18),(79,8),(99,4),(110,7),(124,19),(126,33),(115,50),(104,58),(97,50),(83,55)],"#3f363e",edge)
    polygon(d,[(77,27),(81,16),(97,10),(104,13),(106,23),(119,26),(119,37),(110,41),(106,49),(96,51),(82,46),(78,38)],"#9f8770")
    polygon(d,[(80,28),(84,19),(96,14),(104,16),(98,20),(98,25),(87,26)],"#bd9e82")
    polygon(d,[(111,27),(118,28),(117,36),(110,42),(105,49),(99,48),(96,45),(110,38)],"#746151")
    polygon(d,[(81,27),(94,25),(96,31),(93,36),(84,34)],"#27222a")
    polygon(d,[(101,26),(112,27),(114,31),(108,34),(102,32)],"#342931")
    d.line([(97,26),(100,31),(96,36),(101,38)],fill="#615048",width=2)
    polygon(d,[(93,41),(99,39),(103,41),(110,38),(108,44),(101,45),(96,45)],"#4b3235")
    d.line([(82,17),(87,23),(85,29),(91,34)],fill="#513d3e",width=1)
    d.line([(102,15),(104,22),(110,24),(107,31),(106,36)],fill="#49363a",width=1)
    d.line([(91,44),(92,50),(89,52)],fill="#493639",width=1)
    d.point((90,29),fill="#a98b72")
    d.line([(93,43),(100,42),(104,42)],fill="#b48d70",width=1)

    # Camera-side arm changes its grip across the two motion frames.
    if outstretched:
        near=[(72,59),(55,68),(43,75),(25,95),(15,112),(14,126),(18,136),(23,134),(24,123),(28,132),(33,128),(35,111),(47,101),(61,94),(76,80)]
        knuckle=[(14,120),(18,116),(29,117),(34,112),(34,127),(29,132),(25,126),(23,135),(18,137)]
        trim=[(65,66),(52,76),(43,89),(34,99),(30,110)]
    else:
        near=[(71,59),(58,67),(49,87),(41,104),(29,115),(23,127),(24,141),(30,143),(34,138),(38,144),(42,140),(42,130),(51,119),(65,108),(79,82)]
        knuckle=[(24,132),(25,125),(33,122),(39,123),(43,136),(41,143),(36,141),(32,139),(27,143)]
        trim=[(67,67),(60,78),(54,89),(46,107),(36,115)]
    polygon(d,near,"#6c5650",edge)
    polygon(d,knuckle,"#9a7c63",edge)
    d.line(trim,fill="#a98a6c",width=2)
    d.line([(65,88),(61,94),(65,99)],fill="#442a34",width=3)
    d.line([(114,114),(118,122)],fill="#643a3a",width=3)
    texture(im,outstretched)
    return im


if __name__ == "__main__":
    ROOT.mkdir(parents=True,exist_ok=True)
    for i in range(2):
        sprite(i).save(ROOT / f"climber-{i}.webp",lossless=True,exact=True)
