// ============================================================
// Agent服务抽象层
// MVP版本使用Mock数据，架构预留真实Agent接口
// ============================================================

import AsyncStorage from '@react-native-async-storage/async-storage';
import { generateContentWithQwen, isApiKeyConfigured, setApiKey } from './QwenService';

const API_KEY_STORAGE_KEY = '@qwen_api_key';

/**
 * Agent服务类
 * 负责协调多个Agent完成内容创作工作流
 */
class AgentService {
  constructor() {
    // 默认使用Mock，初始化完成后会检查API Key
    this.useMock = true;
    this.initialized = false;
  }

  /**
   * 初始化Agent服务
   * 从本地存储或代码配置中读取API Key
   */
  async init() {
    if (this.initialized) return;
    
    try {
      // 优先从本地存储读取
      const savedKey = await AsyncStorage.getItem(API_KEY_STORAGE_KEY);
      if (savedKey) {
        setApiKey(savedKey);
        this.useMock = false;
        console.log('✅ AgentService: 已配置真实AI模式（来自本地存储）');
      } else if (isApiKeyConfigured()) {
        // 如果代码中已配置Key，也启用真实模式
        this.useMock = false;
        console.log('✅ AgentService: 已配置真实AI模式（来自代码配置）');
      } else {
        this.useMock = true;
        console.log('⚠️ AgentService: 使用Mock模式（未配置API Key）');
      }
    } catch (error) {
      console.error('AgentService初始化失败:', error);
      this.useMock = true;
    }
    
    this.initialized = true;
  }

  /**
   * 检查是否使用Mock模式
   * @returns {boolean}
   */
  isMockMode() {
    return this.useMock;
  }

  /**
   * 切换到Mock模式
   */
  enableMockMode() {
    this.useMock = true;
    console.log('🎭 已切换到Mock模式');
  }

  /**
   * 切换到真实AI模式
   */
  enableRealMode() {
    if (!isApiKeyConfigured()) {
      throw new Error('API Key未配置，无法切换到真实AI模式');
    }
    this.useMock = false;
    console.log('🤖 已切换到真实AI模式');
  }

  /**
   * 执行完整工作流
   * @param {string} imageUri - 图片URI
   * @param {Object} options - 配置选项 { scene, style }
   * @param {Function} onStepUpdate - 步骤更新回调 (stepId, status) => {}
   * @returns {Promise<Object>} 生成结果 { title, content, tags }
   */
  async executeWorkflow(imageUri, options, onStepUpdate) {
    // 确保已初始化
    if (!this.initialized) {
      await this.init();
    }
    
    if (this.useMock) {
      console.log('🎭 使用Mock工作流');
      return this._mockWorkflow(options, onStepUpdate);
    }
    
    console.log('🤖 使用真实AI工作流 (通义千问)');
    return this._realWorkflow(imageUri, options, onStepUpdate);
  }

  /**
   * Mock工作流实现（MVP版本）
   * 模拟4个Agent步骤的执行过程
   */
  async _mockWorkflow(options, onStepUpdate) {
    const steps = [
      { id: 1, name: '意图识别', duration: 800, detail: '分析图片场景和主题...' },
      { id: 2, name: '素材收集', duration: 600, detail: '检索相关优质笔记...' },
      { id: 3, name: '文案生成', duration: 1500, detail: 'AI正在撰写文案...' },
      { id: 4, name: '风格优化', duration: 700, detail: '优化语气和表达...' }
    ];

    // 模拟步骤推进
    for (const step of steps) {
      onStepUpdate(step.id, 'running', step.detail);
      await this._delay(step.duration);
      onStepUpdate(step.id, 'completed', step.detail);
    }

    // 返回根据场景和风格生成的Mock数据
    return this._generateMockResult(options);
  }

  /**
   * 生成Mock结果数据
   * 根据场景和风格返回不同的文案模板
   */
  _generateMockResult({ scene = 'travel', style = '文艺' }) {
    const templates = {
      travel: {
        文艺: {
          title: "🌊 三亚的海风，吹散了所有烦恼",
          content: `清晨六点，被海浪声唤醒...
推开窗，薄荷色的海平面泛着金光...
赤脚走在细软的沙滩上，每一步都是与大自然的亲密接触
这大概就是我向往的生活吧 ✨

📍三亚湾
📷 iPhone 15 Pro`,
          tags: ["#三亚旅行", "#海边日记", "#治愈系风景", "#慢生活", "#旅行打卡"]
        },
        幽默: {
          title: "三亚很好，下次还来（钱包：你确定？）😂",
          content: `来之前：我要拍100张大片！做最靓的仔！
来之后：酒店WiFi真快，外卖真香...

海鲜好吃是好吃
就是结账时那个数字
让我瞬间明白了什么叫"痛并快乐着" 🦞💸

但说真的，值！
（下个月吃泡面也要来）`,
          tags: ["#三亚旅游", "#旅行吐槽", "#打工人度假", "#穷游", "#真实"]
        },
        专业: {
          title: "三亚5天4晚深度游攻略 | 人均3000玩转海岛",
          content: `刚从三亚回来，整理了一份超实用攻略：

🏨 住宿推荐：
- 预算充足：亚龙湾瑞吉（私人沙滩）
- 性价比高：三亚湾民宿（200-400/晚）

🍜 美食清单：
✓ 第一市场海鲜（记得砍价！）
✓ 抱罗粉、清补凉必吃

📸 出片机位：
椰梦长廊日落（18:00-19:00光线最佳）

有问题评论区问我～`,
          tags: ["#三亚攻略", "#旅游指南", "#性价比", "#干货分享", "#海岛游"]
        }
      },
      food: {
        文艺: {
          title: "🍜 一碗面的温度，暖了整颗心",
          content: `老街拐角的那家面馆
已经开了三十年...

老板说
这碗汤要熬够八小时
才能有这般醇厚

食物里的烟火气
是这个城市最抚凡人心的温度

🍜 招牌牛肉面
📍老城区中山路128号`,
          tags: ["#美食探店", "#人间烟火", "#治愈系美食", "#老店", "#慢食"]
        },
        幽默: {
          title: "这家店的面，好吃到我想给它写封情书💌",
          content: `朋友带我来的，说是"吃了会哭"的面馆
我心想：一碗面能有多好吃？

结果...
我哭了 😭

不是因为辣
是因为太好吃，而我居然现在才发现！

吃完立刻办了会员卡
老板看我眼神都变了
（可能以为我是来砸场子的）`,
          tags: ["#美食探店", "#吃货日记", "#搞笑", "#面食控", "#宝藏小店"]
        },
        专业: {
          title: "上海必吃老字号面馆 | 30年匠心传承",
          content: `连续5年入选米其林指南的面馆
今天终于来打卡了：

🍜 招牌推荐：
1. 红烧牛肉面（汤头8小时熬制）
2. 葱油拌面（手工面条，劲道十足）
3. 蟹粉小笼（现点现蒸）

💰 人均：50-80元
⏰ 营业时间：7:00-21:00
⚠️ 提醒：周末需排队，建议工作日前往

综合评价：⭐⭐⭐⭐⭐
值得专程前往的老字号`,
          tags: ["#上海美食", "#老字号", "#米其林", "#面馆推荐", "#探店"]
        }
      },
      fashion: {
        文艺: {
          title: "🌸 春日穿搭 | 把樱花穿在身上",
          content: `春风十里，不如一身温柔

粉色针织衫 + 白色半裙
是春天最温柔的打开方式...

走在樱花树下
连风都变得柔软

💕 OOTD：
上衣：@品牌A 羊绒针织衫
裙子：@品牌B 百褶半裙
包包：@品牌C 云朵包

#春季穿搭 #温柔风`,
          tags: ["#春季穿搭", "#温柔风", "#OOTD", "#樱花季", "#粉色系"]
        },
        幽默: {
          title: "我妈说我穿得像行走的樱花精🌸（这是夸我吧？）",
          content: `今天这套穿搭
走在路上回头率200%

有个小朋友指着我大喊：
"妈妈！是粉色仙女！"

我：😳（内心狂喜）

虽然我妈说我像"行走的樱花精"
但我选择性地理解成夸奖
毕竟谁不想当仙女呢？

🌸 穿搭信息在评论区～`,
          tags: ["#穿搭", "#搞笑", "#粉色系", "#春季穿搭", "#仙女风"]
        },
        专业: {
          title: "小个子女生春季穿搭公式 | 显高10cm技巧",
          content: `身高158，经常被问是不是168
分享我的显高秘诀：

📏 黄金比例法则：
1. 上衣长度 ≤ 50cm（提高腰线）
2. 下装选择高腰款
3. 鞋跟3-5cm最佳

🎨 配色方案：
同色系延伸（视觉拉长）
上浅下深（重心上移）

👗 本期搭配：
短款西装 + 高腰阔腿裤 + 尖头鞋

身材数据参考：158cm/45kg
希望对你有帮助～`,
          tags: ["#小个子穿搭", "#显高技巧", "#春季穿搭", "#穿搭干货", "#OOTD"]
        }
      }
    };

    // 返回对应场景和风格的数据，如果不存在则使用默认
    return templates[scene]?.[style] || templates.travel.文艺;
  }

  /**
   * 真实Agent工作流 - 接入通义千问
   * 使用阿里云百炼平台的 Qwen-VL 多模态模型
   */
  async _realWorkflow(imageUri, options, onStepUpdate) {
    try {
      // 步骤1: 意图识别 - 分析图片内容
      onStepUpdate(1, 'running', 'AI正在分析图片内容...');
      await this._delay(500); // 短暂延迟展示动画
      onStepUpdate(1, 'completed', '图片分析完成');
      
      // 步骤2: 素材收集 - 检索相关灵感
      onStepUpdate(2, 'running', '检索相关创作灵感...');
      await this._delay(400);
      onStepUpdate(2, 'completed', '素材收集完成');
      
      // 步骤3: 文案生成 - 调用千问API生成内容
      onStepUpdate(3, 'running', 'AI正在撰写文案...');
      
      // 调用通义千问API
      const result = await generateContentWithQwen(
        imageUri,
        options.scene,
        options.style
      );
      
      onStepUpdate(3, 'completed', '文案生成完成');
      
      // 步骤4: 风格优化 - 调整语气和表达
      onStepUpdate(4, 'running', '优化文案风格...');
      await this._delay(600);
      onStepUpdate(4, 'completed', '优化完成');
      
      return result;
      
    } catch (error) {
      console.error('真实工作流执行失败:', error);
      
      // 如果API调用失败，降级到Mock模式
      console.warn('API调用失败，降级使用Mock数据');
      return this._mockWorkflow(options, onStepUpdate);
    }
  }

  /**
   * 延迟工具函数
   */
  _delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// 导出单例
export const agentService = new AgentService();
