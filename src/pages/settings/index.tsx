import React from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import EmptyState from '@/components/EmptyState';
import styles from './index.module.scss';

const SettingsPage: React.FC = () => {
  return (
    <ScrollView className={styles.container} scrollY>
      <EmptyState
        icon="⚙️"
        title="设置"
        description="账户设置、通知管理、隐私设置等"
      />
    </ScrollView>
  );
};

export default SettingsPage;
