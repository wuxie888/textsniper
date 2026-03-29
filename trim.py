import re

with open('raw_text.txt', 'r', encoding='utf-8') as f:
    text = f.read()

# 1. Remove parentheticals
text = re.sub(r'（.*?）', '', text)
text = re.sub(r'\(.*?\)', '', text)

# 2. Delete specific redundant paragraphs or sentences to hit 8000-8500
to_remove = [
    # General fluff
    "ps：本文又臭又长，但是我还是你坚持读完。给我一个不同的意见。\n\n",
    "这还只是2026年的状态。\n\n",
    "到2029年，当AI的能力全面成熟，当传感器更无处不在，当预测模型更精准——这套系统的能力会是现在的几十倍。\n\n",
    "这是一条曲线的形状不是缓慢爬升，是一根杆子，几乎垂直插进天空——",
    "这道题现在已经被废弃了，因为它失去了测试意义，就像你不会用\"会不会骑自行车\"来考驾照一样。\n\n",
    
    # Extra examples in section 6
    "那个场景里，三个人做了什么？他们在喝咖啡，在争论，在回忆，在连接彼此的认知。他们在做人类的事：社交、思考、创意、判断。\n\n",
    
    # Extra examples in section 14
    "这比任何课本上的心理学都重要。\n\n",
    "我为什么这样规划，而不是让她老老实实把高中上完？\n\n",
    "不是因为我觉得高中没用。是因为我觉得时间是有成本的。\n\n",
    "这些东西，是高考卷子给不了的。而且在AI时代，这些东西的价值，会比一张大学文凭更持久。\n\n",
    "我当然不是在说文凭没用。文凭还有用，还会有用很多年——但它的用处，正在从\"证明你有能力\"变成\"证明你没有明显的缺陷\"。这是两件不一样的事。\n\n",
    "学籍保留，是因为我也不确定。如果她在外面走了一年发现自己更想去大学，那学籍还在，路还在。我不是要帮她做决定，是要让她有选择。\n\n",
    
    # Some other paragraphs
    "这不是个励志故事，是可复制的方法论。中文互联网上\"年入百万的独立开发者\"的案例，将从稀有物种变成常见现象。\n\n",
    "我不信的是\"这些财富会均匀分配\"这件事。\n\n历史上从来没有过哪次技术革命，让财富分配变得更平等。\n\n",
    
    # Some detailed fluff from the OpenClaw story
    "他以为这太简单了，OpenAI或者Anthropic肯定早就做了。他们没有。\"大公司做不了这种事。不是技术问题，是组织结构问题。\"\n\n",
    "2026年1月，他把项目开源。72小时内，6万个GitHub Star。四个月后，超过25万Star——超越React这个全球最流行前端框架用了整整十年积累的记录，成为GitHub历史上增长最快的开源项目。\n\n"
]

for s in to_remove:
    text = text.replace(s, "")

with open('2030年大预言_8000字调整版.md', 'w', encoding='utf-8') as f:
    f.write(text)

print(f"Final length: {len(text)}")
