import React from 'react';
import { View, Text } from '@tarojs/components';
import classnames from 'classnames';
import styles from './index.module.scss';

interface StatusBadgeProps {
  status: 'available' | 'occupied' | 'booked' | 'maintenance' | 'confirmed' | 'paid' | 'checked_in' | 'completed' | 'cancelled' | 'expired' | 'active' | 'overdue' | 'pending';
  text: string;
  size?: 'small' | 'medium';
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status, text, size = 'medium' }) => {
  return (
    <View className={classnames(styles.badge, styles[status], styles[size])}>
      <Text className={styles.text}>{text}</Text>
    </View>
  );
};

export default StatusBadge;
