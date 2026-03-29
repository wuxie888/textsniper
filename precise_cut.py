import re

with open('raw_text.txt', 'r', encoding='utf-8') as f:
    text = f.read()

# Remove brackets
text = re.sub(r'（.*?）', '', text)
text = re.sub(r'\(.*?\)', '', text)

# Split into paragraphs
paragraphs = [p.strip() for p in text.split('\n\n') if p.strip()]

# Remove specifically the least important 20% of paragraphs to hit ~8200 chars
paragraphs_to_skip = [
    # intro filler
    1, # ps：本文又臭又长
    
    # GSM8K extra line
    10, # 这不是玩笑，这是OpenAI自己公布的测试数据
    
    # Humanity's last exam filler
    14, # 2024年底这套题出来的时候，顶尖AI的得分是个位数百分比。
    
    # Orchesration filler
    21, # 过去，谁能做决定了谁有价值
    
    # Silent production
    23, # 当Agent可以24小时在后台运行
    24, # 意图层
    25, # 现在你用软件的方式是
    
    # Section 6 filler
    44, # 三个认识多年的朋友
    46, # 就这样，三个人聊了大概两个小时
    48, # 那个场景里，三个人做了什么？
    
    # NPCification filler
    77, # 我们已经生活在一个行为数据被大规模收集的世界里了。
    78, # 这还只是2026年的状态。
    81, # 给你推送让你愉快的内容
    82, # NPC化，是一个无感的过程。
    84, # 我担心的是：相当一部分人
    
    # Tittytainment filler
    88, # 1995年，布热津斯基在一次精英会议上说过一个词
    89, # 他说这话是1995年
    90, # 现在的奶头乐，是精准的、个性化的
    
    # Daughter filler
    107, # 现在的学校教育，本质上是在培养一个适应1990年代
    108, # 这套逻辑，在AI时代是失效的。
    110, # 那么，什么是AI时代性价比最高的教育？
    115, # 更重要的是，物流行业是一个人机协作形态
    116, # 第二件：接触AI服务业。
    119, # 第三件：接触能源和网络基础设施。
    124, # 第四个：心理学——但不是课本上那种。
    
    # Final advice filler
    144, # 我认识的那个质检员
    145, # 我不想假装这篇文章能解决那个问题。
    146, # 但它能做的是：让你知道，有一个窗口
]

new_paragraphs = []
for i, p in enumerate(paragraphs):
    if i not in paragraphs_to_skip:
        new_paragraphs.append(p)

result = '\n\n'.join(new_paragraphs)
print("LENGTH IS:", len(result))

with open('2030年大预言_8000字调整版.md', 'w', encoding='utf-8') as f:
    f.write(result)
