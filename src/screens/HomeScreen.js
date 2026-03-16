import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image
} from 'react-native';

// 模拟今日灵感数据
const TODAY_INSPIRATIONS = [
  {
    id: 1,
    title: '🌸 春日限定 | 樱花拍照攻略',
    summary: '3个出片机位+滤镜参数，朋友圈获赞秘籍',
    hot: 98,
    tags: ['#樱花季', '#拍照技巧']
  },
  {
    id: 2,
    title: '🍜 本地人私藏的苍蝇馆子',
    summary: '人均30吃撑，只有老饕才知道的宝藏店',
    hot: 95,
    tags: ['#美食探店', '#性价比']
  },
  {
    id: 3,
    title: '✈️ 错峰出游｜3月最值得去的5个小众地',
    summary: '避开人潮，享受真正的慢旅行',
    hot: 92,
    tags: ['#旅行攻略', '#小众目的地']
  }
];

/**
 * 首页 - 展示今日灵感和创作入口
 */
export default function HomeScreen({ navigation }) {
  return (
    <ScrollView style={styles.container}>
      {/* 欢迎区域 */}
      <View style={styles.header}>
        <Text style={styles.greeting}>早上好 👋</Text>
        <Text style={styles.subtitle}>今天想分享点什么？</Text>
      </View>

      {/* 今日灵感区域 */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>💡 今日灵感</Text>
          <Text style={styles.sectionSub}>来自AI Agent的推荐</Text>
        </View>

        {TODAY_INSPIRATIONS.map(item => (
          <View key={item.id} style={styles.inspirationCard}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>{item.title}</Text>
              <View style={styles.hotBadge}>
                <Text style={styles.hotText}>🔥 {item.hot}</Text>
              </View>
            </View>
            <Text style={styles.cardSummary}>{item.summary}</Text>
            <View style={styles.tagRow}>
              {item.tags.map((tag, idx) => (
                <Text key={idx} style={styles.tag}>{tag}</Text>
              ))}
            </View>
          </View>
        ))}
      </View>

      {/* 快捷操作 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🚀 快速创作</Text>

        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => navigation.navigate('Camera')}
        >
          <Text style={styles.buttonIcon}>📸</Text>
          <View style={styles.buttonTextContainer}>
            <Text style={styles.buttonTitle}>拍照/选图创作</Text>
            <Text style={styles.buttonDesc}>上传照片，AI自动生成笔记</Text>
          </View>
          <Text style={styles.arrow}>→</Text>
        </TouchableOpacity>

        <View style={styles.secondaryButtons}>
          <TouchableOpacity
            onPress={() => {
              console.log('文字创作')
            }}
            style={styles.secondaryButton}>
            <Text style={styles.secondaryIcon}>📝</Text>
            <Text style={styles.secondaryText}>文字创作</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.secondaryButton}>
            <Text style={styles.secondaryIcon}>📋</Text>
            <Text style={styles.secondaryText}>历史记录</Text>
          </TouchableOpacity>
        </View>

        {/* API配置入口 */}
        <TouchableOpacity 
          style={styles.configButton}
          onPress={() => navigation.navigate('ApiConfig')}
        >
          <Text style={styles.configIcon}>🔑</Text>
          <View style={styles.configTextContainer}>
            <Text style={styles.configTitle}>API配置</Text>
            <Text style={styles.configDesc}>配置阿里云API Key使用真实AI</Text>
          </View>
          <Text style={styles.configArrow}>→</Text>
        </TouchableOpacity>
      </View>

      {/* 底部提示 */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          🤖 每天9:00自动推送创作灵感
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#fff',
    padding: 24,
    paddingTop: 40,
  },
  greeting: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginTop: 8,
  },
  section: {
    marginTop: 16,
    padding: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  sectionSub: {
    fontSize: 12,
    color: '#999',
  },
  inspirationCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  hotBadge: {
    backgroundColor: '#fff2f0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  hotText: {
    fontSize: 12,
    color: '#ff4d4f',
  },
  cardSummary: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
    lineHeight: 20,
  },
  tagRow: {
    flexDirection: 'row',
    marginTop: 12,
    gap: 8,
  },
  tag: {
    fontSize: 12,
    color: '#1890ff',
    backgroundColor: '#e6f7ff',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  primaryButton: {
    backgroundColor: '#1890ff',
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  buttonIcon: {
    fontSize: 32,
    marginRight: 16,
  },
  buttonTextContainer: {
    flex: 1,
  },
  buttonTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  buttonDesc: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 4,
  },
  arrow: {
    fontSize: 24,
    color: '#fff',
  },
  secondaryButtons: {
    flexDirection: 'row',
    marginTop: 12,
    gap: 12,
  },
  secondaryButton: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  secondaryIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  secondaryText: {
    fontSize: 14,
    color: '#666',
  },
  configButton: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e8e8e8',
  },
  configIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  configTextContainer: {
    flex: 1,
  },
  configTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
  },
  configDesc: {
    fontSize: 13,
    color: '#999',
    marginTop: 2,
  },
  configArrow: {
    fontSize: 20,
    color: '#ccc',
  },
  footer: {
    padding: 24,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: '#999',
  },
});
