import React from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import EmptyState from '@/components/EmptyState';
import styles from './index.module.scss';

const BookingHistoryPage: React.FC = () => {
  return (
    <ScrollView className={styles.container} scrollY>
      <EmptyState
        icon="📋"
        title="预订记录"
        description="查看所有历史预订记录，包括进行中、待处理和已完成的预订"
      />
    </ScrollView>
  );
};

export default BookingHistoryPage;
