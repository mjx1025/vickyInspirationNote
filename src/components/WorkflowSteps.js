import React from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';

// 工作流步骤定义
const STEPS = [
  { id: 1, name: '意图识别', icon: '🔍', desc: '分析图片内容' },
  { id: 2, name: '素材收集', icon: '📚', desc: '检索优质笔记' },
  { id: 3, name: '文案生成', icon: '✍️', desc: 'AI创作中...' },
  { id: 4, name: '风格优化', icon: '✨', desc: '优化表达' }
];

/**
 * 工作流步骤可视化组件
 * @param {number} currentStep - 当前步骤ID (0表示未开始)
 * @param {string} stepDetail - 当前步骤详情描述
 */
export default function WorkflowSteps({ currentStep, stepDetail }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>AI创作中...</Text>
      
      <View style={styles.stepsContainer}>
        {STEPS.map((step, index) => {
          const status = getStepStatus(step.id, currentStep);
          
          return (
            <View key={step.id} style={styles.stepWrapper}>
              {/* 步骤节点 */}
              <View style={[styles.stepNode, styles[status]]}>
                <Text style={styles.stepIcon}>
                  {status === 'completed' ? '✓' : step.icon}
                </Text>
              </View>
              
              {/* 步骤名称 */}
              <Text style={[styles.stepName, styles[`${status}Text`]]}>
                {step.name}
              </Text>
              
              {/* 当前步骤详情 */}
              {status === 'running' && stepDetail && (
                <Text style={styles.stepDetail}>{stepDetail}</Text>
              )}
              
              {/* 连接线 */}
              {index < STEPS.length - 1 && (
                <View style={[styles.connector, styles[`${status}Connector`]]} />
              )}
            </View>
          );
        })}
      </View>
    </View>
  );
}

/**
 * 获取步骤状态
 */
function getStepStatus(stepId, currentStep) {
  if (stepId < currentStep) return 'completed';
  if (stepId === currentStep) return 'running';
  return 'pending';
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 16,
    margin: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#333',
  },
  stepsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  stepWrapper: {
    alignItems: 'center',
    flex: 1,
  },
  stepNode: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderWidth: 2,
    borderColor: '#e0e0e0',
  },
  stepIcon: {
    fontSize: 20,
  },
  stepName: {
    marginTop: 8,
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
  },
  stepDetail: {
    marginTop: 4,
    fontSize: 10,
    color: '#1890ff',
    textAlign: 'center',
  },
  connector: {
    position: 'absolute',
    top: 22,
    right: -20,
    width: 40,
    height: 2,
    backgroundColor: '#e0e0e0',
  },
  // 状态样式
  running: {
    backgroundColor: '#e6f7ff',
    borderColor: '#1890ff',
    transform: [{ scale: 1.1 }],
  },
  completed: {
    backgroundColor: '#f6ffed',
    borderColor: '#52c41a',
  },
  runningText: {
    color: '#1890ff',
    fontWeight: 'bold',
  },
  completedText: {
    color: '#52c41a',
  },
  completedConnector: {
    backgroundColor: '#52c41a',
  },
});
