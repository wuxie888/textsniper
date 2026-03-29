export async function fetchWebpage(url: string): Promise<string> {
  const targetUrl = url.trim();
  
  if (!targetUrl.startsWith('http://') && !targetUrl.startsWith('https://')) {
    throw new Error('请输入有效的以 http:// 或 https:// 开头的网址。');
  }

  // Use Jina Reader
  const fetchUrl = `https://r.jina.ai/${targetUrl}`;
  
  try {
    const response = await fetch(fetchUrl, {
      method: "GET",
      headers: {
         "X-Return-Format": "markdown" 
      }
    });

    if (!response.ok) {
      throw new Error(`抓取失败，网站可能禁止被爬取 (${response.status})`);
    }

    let markdownText = await response.text();

    // 1. Basic Markdown stripping
    let plainText = markdownText
      .replace(/!\[.*?\]\(.*?\)/g, '') 
      .replace(/\[(.*?)\]\(.*?\)/g, '$1') 
      .replace(/\*\*?(.*?)\*\*?/g, '$1') 
      .replace(/^#{1,6}\s*(.*)$/gm, '$1') // remove headers, support varying spaces
      .replace(/`([^`]+)`/g, '$1') 
      .replace(/^>\s+/gm, ''); 
      
    // 2. Aggressive Social Media Boilerplate Stripper (Twitter/X, Weibo, etc.)
    // We use a completely fuzzy array for common phrases
    const boilerplatePhrases = [
      "don['’]t miss what['’]s happening",
      "people on x are the first to know",
      "log in",
      "sign up",
      "new to x\\?",
      "create account",
      "by signing up, you agree",
      "trending now",
      "see new posts",
      "conversation",
      "translate post",
      "show this thread",
      "quote tweet",
      "retweet",
      "likes",
      "bookmarks",
      "published time:",
      "search query"
    ];

    const boilerplateRegex = new RegExp(`^\\s*(${boilerplatePhrases.join('|')}).*$`, 'gmi');

    let lines = plainText.split('\n');
    let cleanLines = [];

    for (let line of lines) {
      let l = line.trim();
      if (!l) {
        cleanLines.push("");
        continue;
      }
      
      // Match starts of any boilerplate phrase (so "Sign up with Apple" is matched by "sign up")
      if (boilerplateRegex.test(l)) {
        continue; 
      }

      // X.com specific metadata regexes
      if (l.toLowerCase() === "post" || l.toLowerCase() === "posts" || l.toLowerCase() === "quote" || l.toLowerCase() === "reply") {
        continue;
      }

      // Timestamps like "9:00 AM · Mar 29, 2026"
      if (/^\d{1,2}:\d{2}\s*(AM|PM)?\s*·\s*[A-Za-z]+[A-Za-z0-9\s,]+$/.test(l)) {
        continue;
      }
      
      // Video duration like "0:28"
      if (/^\d{1,2}:\d{2}$/.test(l)) {
        continue;
      }

      // Views/Likes stats "12.8K Views"
      if (/^[\d.,]+[KMB]?\s+(Views|Likes|Reposts|Quotes|Bookmarks)$/i.test(l)) {
        continue;
      }

      // Page Title injected by Jina for X (e.g. "Author on X: \"The tweet...\" / X")
      if (/ on X: ".*? \/ X$/i.test(l)) {
        continue;
      }

      // Single standalone numbers (often metrics)
      if (/^\d+$/.test(l) && cleanLines.length > 0 && cleanLines[cleanLines.length-1] === "") {
        continue;
      }

      // Dots or hyphens
      if (l === "." || l === "-" || l === "·") {
        continue;
      }

      // Standalone URLs
      if (/^https?:\/\/\S+$/.test(l)) {
        continue;
      }

      cleanLines.push(line);
    }

    let resultText = cleanLines.join('\n');
    resultText = resultText.replace(/\n{3,}/g, '\n\n').trim();

    return resultText;

  } catch (err: any) {
    if (err.message.includes('Failed to fetch')) {
      throw new Error('网络请求被阻断或目标网址完全无响应。');
    }
    throw err;
  }
}
