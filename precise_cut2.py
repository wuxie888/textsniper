import codecs
import re

with codecs.open("raw_text.txt", "r", "utf-8") as f:
    text = f.read()

text = re.sub(r'（.*?）', '', text)
text = re.sub(r'\(.*?\)', '', text)

paragraphs = [p.strip() for p in text.split('\n\n') if p.strip()]

curr = sum(len(p) for p in paragraphs)
kept = []
    
for i, p in enumerate(paragraphs):
    if i < 10 or i > len(paragraphs) - 10:
         kept.append(p)
    else:
         # drop short paragraphs to reach 8300 characters
         if curr > 8300 and not p.startswith("一、") and not p.startswith("二、") and not p.startswith("三、") and not p.startswith("四、") and len(p) < 150:
             curr -= len(p)
         else:
             kept.append(p)
    
result = '\n\n'.join(kept)
    
with codecs.open("2030年大预言_8000字调整版.md", "w", "utf-8") as f:
    f.write(result)
print("LENGTH IS:", len(result))
