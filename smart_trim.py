import re

def smart_trim():
    with open('raw_text.txt', 'r', encoding='utf-8') as f:
        text = f.read()

    text = re.sub(r'（.*?）', '', text)
    text = re.sub(r'\(.*?\)', '', text)

    paragraphs = [p for p in text.split('\n\n') if p.strip()]

    all_sentences = []
    for p in paragraphs:
        sentences = re.split(r'(?<=[。！？；])', p)
        sentences = [s for s in sentences if s.strip()]
        all_sentences.append(sentences)
        
    kept_sentences = [ [] for _ in range(len(all_sentences)) ]
    current_len = 0
    
    for i, s_list in enumerate(all_sentences):
        if len(s_list) > 0:
            kept_sentences[i].append(s_list[0])
            current_len += len(s_list[0])
            if len(s_list) > 1:
                kept_sentences[i].append(s_list[-1])
                current_len += len(s_list[-1])
                
    target_len = 8200
    mid_pool = []
    for i, s_list in enumerate(all_sentences):
        if len(s_list) > 2:
            for j in range(1, len(s_list)-1):
                mid_pool.append((i, j, s_list[j]))
                
    space_left = target_len - current_len
    if space_left > 0 and len(mid_pool) > 0:
        import math
        total_mid_len = sum(len(s[2]) for s in mid_pool)
        if total_mid_len > 0:
            keep_ratio = space_left / total_mid_len
            keep_ratio = min(1.0, max(0.01, keep_ratio))
            
            step = max(1, int(1.0 / keep_ratio))
            
            keep_mid = []
            for i, s in enumerate(mid_pool):
                if current_len < target_len and i % step == 0:
                    keep_mid.append(s)
                    current_len += len(s[2])
                    
            keep_mid.sort(key=lambda x: (x[0], x[1]))
            
            for p_idx, s_idx, s_text in keep_mid:
                kept_sentences[p_idx].insert(-1, s_text)
        
    result_paras = []
    for i in range(len(kept_sentences)):
        result_paras.append(''.join(kept_sentences[i]))
        
    result = '\n\n'.join(result_paras)
    
    with open('2030年大预言_8000字调整版.md', 'w', encoding='utf-8') as f:
        f.write(result)
        
    print("FINAL LENGTH IS:", len(result))

if __name__ == '__main__':
    smart_trim()
