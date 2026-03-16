// ============================================================
// 阿里通义千问 Qwen-VL API 服务封装
// 文档: https://help.aliyun.com/document_detail/611472.html
// ============================================================

// 使用 legacy API，因为新版的 File/Directory API 较复杂
import * as FileSystem from 'expo-file-system/legacy';

// API配置 - 实际项目中应从环境变量或安全存储读取
const API_CONFIG = {
  // 阿里云百炼平台 API Key
  // 获取方式: https://bailian.console.aliyun.com/
  apiKey: 'sk-b32f60a044274622988dd6bd0cc6b625', // 已配置
  
  // API端点
  baseURL: 'https://dashscope.aliyuncs.com/api/v1',
  
  // 使用的模型
  model: 'qwen-vl-plus', // 可选: qwen-vl-plus, qwen-vl-max
};

/**
 * 读取图片文件并转为Base64
 * @param {string} imageUri - 图片本地URI (file://...)
 * @returns {Promise<string>} Base64编码的图片数据
 */
const imageToBase64 = async (imageUri) => {
  try {
    // 使用 expo-file-system 读取文件转为base64
    // 注意：expo-file-system 使用字符串 'base64' 而不是 EncodingType.Base64
    const base64 = await FileSystem.readAsStringAsync(imageUri, {
      encoding: 'base64',
    });
    return base64;
  } catch (error) {
    console.error('图片转Base64失败:', error);
    throw new Error('图片处理失败: ' + error.message);
  }
};

/**
 * 构建Prompt提示词
 * @param {string} scene - 场景 (travel/food/fashion)
 * @param {string} style - 风格 (文艺/幽默/专业)
 * @returns {string} 优化后的Prompt
 */
const buildPrompt = (scene, style) => {
  // 场景映射
  const sceneMap = {
    travel: '旅行',
    food: '美食',
    fashion: '穿搭',
  };
  
  const sceneName = sceneMap[scene] || '生活';
  
  // 风格描述映射
  const styleDescMap = {
    '文艺': '温暖治愈，用词优美，有画面感和情感共鸣，适合小红书的小清新风格',
    '幽默': '轻松有趣，带网络梗和自嘲，接地气，让读者会心一笑',
    '专业': '干货满满，有实用建议和数据支撑，条理清晰，像资深博主写的攻略',
  };
  
  const styleDesc = styleDescMap[style] || '自然流畅';
  
  return `你是一个专业的小红书${sceneName}领域种草文案创作者。

【角色定位】
- 深耕${sceneName}领域的资深博主
- 擅长写爆款笔记，懂用户心理
- 语言风格: ${styleDesc}

【任务要求】
分析用户上传的图片，根据图片内容创作一篇小红书风格的种草笔记：

1. 标题要求:
   - 吸睛有痛点，带emoji
   - 20字以内
   - 符合${style}风格

2. 正文要求:
   - 200-300字
   - 有场景感和代入感
   - 适当使用小红书流行的表达（绝绝子、yyds、冲鸭等）
   - 结尾有互动引导（评论/点赞/收藏）

3. 标签要求:
   - 5个相关标签
   - 带#号
   - 包含热门标签+精准标签

【输出格式】
请以JSON格式输出，不要包含任何其他文字:
{
  "title": "标题",
  "content": "正文内容",
  "tags": ["#标签1", "#标签2", "#标签3", "#标签4", "#标签5"]
}`;
};

/**
 * 调用通义千问VL生成内容
 * @param {string} imageUri - 图片URI
 * @param {string} scene - 场景
 * @param {string} style - 风格
 * @returns {Promise<Object>} 生成结果 {title, content, tags}
 */
export const generateContentWithQwen = async (imageUri, scene, style) => {
  try {
    // 1. 图片转Base64
    const base64Image = await imageToBase64(imageUri);
    
    // 2. 构建请求体
    const requestBody = {
      model: API_CONFIG.model,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image',
              image: `data:image/jpeg;base64,${base64Image}`,
            },
            {
              type: 'text',
              text: buildPrompt(scene, style),
            },
          ],
        },
      ],
    };
    
    // 3. 发送请求
    const response = await fetch(`${API_CONFIG.baseURL}/services/aigc/multimodal-generation/generation`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_CONFIG.apiKey}`,
      },
      body: JSON.stringify(requestBody),
    });
    
    // 4. 解析响应
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || `API请求失败: ${response.status}`);
    }
    
    // 5. 提取生成的内容
    const generatedText = data.output?.choices?.[0]?.message?.content || '';
    
    // 6. 解析JSON结果
    let result;
    try {
      // 尝试直接解析
      result = JSON.parse(generatedText);
    } catch (e) {
      // 如果直接解析失败，尝试提取JSON部分（模型有时会带额外文字）
      const jsonMatch = generatedText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        result = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('返回内容格式不正确');
      }
    }
    
    // 7. 验证结果格式
    if (!result.title || !result.content || !Array.isArray(result.tags)) {
      throw new Error('返回结果格式不完整');
    }
    
    return result;
    
  } catch (error) {
    console.error('通义千问API调用失败:', error);
    throw error;
  }
};

/**
 * 设置API Key
 * @param {string} apiKey - 阿里云API Key
 */
export const setApiKey = (apiKey) => {
  API_CONFIG.apiKey = apiKey;
};

/**
 * 检查API Key是否已配置
 * @returns {boolean}
 */
export const isApiKeyConfigured = () => {
  return !!API_CONFIG.apiKey && API_CONFIG.apiKey.length > 0;
};

/**
 * 测试API连接
 * @returns {Promise<boolean>}
 */
export const testApiConnection = async () => {
  try {
    if (!isApiKeyConfigured()) {
      throw new Error('API Key未配置');
    }
    
    // 简单测试请求
    const response = await fetch(`${API_CONFIG.baseURL}/models`, {
      headers: {
        'Authorization': `Bearer ${API_CONFIG.apiKey}`,
      },
    });
    
    return response.ok;
  } catch (error) {
    console.error('API连接测试失败:', error);
    return false;
  }
};

export default {
  generateContentWithQwen,
  setApiKey,
  isApiKeyConfigured,
  testApiConnection,
};
