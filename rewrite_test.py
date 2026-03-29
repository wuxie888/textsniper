import re

with open('raw_text.txt', 'r', encoding='utf-8') as f:
    text = f.read()

# Remove brackets
text = re.sub(r'（.*?）', '', text)
text = re.sub(r'\(.*?\)', '', text)

# Remove extra newlines
lines = [line.strip() for line in text.split('\n') if line.strip()]

# Let's count characters
curr_len = sum(len(line) for line in lines)
print("Length after removing brackets and spaces:", curr_len)

# If we want to reach exactly 8000, we need to remove more.
