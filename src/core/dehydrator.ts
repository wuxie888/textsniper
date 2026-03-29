export interface APIConfig {
  apiKey: string;
  baseUrl: string;
  model: string;
}

export type ProgressCallback = (current: number, total: number) => void;

export async function dehydrateWithAI(
  text: string, 
  retainRatio: number, 
  config: APIConfig,
  onProgress?: ProgressCallback
): Promise<string> {
  if (!text.trim() || retainRatio >= 1) return text;
  if (!config.apiKey) throw new Error("缺少 API Key，请先点击右上角配置！");

  let cleanText = text.replace(/（.*?）/g, '');
  cleanText = cleanText.replace(/\(.*?\)/g, '');

  const rawParagraphs = cleanText.split(/\n\n+/).map(p => p.trim()).filter(Boolean);

  const chunks: string[] = [];
  let currentChunk: string[] = [];
  let currentCharCount = 0;

  for (const p of rawParagraphs) {
    currentChunk.push(p);
    currentCharCount += p.length;
    if (currentCharCount > 300) {
      chunks.push(currentChunk.join('\n\n'));
      currentChunk = [];
      currentCharCount = 0;
    }
  }
  if (currentChunk.length > 0) {
    chunks.push(currentChunk.join('\n\n'));
  }

  const results: string[] = [];
  let previousContext = "";

  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i];
    const targetLen = Math.max(10, Math.floor(chunk.length * retainRatio));

    if (chunk.length <= 50 && retainRatio > 0.8) {
      results.push(chunk);
      previousContext = chunk;
      if (onProgress) onProgress(i + 1, chunks.length);
      continue;
    }

    let retentionDirective = "";
    if (retainRatio > 0.8) {
      retentionDirective = "【轻微润色模式】当前水分保留率超过 80%，请极其克制！绝不允许做大段落删减，只能删去非常细微的啰嗦词汇和语气助词，必须100%保留完整的叙事过程和每一句话。";
    } else if (retainRatio > 0.5) {
      retentionDirective = "【中度精简模式】请将一些展开解释的口水话合并，但绝对保留主线场景、人称情感和上下文连贯性。";
    } else {
      retentionDirective = "【深度降维模式】请将本段落中的长篇大论用一两句极具力量且兼具原风味的句子平替，剔除所有无关紧要的举例和发散。";
    }

    const systemPrompt = `你是一个身经百战的顶尖杂志编辑。你现在的任务是对用户的【待处理文本】进行无缝脱水精简。

【核心脱水法则】
1. 绝对语境保护：无论怎么精简，【严禁】改变作者的原生写作风格！如果是讲故事（如“我认识一个朋友…”），必须保留场景感、口吻和第一人称。绝对不能把叙事变成干巴巴的生硬大纲！
2. 字数控制：你的目标是将这段文本精简到大约 ${targetLen} 个字左右。
3. ${retentionDirective}
4. 直接输出处理后的纯文本，不要有任何客套话、解释或 Markdown 说明。`;

    const userMessage = previousContext 
      ? `【上一段的上下文参考（帮助你理解语境，不要重写它）】\n${previousContext}\n\n【待处理文本（你需要精简重写的部分）】\n${chunk}`
      : `【待处理文本】\n${chunk}`;

    try {
      const response = await fetch(`${config.baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${config.apiKey}`
        },
        body: JSON.stringify({
          model: config.model,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userMessage }
          ],
          temperature: 0.2
        })
      });

      if (!response.ok) {
         throw new Error(`API 拒绝: ${response.status}`);
      }
      
      const data = await response.json();
      let rewritten = data.choices[0].message.content.trim();
      results.push(rewritten);
      previousContext = rewritten;
    } catch (err: any) {
      console.error(err);
      if (i === 0) {
        throw new Error(`网络或模型连接失败，请检查配置（${err.message}）。`);
      }
      results.push(chunk); 
      previousContext = chunk;
    }

    if (onProgress) onProgress(i + 1, chunks.length);
  }

  return results.join('\n\n');
}

/**
 * 全篇归纳重写模式引擎
 * 将原文章拆成超大区块（1000 - 1500 字），喂给大语言模型完全重写，字数不限、深度归纳。
 */
export async function rewriteWithAI(
  text: string, 
  config: APIConfig,
  onProgress?: ProgressCallback
): Promise<string> {
  if (!text.trim()) return text;
  if (!config.apiKey) throw new Error("缺少 API Key，请先点击右上角配置！");

  // 不像脱水剥离得很干净，洗稿模式可以保留原生的一切。
  const rawParagraphs = text.split(/\n\n+/).map(p => p.trim()).filter(Boolean);

  // 打包成大区块（约 1500 字一块），给模型足够的上下文深度去“重新布局和写作”。
  const chunks: string[] = [];
  let currentChunk: string[] = [];
  let currentCharCount = 0;

  for (const p of rawParagraphs) {
    currentChunk.push(p);
    currentCharCount += p.length;
    if (currentCharCount > 1000) {
      chunks.push(currentChunk.join('\n\n'));
      currentChunk = [];
      currentCharCount = 0;
    }
  }
  if (currentChunk.length > 0) {
    chunks.push(currentChunk.join('\n\n'));
  }

  const results: string[] = [];
  let previousContext = "";

  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i];

    const systemPrompt = `你是一位顶尖的专栏作家、畅销书作者和内容提纯大师。
你的任务是：深度吸收、理解用户的【待处理文本】，然后用你极其专业、流畅且结构清晰的个人语言，将这段内容进行**完全归纳重写（洗稿、梳理）**。

【重写核心规则】
1. **彻底重构**：不要逐句翻译。你需要像读完一整段之后自己闭着眼睛重新写出来一样，语言必须通顺、饱满、有逻辑深度。
2. **体量保持**：你需要保持重写后的内容与原文的篇幅/字数大体相当。绝不敷衍了事，这不仅是浓缩，更是“洗牌后完美重排”。
3. **保留专业特征**：所有关键数据、核心论点、专有名词和主旨脉络必须完美平移，不要删减重点，不要自行捏造虚假信息。
4. **输出规范**：绝不出现“总结来说”、“第三，重写如下”这类客套前缀，直接输出你重新撰写的精彩内容片段。排版请使用流畅的自然段落。`;

    const userMessage = previousContext 
      ? `【上一部分你重写好的文段，仅作为故事和主旨连贯性参考，绝对不要重复输出这部分！】\n${previousContext}\n\n【你需要深度重写和梳理的待处理文本】\n${chunk}`
      : `【你需要深度重写和梳理的待处理文本】\n${chunk}`;

    try {
      const response = await fetch(`${config.baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${config.apiKey}`
        },
        body: JSON.stringify({
          model: config.model,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userMessage }
          ],
          // 温度高一点对于“洗稿重写”创造力更好
          temperature: 0.6
        })
      });

      if (!response.ok) {
         throw new Error(`API 拒绝: ${response.status}`);
      }
      
      const data = await response.json();
      let rewritten = data.choices[0].message.content.trim();
      results.push(rewritten);
      
      // 提取核心句作为下一步的衔接语境
      previousContext = rewritten.substring(Math.max(0, rewritten.length - 300));
    } catch (err: any) {
      console.error(err);
      if (i === 0) {
        throw new Error(`网络或模型连接失败，请检查配置（${err.message}）。`);
      }
      results.push(chunk); 
      previousContext = chunk.substring(Math.max(0, chunk.length - 300));
    }

    if (onProgress) onProgress(i + 1, chunks.length);
  }

  return results.join('\n\n');
}
