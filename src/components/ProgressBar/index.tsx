import React from 'react';
import { View, Text } from '@tarojs/components';
import styles from './index.module.scss';

interface ProgressBarProps {
  progress: number;
  color?: string;
  showLabel?: boolean;
  label?: string;
  height?: number;
}

const ProgressBar: React.FC<ProgressBarProps> = ({
  progress,
  color,
  showLabel = true,
  label,
  height = 12
}) => {
  const safeProgress = Math.max(0, Math.min(100, progress));
  
  return (
    <View className={styles.container}>
      {showLabel && (
        <View className={styles.labelRow}>
          <Text className={styles.label}>{label || '进度'}</Text>
          <Text className={styles.percent}>{safeProgress.toFixed(1)}%</Text>
        </View>
      )}
      <View className={styles.track} style={{ height: `${height}rpx` }}>
        <View
          className={styles.fill}
          style={{
            width: `${safeProgress}%`,
            backgroundColor: color || 'var(--color-primary, #2D5A27)',
            height: `${height}rpx`
          }}
        />
      </View>
    </View>
  );
};

export default ProgressBar;
