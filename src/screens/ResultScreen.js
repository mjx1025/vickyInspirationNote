import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity,
  Image,
  Clipboard,
  Alert,
  ActivityIndicator
} from 'react-native';
import WorkflowSteps from '../components/WorkflowSteps';
import { agentService } from '../services/AgentService';

// 场景和风格配置
const SCENES = [
  { key: 'travel', label: '旅行', icon: '✈️' },
  { key: 'food', label: '美食', icon: '🍜' },
  { key: 'fashion', label: '穿搭', icon: '👗' },
];

const STYLES = [
  { key: '文艺', label: '文艺', desc: '温暖治愈' },
  { key: '幽默', label: '幽默', desc: '轻松有趣' },
  { key: '专业', label: '专业', desc: '干货满满' },
];

/**
 * 结果页 - 展示工作流和生成结果
 */
export default function ResultScreen({ route }) {
  const { imageUri } = route.params;
  
  // 状态管理
  const [currentStep, setCurrentStep] = useState(0);
  const [stepDetail, setStepDetail] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [scene, setScene] = useState('travel');
  const [style, setStyle] = useState('文艺');

  // 页面加载时初始化并生成
  useEffect(() => {
    // 初始化Agent服务
    agentService.init().then(() => {
      generateContent();
    });
  }, []);

  /**
   * 生成内容主流程
   */
  const generateContent = async () => {
    setLoading(true);
    setCurrentStep(1);
    setResult(null);

    try {
      const content = await agentService.executeWorkflow(
        imageUri,
        { scene, style },
        (stepId, status, detail) => {
          setCurrentStep(stepId);
          if (detail) setStepDetail(detail);
        }
      );
      
      setResult(content);
      setCurrentStep(5); // 完成状态
    } catch (error) {
      Alert.alert('生成失败', error.message);
    } finally {
      setLoading(false);
    }
  };

  /**
   * 复制结果到剪贴板
   */
  const copyToClipboard = () => {
    if (!result) return;
    const text = `${result.title}\n\n${result.content}\n\n${result.tags.join(' ')}`;
    Clipboard.setString(text);
    Alert.alert('已复制', '内容已复制到剪贴板，快去分享吧！');
  };

  /**
   * 保存结果（预留）
   */
  const saveResult = () => {
    Alert.alert('保存成功', '笔记已保存到历史记录');
  };

  // 渲染加载状态
  if (loading && !result) {
    return (
      <View style={styles.container}>
        <Image source={{ uri: imageUri }} style={styles.image} />
        <WorkflowSteps currentStep={currentStep} stepDetail={stepDetail} />
        <View style={styles.loadingBox}>
          <ActivityIndicator size="large" color="#1890ff" />
          <Text style={styles.loadingText}>AI正在创作中...</Text>
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* 图片预览 */}
      <Image source={{ uri: imageUri }} style={styles.image} />
      
      {/* 场景选择 */}
      <View style={styles.filterSection}>
        <Text style={styles.filterLabel}>场景</Text>
        <View style={styles.filterRow}>
          {SCENES.map(s => (
            <TouchableOpacity
              key={s.key}
              style={[styles.filterBtn, scene === s.key && styles.filterBtnActive]}
              onPress={() => { setScene(s.key); generateContent(); }}
            >
              <Text style={styles.filterIcon}>{s.icon}</Text>
              <Text style={[styles.filterText, scene === s.key && styles.filterTextActive]}>
                {s.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* 风格选择 */}
      <View style={styles.filterSection}>
        <Text style={styles.filterLabel}>风格</Text>
        <View style={styles.filterRow}>
          {STYLES.map(s => (
            <TouchableOpacity
              key={s.key}
              style={[styles.filterBtn, style === s.key && styles.filterBtnActive]}
              onPress={() => { setStyle(s.key); generateContent(); }}
            >
              <Text style={[styles.filterText, style === s.key && styles.filterTextActive]}>
                {s.label}
              </Text>
              <Text style={styles.filterDesc}>{s.desc}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* 生成结果 */}
      {result && (
        <View style={styles.resultCard}>
          {/* 标题 */}
          <Text style={styles.resultTitle}>{result.title}</Text>
          
          {/* 正文 */}
          <Text style={styles.resultContent}>{result.content}</Text>
          
          {/* 标签 */}
          <View style={styles.tagsContainer}>
            {result.tags.map((tag, idx) => (
              <View key={idx} style={styles.tag}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* 操作按钮 */}
      <View style={styles.actionContainer}>
        <TouchableOpacity style={styles.actionBtn} onPress={generateContent}>
          <Text style={styles.actionIcon}>🔄</Text>
          <Text style={styles.actionText}>重新生成</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={[styles.actionBtn, styles.primaryAction]} onPress={copyToClipboard}>
          <Text style={styles.actionIcon}>📋</Text>
          <Text style={[styles.actionText, styles.primaryActionText]}>复制全文</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.actionBtn} onPress={saveResult}>
          <Text style={styles.actionIcon}>💾</Text>
          <Text style={styles.actionText}>保存</Text>
        </TouchableOpacity>
      </View>

      {/* 底部留白 */}
      <View style={styles.bottomSpace} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  image: {
    width: '100%',
    height: 280,
    resizeMode: 'cover',
  },
  loadingBox: {
    alignItems: 'center',
    marginTop: 40,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  filterSection: {
    backgroundColor: '#fff',
    marginTop: 12,
    padding: 16,
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 10,
  },
  filterBtn: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  filterBtnActive: {
    backgroundColor: '#e6f7ff',
    borderColor: '#1890ff',
  },
  filterIcon: {
    fontSize: 20,
    marginBottom: 4,
  },
  filterText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  filterTextActive: {
    color: '#1890ff',
  },
  filterDesc: {
    fontSize: 11,
    color: '#999',
    marginTop: 2,
  },
  resultCard: {
    backgroundColor: '#fff',
    margin: 12,
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  resultTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    lineHeight: 28,
    marginBottom: 16,
  },
  resultContent: {
    fontSize: 15,
    color: '#444',
    lineHeight: 24,
    marginBottom: 16,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    backgroundColor: '#e6f7ff',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
  },
  tagText: {
    fontSize: 13,
    color: '#1890ff',
  },
  actionContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
  },
  actionBtn: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  primaryAction: {
    backgroundColor: '#1890ff',
  },
  actionIcon: {
    fontSize: 20,
    marginBottom: 4,
  },
  actionText: {
    fontSize: 13,
    color: '#666',
  },
  primaryActionText: {
    color: '#fff',
    fontWeight: '600',
  },
  bottomSpace: {
    height: 40,
  },
});
