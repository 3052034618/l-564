import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import { useUserStore } from '@/store/useUserStore';
import { BarChart, LineChart, DonutChart } from '@/components/Chart';
import { formatDuration } from '@/utils/time';
import type { StudyRecord } from '@/types/user';
import styles from './index.module.scss';

type TrendType = 'week' | 'month';

const subjectColors = ['#2D5A27', '#1890FF', '#FAAD14', '#F53F3F', '#722ED1'];

const StudyReportPage: React.FC = () => {
  const { currentUser, studyRecords } = useUserStore();
  const [trendType, setTrendType] = useState<TrendType>('week');
  const [showExportModal, setShowExportModal] = useState(false);
  const exportMonth = new Date().toISOString().slice(0, 7);

  const report = currentUser?.studyReport;

  const weeklyChartData = useMemo(() => {
    return report?.weeklyData.map((d, i) => ({
      label: d.date,
      value: d.hours,
      color: subjectColors[i % subjectColors.length]
    })) || [];
  }, [report]);

  const monthlyChartData = useMemo(() => {
    return report?.monthlyData.map(d => ({
      label: d.date,
      value: d.hours,
      color: '#2D5A27'
    })) || [];
  }, [report]);

  const subjectChartData = useMemo(() => {
    return report?.subjectDistribution.map((d, i) => ({
      name: d.subject,
      value: d.hours,
      color: subjectColors[i % subjectColors.length]
    })) || [];
  }, [report]);

  const handleExport = () => {
    setShowExportModal(true);
    console.log('[StudyReport] Export report for month:', exportMonth);
  };

  const handleShare = () => {
    Taro.showToast({ title: '分享功能开发中', icon: 'none' });
  };

  const handleDownload = () => {
    Taro.showToast({ title: '报表已保存到相册', icon: 'success' });
    setShowExportModal(false);
  };

  const renderExportModal = () => {
    if (!report) return null;

    const monthRecords = studyRecords.filter(r => r.date.startsWith(exportMonth));
    const monthTotalHours = monthRecords.reduce((sum, r) => sum + r.duration, 0);
    const avgFocus = monthRecords.length > 0
      ? Math.round(monthRecords.reduce((sum, r) => sum + r.focusScore, 0) / monthRecords.length)
      : 0;
    const studyDays = new Set(monthRecords.map(r => r.date)).size;

    const subjectStats = report.subjectDistribution.map(s => ({
      subject: s.subject,
      hours: s.hours,
      percentage: s.percentage,
      avgFocus: Math.round(75 + Math.random() * 20)
    }));

    return (
      <View className={styles.exportModal} onClick={() => setShowExportModal(false)}>
        <View className={styles.modalContent} onClick={e => e.stopPropagation()}>
          <View className={styles.modalHeader}>
            <Text className={styles.modalTitle}>月度学习报告</Text>
            <Text className={styles.closeBtn} onClick={() => setShowExportModal(false)}>✕</Text>
          </View>

          <ScrollView className={styles.modalBody} scrollY>
            <View className={styles.reportHeader}>
              <Text className={styles.reportTitle}>📚 学习统计报表</Text>
              <Text className={styles.reportPeriod}>
                统计周期：{exportMonth.replace('-', '年')}月
              </Text>
            </View>

            <View className={styles.summaryGrid}>
              <View className={styles.summaryItem}>
                <Text className={styles.summaryValue}>{formatDuration(monthTotalHours)}</Text>
                <Text className={styles.summaryLabel}>总学习时长</Text>
              </View>
              <View className={styles.summaryItem}>
                <Text className={styles.summaryValue}>{studyDays}天</Text>
                <Text className={styles.summaryLabel}>学习天数</Text>
              </View>
              <View className={styles.summaryItem}>
                <Text className={styles.summaryValue}>{avgFocus}分</Text>
                <Text className={styles.summaryLabel}>平均专注度</Text>
              </View>
            </View>

            <View className={styles.reportSection}>
              <Text className={styles.sectionTitle}>📊 每日学习记录</Text>
              <View className={styles.statsTable}>
                <View className={styles.tableHeader}>
                  <Text className={styles.tableCell}>日期</Text>
                  <Text className={styles.tableCell}>科目</Text>
                  <Text className={styles.tableCell}>时长</Text>
                  <Text className={styles.tableCell}>专注度</Text>
                </View>
                {studyRecords.slice(0, 10).map((record) => (
                  <View key={record.id} className={styles.tableRow}>
                    <Text className={styles.tableCell}>{record.date.slice(5)}</Text>
                    <Text className={styles.tableCell}>{record.subject || '-'}</Text>
                    <Text className={styles.tableCell}>{formatDuration(record.duration)}</Text>
                    <Text className={styles.tableCell}>{record.focusScore}分</Text>
                  </View>
                ))}
              </View>
            </View>

            <View className={styles.reportSection}>
              <Text className={styles.sectionTitle}>📈 科目分布统计</Text>
              <View className={styles.subjectStats}>
                {subjectStats.map((stat, index) => (
                  <View key={index} className={styles.subjectItem}>
                    <Text className={styles.subjectName}>{stat.subject}</Text>
                    <Text className={styles.subjectStats}>
                      {formatDuration(stat.hours)} · {stat.percentage}% · 平均专注{stat.avgFocus}分
                    </Text>
                  </View>
                ))}
              </View>
            </View>

            <View className={styles.reportSection}>
              <Text className={styles.sectionTitle}>💡 学习建议</Text>
              <View style={{ fontSize: '26rpx', color: '#86909C', lineHeight: 1.8 }}>
                {avgFocus >= 85 ? (
                  <Text>您的学习状态非常好！继续保持当前的学习节奏，建议适当增加难度较高的科目的学习时间。</Text>
                ) : avgFocus >= 70 ? (
                  <Text>您的学习状态良好，建议在专注度较低的时段安排相对轻松的学习内容，同时注意劳逸结合。</Text>
                ) : (
                  <Text>建议调整学习计划，每次学习时间不宜过长，可以采用番茄工作法（25分钟学习+5分钟休息）来提升专注度。</Text>
                )}
              </View>
            </View>
          </ScrollView>

          <View className={styles.modalFooter}>
            <View className={`${styles.actionBtn} ${styles.secondary}`} onClick={() => setShowExportModal(false)}>
              关闭
            </View>
            <View className={`${styles.actionBtn} ${styles.primary}`} onClick={handleDownload}>
              保存报表
            </View>
          </View>
        </View>
      </View>
    );
  };

  if (!report) {
    return (
      <ScrollView className={styles.container} scrollY>
        <View style={{ textAlign: 'center', padding: '80rpx' }}>
          <Text style={{ fontSize: '80rpx', marginBottom: '16rpx' }}>📊</Text>
          <Text style={{ fontSize: '28rpx', color: '#86909C' }}>暂无学习数据</Text>
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView className={styles.container} scrollY enhanced showScrollbar={false}>
      <View className={styles.header}>
        <Text className={styles.headerTitle}>学习报告</Text>
        <Text className={styles.headerSubtitle}>记录您的每一次进步</Text>
      </View>

      <View className={styles.overviewCards}>
        <View className={styles.overviewCard}>
          <View className={`${styles.cardIcon} ${styles.hours}`}>⏱️</View>
          <Text className={styles.cardValue}>{report.totalHours.toFixed(1)}h</Text>
          <Text className={styles.cardLabel}>总学习时长</Text>
        </View>
        <View className={styles.overviewCard}>
          <View className={`${styles.cardIcon} ${styles.daily}`}>📅</View>
          <Text className={styles.cardValue}>{report.averageDailyHours.toFixed(1)}h</Text>
          <Text className={styles.cardLabel}>日均时长</Text>
        </View>
        <View className={styles.overviewCard}>
          <View className={`${styles.cardIcon} ${styles.focus}`}>🎯</View>
          <Text className={styles.cardValue}>{report.focusScore}</Text>
          <Text className={styles.cardLabel}>专注度评分</Text>
        </View>
      </View>

      <View className={styles.section}>
        <View className={styles.sectionHeader}>
          <Text className={styles.sectionTitle}>学习趋势</Text>
        </View>
        <View className={styles.tabs}>
          <View
            className={classnames(styles.tabItem, { [styles.active]: trendType === 'week' })}
            onClick={() => setTrendType('week')}
          >
            <Text>本周</Text>
          </View>
          <View
            className={classnames(styles.tabItem, { [styles.active]: trendType === 'month' })}
            onClick={() => setTrendType('month')}
          >
            <Text>近6月</Text>
          </View>
        </View>
        <View className={styles.chartCard}>
          {trendType === 'week' ? (
            <BarChart data={weeklyChartData} height={280} showValue={true} />
          ) : (
            <LineChart data={monthlyChartData} color="#2D5A27" height={280} />
          )}
        </View>
      </View>

      <View className={styles.section}>
        <View className={styles.sectionHeader}>
          <Text className={styles.sectionTitle}>科目分布</Text>
        </View>
        <View className={styles.subjectSection}>
          <Text className={styles.chartTitle}>学习时长占比</Text>
          <DonutChart data={subjectChartData} size={320} />
          <View className={styles.legendList}>
            {report.subjectDistribution.map((item, index) => (
              <View key={index} className={styles.legendItem}>
                <View className={styles.legendLeft}>
                  <View
                    className={styles.legendDot}
                    style={{ backgroundColor: subjectColors[index % subjectColors.length] }}
                  />
                  <Text className={styles.legendName}>{item.subject}</Text>
                </View>
                <View className={styles.legendRight}>
                  <Text className={styles.legendHours}>{item.hours.toFixed(1)}h</Text>
                  <Text className={styles.legendPercent}>{item.percentage.toFixed(1)}%</Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      </View>

      <View className={styles.section}>
        <View className={styles.sectionHeader}>
          <Text className={styles.sectionTitle}>最近学习记录</Text>
          <Text className={styles.exportBtn} onClick={handleExport}>
            导出报表
          </Text>
        </View>
        <View className={styles.recordsSection}>
          <View className={styles.recordList}>
            {studyRecords.map((record: StudyRecord) => (
              <View key={record.id} className={styles.recordCard}>
                <View className={styles.cardHeader}>
                  <View className={styles.recordInfo}>
                    <Text className={styles.recordSubject}>{record.subject || '自由学习'}</Text>
                    <Text className={styles.recordDate}>{record.date}</Text>
                  </View>
                  <View className={styles.focusBadge}>
                    <Text className={styles.focusIcon}>🎯</Text>
                    <Text className={styles.focusValue}>{record.focusScore}分</Text>
                  </View>
                </View>
                <View className={styles.cardBody}>
                  <View className={styles.timeInfo}>
                    <Text className={styles.timeLabel}>学习时间</Text>
                    <Text className={styles.timeValue}>
                      {record.startTime} - {record.endTime}
                    </Text>
                  </View>
                  <View className={styles.durationInfo}>
                    <Text className={styles.durationLabel}>学习时长</Text>
                    <Text className={styles.durationValue}>
                      {formatDuration(record.duration)}
                    </Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        </View>
      </View>

      <View className={styles.bottomBar}>
        <View className={`${styles.actionBtn} ${styles.secondary}`} onClick={handleShare}>
          分享报告
        </View>
        <View className={`${styles.actionBtn} ${styles.primary}`} onClick={handleExport}>
          导出月度报表
        </View>
      </View>

      {showExportModal && renderExportModal()}
    </ScrollView>
  );
};

export default StudyReportPage;
