import type { APIConfig } from './dehydrator';

export interface PromptOption {
  style: string;
  prompt: string;
}

/**
 * 视觉冥想灵感工坊引擎 (V5.1)
 * 读取精简文字，提炼核心隐喻并将其转化为 3 种绝美画面的 Midjourney 级别英文提示词谱系。
 */
export async function generateImagePrompts(
  text: string, 
  config: APIConfig
): Promise<PromptOption[]> {
  if (!text.trim()) throw new Error("文本为空，无法生成配图灵感。");
  if (!config.apiKey) throw new Error("缺少 API Key，请先配置！");

  // 取前 800 字足矣
  const sampleText = text.substring(0, 800);

  const systemPrompt = `你是一位世界顶级的视觉艺术指导和 AI 绘画提示词（Prompt）专家。
你的任务是：通读用户提供的这段【文章内容】，深度提炼出它最核心的“视觉隐喻”、“情绪氛围”或“关键场景”。并基于此，为它写出 3 种【画风和心境完全不同】的高级英文生图提示词（适用 Midjourney 等）。

【画风构想约束】
1. 第一款应为极度写实或电影感（如 Cyberpunk, Cinematic News Photography, Hyper-realistic, 8k 等）。
2. 第二款应为高级商业插画或绘本风（如 Vector Art, Flat Illustration, Ghibli style, Cozy 2D 等）。
3. 第三款应为充满极客感或抽象艺术风（如 Abstract Concept Art, Surrealism, Digital Art 渲染等）。

【JSON 输出格式强制要求】
必须且只能返回纯正的 JSON 格式数组，不要包含任何前后附带的说明废话或 Markdown 代码块封套。
输出示例：
[
  {
    "style": "电影级纪实摄影",
    "prompt": "A lone young programmer building a glowing AI interface, cinematic lighting, hyper-detailed, 8k resolution, masterpiece --ar 16:9"
  },
  {
    "style": "极简2D商业插画",
    "prompt": "Flat vector illustration of a modern workspace with artificial intelligence elements, clean lines, vibrant colors, trending on artstation --ar 16:9"
  },
  {
    "style": "赛博数字概念艺术",
    "prompt": "Surreal digital concept art of data streams flowing into a human mind, neon glowing circuits, abstract, high contrast --ar 16:9"
  }
]`;

  const userMessage = `【你需要提炼生图灵感的文章内容】\n${sampleText}`;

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
        temperature: 0.7 
      })
    });

    if (!response.ok) {
       throw new Error(`大模型想象力引擎拒绝了请求: ${response.status}`);
    }
    
    const data = await response.json();
    let rawContent = data.choices[0].message.content.trim();
    
    // 清除可能存在的 markdown 代码块 (大模型喜欢输出 ```json ... ```)
    rawContent = rawContent.replace(/^```json\s*/i, '').replace(/\s*```$/i, '').trim();

    const parsedOptions: PromptOption[] = JSON.parse(rawContent);
    
    if (!Array.isArray(parsedOptions) || parsedOptions.length === 0) {
      throw new Error("解析异常：模型未返回有效的列表结构。");
    }

    return parsedOptions;

  } catch (err: any) {
    console.error(err);
    throw new Error(`无法为文章联想配图词汇：${err.message}`);
  }
}
