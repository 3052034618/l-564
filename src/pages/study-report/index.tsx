import React from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import EmptyState from '@/components/EmptyState';
import styles from './index.module.scss';

const StudyReportPage: React.FC = () => {
  return (
    <ScrollView className={styles.container} scrollY>
      <EmptyState
        icon="📊"
        title="学习报告"
        description="查看您的学习数据分析，包括总时长、日均时长、专注度评分和月度统计报表"
      />
    </ScrollView>
  );
};

export default StudyReportPage;
