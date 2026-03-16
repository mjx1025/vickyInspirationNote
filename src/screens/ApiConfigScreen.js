import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TextInput,
  TouchableOpacity,
  Alert,
  Linking,
  ActivityIndicator
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { setApiKey, testApiConnection, isApiKeyConfigured } from '../services/QwenService';
import { agentService } from '../services/AgentService';

const API_KEY_STORAGE_KEY = '@qwen_api_key';

/**
 * API配置页面
 * 用于设置阿里云百炼平台的API Key
 */
export default function ApiConfigScreen({ navigation }) {
  const [apiKey, setApiKeyState] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [isConfigured, setIsConfigured] = useState(false);

  // 页面加载时读取已保存的API Key
  useEffect(() => {
    loadApiKey();
  }, []);

  /**
   * 从本地存储读取API Key
   */
  const loadApiKey = async () => {
    try {
      const savedKey = await AsyncStorage.getItem(API_KEY_STORAGE_KEY);
      if (savedKey) {
        setApiKeyState(savedKey);
        setApiKey(savedKey); // 设置到服务层
        setIsConfigured(true);
      }
    } catch (error) {
      console.error('读取API Key失败:', error);
    }
  };

  /**
   * 保存API Key
   */
  const saveApiKey = async () => {
    if (!apiKey.trim()) {
      Alert.alert('提示', '请输入API Key');
      return;
    }

    setIsLoading(true);
    
    try {
      // 保存到本地存储
      await AsyncStorage.setItem(API_KEY_STORAGE_KEY, apiKey.trim());
      
      // 设置到服务层
      setApiKey(apiKey.trim());
      
      // 重新初始化Agent服务，切换到真实AI模式
      try {
        agentService.enableRealMode();
      } catch (e) {
        console.log('切换模式提示:', e.message);
      }
      
      setIsConfigured(true);
      Alert.alert('保存成功', 'API Key已保存，现在可以使用AI生成真实文案了！');
    } catch (error) {
      Alert.alert('保存失败', error.message);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * 测试API连接
   */
  const handleTestConnection = async () => {
    if (!apiKey.trim()) {
      Alert.alert('提示', '请先输入API Key');
      return;
    }

    setIsTesting(true);
    setApiKey(apiKey.trim()); // 先设置到服务层
    
    try {
      const isConnected = await testApiConnection();
      
      if (isConnected) {
        Alert.alert('测试成功', 'API连接正常！');
      } else {
        Alert.alert('测试失败', 'API Key无效或网络异常，请检查');
      }
    } catch (error) {
      Alert.alert('测试失败', error.message);
    } finally {
      setIsTesting(false);
    }
  };

  /**
   * 打开阿里云百炼平台
   */
  const openBailianConsole = () => {
    Linking.openURL('https://bailian.console.aliyun.com/');
  };

  /**
   * 清除API Key
   */
  const clearApiKey = async () => {
    Alert.alert(
      '确认清除',
      '清除后将使用Mock数据生成文案，确定吗？',
      [
        { text: '取消', style: 'cancel' },
        { 
          text: '确定', 
          style: 'destructive',
          onPress: async () => {
            await AsyncStorage.removeItem(API_KEY_STORAGE_KEY);
            setApiKeyState('');
            setApiKey('');
            agentService.enableMockMode();
            setIsConfigured(false);
            Alert.alert('已清除', 'API Key已清除，将使用Mock模式');
          }
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🔑 API配置</Text>
      
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>状态</Text>
        <View style={styles.statusRow}>
          <View style={[styles.statusDot, isConfigured ? styles.statusActive : styles.statusInactive]} />
          <Text style={styles.statusText}>
            {isConfigured ? '已配置（使用真实AI）' : '未配置（使用Mock数据）'}
          </Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>阿里云百炼 API Key</Text>
        <Text style={styles.desc}>
          使用通义千问生成真实文案需要配置API Key{'\n'}
          没有？点击下面按钮免费获取
        </Text>
        
        <TextInput
          style={styles.input}
          placeholder="请输入API Key (sk-xxxxxxxx)"
          placeholderTextColor="#999"
          value={apiKey}
          onChangeText={setApiKeyState}
          autoCapitalize="none"
          autoCorrect={false}
          secureTextEntry={true}
        />

        <TouchableOpacity style={styles.linkBtn} onPress={openBailianConsole}>
          <Text style={styles.linkText}>👉 前往阿里云百炼获取API Key</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.buttonGroup}>
        <TouchableOpacity 
          style={[styles.btn, styles.testBtn]} 
          onPress={handleTestConnection}
          disabled={isTesting}
        >
          {isTesting ? (
            <ActivityIndicator size="small" color="#1890ff" />
          ) : (
            <Text style={styles.testBtnText}>🧪 测试连接</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.btn, styles.saveBtn]} 
          onPress={saveApiKey}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.saveBtnText}>💾 保存配置</Text>
          )}
        </TouchableOpacity>
      </View>

      {isConfigured && (
        <TouchableOpacity style={styles.clearBtn} onPress={clearApiKey}>
          <Text style={styles.clearText}>🗑️ 清除API Key（使用Mock模式）</Text>
        </TouchableOpacity>
      )}

      <View style={styles.tipsCard}>
        <Text style={styles.tipsTitle}>💡 使用说明</Text>
        <Text style={styles.tipsText}>1. 前往阿里云百炼平台注册账号</Text>
        <Text style={styles.tipsText}>2. 开通通义千问VL模型服务</Text>
        <Text style={styles.tipsText}>3. 创建API Key并复制到这里</Text>
        <Text style={styles.tipsText}>4. 新用户有免费额度可以测试</Text>
        <Text style={styles.tipsText}>5. 不配置API Key也可以使用，但生成的是预设文案</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  statusActive: {
    backgroundColor: '#52c41a',
  },
  statusInactive: {
    backgroundColor: '#ff4d4f',
  },
  statusText: {
    fontSize: 14,
    color: '#666',
  },
  desc: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    lineHeight: 20,
  },
  input: {
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    padding: 16,
    fontSize: 15,
    color: '#333',
    borderWidth: 1,
    borderColor: '#e8e8e8',
  },
  linkBtn: {
    marginTop: 12,
    padding: 12,
    backgroundColor: '#e6f7ff',
    borderRadius: 8,
  },
  linkText: {
    color: '#1890ff',
    fontSize: 14,
    textAlign: 'center',
  },
  buttonGroup: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  btn: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  testBtn: {
    backgroundColor: '#f0f0f0',
  },
  testBtnText: {
    color: '#666',
    fontSize: 15,
    fontWeight: '600',
  },
  saveBtn: {
    backgroundColor: '#1890ff',
  },
  saveBtnText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  clearBtn: {
    padding: 16,
    alignItems: 'center',
  },
  clearText: {
    color: '#ff4d4f',
    fontSize: 14,
  },
  tipsCard: {
    backgroundColor: '#f6ffed',
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
  },
  tipsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#52c41a',
    marginBottom: 10,
  },
  tipsText: {
    fontSize: 13,
    color: '#666',
    lineHeight: 22,
  },
});
