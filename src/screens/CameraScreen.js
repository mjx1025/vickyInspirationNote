import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  Image,
  Alert
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';

/**
 * 拍照/选图页面
 * 支持拍照或从相册选择图片
 */
export default function CameraScreen({ navigation }) {
  const [selectedImage, setSelectedImage] = useState(null);

  // 请求权限并拍照
  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('需要相机权限', '请在设置中开启相机权限');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      setSelectedImage(result.assets[0].uri);
    }
  };

  // 从相册选择
  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('需要相册权限', '请在设置中开启相册权限');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      setSelectedImage(result.assets[0].uri);
    }
  };

  // 确认并开始生成
  const confirmImage = () => {
    if (selectedImage) {
      navigation.navigate('Result', { imageUri: selectedImage });
    }
  };

  // 重新选择
  const resetImage = () => {
    setSelectedImage(null);
  };

  // 如果已选图片，显示预览
  if (selectedImage) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>图片预览</Text>
        
        <Image source={{ uri: selectedImage }} style={styles.preview} />
        
        <View style={styles.buttonGroup}>
          <TouchableOpacity style={styles.secondaryBtn} onPress={resetImage}>
            <Text style={styles.secondaryBtnText}>重新选择</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.primaryBtn} onPress={confirmImage}>
            <Text style={styles.primaryBtnText}>✨ 开始创作</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // 未选图片，显示选择界面
  return (
    <View style={styles.container}>
      <Text style={styles.title}>选择图片</Text>
      <Text style={styles.subtitle}>上传照片，AI帮你写种草笔记</Text>

      <View style={styles.optionsContainer}>
        {/* 拍照选项 */}
        <TouchableOpacity style={styles.optionCard} onPress={takePhoto}>
          <View style={styles.iconCircle}>
            <Text style={styles.icon}>📷</Text>
          </View>
          <Text style={styles.optionTitle}>拍照</Text>
          <Text style={styles.optionDesc}>立即拍摄新照片</Text>
        </TouchableOpacity>

        {/* 分割线 */}
        <View style={styles.divider}>
          <View style={styles.line} />
          <Text style={styles.orText}>或</Text>
          <View style={styles.line} />
        </View>

        {/* 相册选项 */}
        <TouchableOpacity style={styles.optionCard} onPress={pickImage}>
          <View style={styles.iconCircle}>
            <Text style={styles.icon}>🖼️</Text>
          </View>
          <Text style={styles.optionTitle}>从相册选择</Text>
          <Text style={styles.optionDesc}>选择已有照片</Text>
        </TouchableOpacity>
      </View>

      {/* 提示 */}
      <View style={styles.tips}>
        <Text style={styles.tipsTitle}>💡 小贴士：</Text>
        <Text style={styles.tipsText}>• 选择清晰、光线好的照片效果更好</Text>
        <Text style={styles.tipsText}>• 支持美食、旅行、穿搭等多种场景</Text>
        <Text style={styles.tipsText}>• AI会自动识别图片内容并生成文案</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 20,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginTop: 8,
    marginBottom: 32,
  },
  optionsContainer: {
    gap: 24,
  },
  optionCard: {
    backgroundColor: '#f8f8f8',
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#e8e8e8',
    borderStyle: 'dashed',
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#e6f7ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  icon: {
    fontSize: 28,
  },
  optionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  optionDesc: {
    fontSize: 14,
    color: '#999',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: '#e0e0e0',
  },
  orText: {
    marginHorizontal: 16,
    color: '#999',
    fontSize: 14,
  },
  tips: {
    marginTop: 32,
    padding: 16,
    backgroundColor: '#f6ffed',
    borderRadius: 12,
  },
  tipsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#52c41a',
    marginBottom: 8,
  },
  tipsText: {
    fontSize: 13,
    color: '#666',
    lineHeight: 20,
  },
  preview: {
    width: '100%',
    height: 400,
    borderRadius: 16,
    marginVertical: 24,
    resizeMode: 'cover',
  },
  buttonGroup: {
    flexDirection: 'row',
    gap: 12,
  },
  primaryBtn: {
    flex: 1,
    backgroundColor: '#1890ff',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  primaryBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryBtn: {
    flex: 1,
    backgroundColor: '#f0f0f0',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  secondaryBtnText: {
    color: '#666',
    fontSize: 16,
  },
});
