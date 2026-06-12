import React from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import EmptyState from '@/components/EmptyState';
import styles from './index.module.scss';

const MembershipPage: React.FC = () => {
  return (
    <ScrollView className={styles.container} scrollY>
      <EmptyState
        icon="👑"
        title="会员中心"
        description="查看会员等级、升级进度和专属权益，普通/银卡/金卡三档会员体系"
      />
    </ScrollView>
  );
};

export default MembershipPage;
