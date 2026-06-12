import React from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import EmptyState from '@/components/EmptyState';
import styles from './index.module.scss';

const SeatSelectPage: React.FC = () => {
  return (
    <ScrollView className={styles.container} scrollY>
      <EmptyState
        icon="🪑"
        title="座位选择"
        description="选择您喜欢的座位进行预订，支持按区域、楼层筛选"
      />
    </ScrollView>
  );
};

export default SeatSelectPage;
