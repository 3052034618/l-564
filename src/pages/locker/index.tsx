import React from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import EmptyState from '@/components/EmptyState';
import styles from './index.module.scss';

const LockerPage: React.FC = () => {
  return (
    <ScrollView className={styles.container} scrollY>
      <EmptyState
        icon="🔒"
        title="物品寄存"
        description="预约储物柜存放物品，支持扫码开锁和超时自动计费"
      />
    </ScrollView>
  );
};

export default LockerPage;
