import React, { useState, useCallback, useMemo } from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import { usePullDownRefresh } from '@tarojs/taro';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import { useAdminStore } from '@/store/useAdminStore';
import { useUserStore } from '@/store/useUserStore';
import HeatMap from '@/components/HeatMap';
import { LineChart, DonutChart } from '@/components/Chart';
import { formatPrice } from '@/utils/price';
import styles from './index.module.scss';

const AdminPage: React.FC = () => {
  const {
    stats,
    zoneUsage,
    pricingSuggestions,
    selectedDayOfWeek,
    revenueRange,
    setDayOfWeek,
    setRevenueRange,
    getHeatMapByDay,
    getRevenueByDays,
    applyPricingSuggestion,
    fetchDashboardData
  } = useAdminStore();
  
  const { currentUser } = useUserStore();
  const [refreshing, setRefreshing] = useState(false);

  usePullDownRefresh(async () => {
    try {
      await fetchDashboardData();
      console.log('[AdminPage] Pull down refresh completed');
    } catch (error) {
      console.error('[AdminPage] Refresh failed:', error);
    } finally {
      Taro.stopPullDownRefresh();
    }
  });

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await fetchDashboardData();
      console.log('[AdminPage] Refresh completed');
    } catch (error) {
      console.error('[AdminPage] Refresh failed:', error);
    } finally {
      setRefreshing(false);
    }
  }, [fetchDashboardData]);

  const handleApplySuggestion = async (suggestionId: string) => {
    try {
      const success = await applyPricingSuggestion(suggestionId);
      if (success) {
        Taro.showToast({ title: '已应用定价策略', icon: 'success' });
      }
    } catch (error) {
      console.error('[AdminPage] Apply suggestion failed:', error);
      Taro.showToast({ title: '操作失败', icon: 'error' });
    }
  };

  const handleIgnoreSuggestion = (suggestionId: string) => {
    useAdminStore.setState(state => ({
      pricingSuggestions: state.pricingSuggestions.filter(s => s.id !== suggestionId)
    }));
    Taro.showToast({ title: '已忽略', icon: 'none' });
  };

  const dayNames = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
  
  const heatMapData = useMemo(() => {
    const dayData = getHeatMapByDay(selectedDayOfWeek);
    return dayData.map(d => ({
      zoneId: `hour-${d.hour}`,
      hour: d.hour,
      occupancyRate: d.usageRate
    }));
  }, [selectedDayOfWeek, getHeatMapByDay]);

  const zoneNameMap = useMemo(() => {
    return heatMapData.reduce((acc, d) => {
      acc[d.zoneId] = `${String(d.hour).padStart(2, '0')}:00`;
      return acc;
    }, {} as Record<string, string>);
  }, [heatMapData]);

  const revenueData = useMemo(() => {
    const days = revenueRange === 'week' ? 7 : 30;
    const data = getRevenueByDays(days);
    return data.map(d => ({
      label: d.date,
      value: d.amount
    }));
  }, [revenueRange, getRevenueByDays]);

  const revenueBreakdown = useMemo(() => {
    const days = revenueRange === 'week' ? 7 : 30;
    const data = getRevenueByDays(days);
    const totalSeat = data.reduce((sum, d) => sum + d.seatRevenue, 0);
    const totalLocker = data.reduce((sum, d) => sum + d.lockerRevenue, 0);
    const totalMembership = data.reduce((sum, d) => sum + d.membershipRevenue, 0);
    return [
      { name: '座位收入', value: totalSeat, color: '#2D5A27' },
      { name: '储物柜收入', value: totalLocker, color: '#1890FF' },
      { name: '会员收入', value: totalMembership, color: '#FAAD14' }
    ];
  }, [revenueRange, getRevenueByDays]);

  const getTrendIcon = (trend: 'up' | 'down' | 'stable') => {
    switch (trend) {
      case 'up': return '📈';
      case 'down': return '📉';
      case 'stable': return '➡️';
    }
  };

  const getPricingTypeName = (type: 'peak' | 'off_peak' | 'promotion') => {
    switch (type) {
      case 'peak': return '高峰调价';
      case 'off_peak': return '低谷促销';
      case 'promotion': return '营销活动';
    }
  };

  if (currentUser?.role !== 'admin') {
    return (
      <View className={styles.container} style={{ padding: '48rpx', textAlign: 'center' }}>
        <Text style={{ fontSize: '32rpx', color: '#86909C' }}>您没有管理员权限</Text>
      </View>
    );
  }

  return (
    <ScrollView
      className={styles.container}
      scrollY
      enhanced
      showScrollbar={false}
    >
        <View className={styles.header}>
          <Text className={styles.headerTitle}>管理看板</Text>
          <Text className={styles.headerSubtitle}>实时监控运营数据</Text>
        </View>

        <View className={styles.statsGrid}>
          <View className={styles.statCard}>
            <View className={`${styles.statIcon} ${styles.revenue}`}>💰</View>
            <Text className={styles.statValue}>{formatPrice(stats.todayRevenue)}</Text>
            <Text className={styles.statLabel}>今日收入</Text>
            <View className={styles.statTrend}>
              <Text className={styles.trendIcon}>📈</Text>
              <Text className={styles.trendText}>+12.5%</Text>
            </View>
          </View>
          <View className={styles.statCard}>
            <View className={`${styles.statIcon} ${styles.bookings}`}>📅</View>
            <Text className={styles.statValue}>{stats.todayBookings}</Text>
            <Text className={styles.statLabel}>今日预订</Text>
            <View className={styles.statTrend}>
              <Text className={styles.trendIcon}>📈</Text>
              <Text className={styles.trendText}>+8.3%</Text>
            </View>
          </View>
          <View className={styles.statCard}>
            <View className={`${styles.statIcon} ${styles.usage}`}>📊</View>
            <Text className={styles.statValue}>{stats.averageUsageRate}%</Text>
            <Text className={styles.statLabel}>平均使用率</Text>
            <View className={styles.statTrend}>
              <Text className={styles.trendIcon}>📉</Text>
              <Text className={`${styles.trendText} ${styles.down}`}>-2.1%</Text>
            </View>
          </View>
          <View className={styles.statCard}>
            <View className={`${styles.statIcon} ${styles.members}`}>👥</View>
            <Text className={styles.statValue}>{stats.newMembers}</Text>
            <Text className={styles.statLabel}>新增会员</Text>
            <View className={styles.statTrend}>
              <Text className={styles.trendIcon}>📈</Text>
              <Text className={styles.trendText}>+33.3%</Text>
            </View>
          </View>
        </View>

        <View className={styles.section}>
          <View className={styles.sectionHeader}>
            <Text className={styles.sectionTitle}>区域使用率</Text>
          </View>

          <View className={styles.zoneList}>
            {zoneUsage.map(zone => (
              <View key={zone.zoneId} className={styles.zoneItem}>
                <View className={styles.zoneInfo}>
                  <Text className={styles.zoneName}>
                    {zone.zoneName}
                    <Text className={styles.zoneFloor}>{zone.floorName}</Text>
                  </Text>
                  <Text className={styles.zoneSeats}>
                    {zone.occupiedSeats}/{zone.totalSeats} 个座位
                  </Text>
                </View>
                <View className={styles.zoneUsage}>
                  <Text className={styles.usageValue}>
                    {zone.usageRate}%
                    <Text className={`${styles.trendIcon} ${styles[zone.trend]}`}>
                      {getTrendIcon(zone.trend)}
                    </Text>
                  </Text>
                  <View className={styles.usageBar}>
                    <View
                      className={styles.usageFill}
                      style={{ width: `${zone.usageRate}%` }}
                    />
                  </View>
                </View>
              </View>
            ))}
          </View>
        </View>

        <View className={styles.section}>
          <View className={styles.sectionHeader}>
            <Text className={styles.sectionTitle}>时段热度</Text>
          </View>

          <View className={styles.heatMapSection}>
            <View className={styles.dayTabs}>
              {dayNames.map((name, index) => (
                <View
                  key={index}
                  className={classnames(styles.dayTab, { [styles.active]: selectedDayOfWeek === index + 1 })}
                  onClick={() => setDayOfWeek(index + 1)}
                >
                  {name}
                </View>
              ))}
            </View>
            <Text className={styles.heatMapTitle}>
              {dayNames[selectedDayOfWeek - 1]}各时段使用率
            </Text>
            <HeatMap
              data={heatMapData}
              zoneNameMap={zoneNameMap}
              startHour={6}
              endHour={23}
            />
          </View>
        </View>

        <View className={styles.section}>
          <View className={styles.sectionHeader}>
            <Text className={styles.sectionTitle}>收入趋势</Text>
            <View className={styles.filterTabs}>
              <View
                className={classnames(styles.filterTab, { [styles.active]: revenueRange === 'week' })}
                onClick={() => setRevenueRange('week')}
              >
                近7天
              </View>
              <View
                className={classnames(styles.filterTab, { [styles.active]: revenueRange === 'month' })}
                onClick={() => setRevenueRange('month')}
              >
                近30天
              </View>
            </View>
          </View>

          <View className={styles.revenueSection}>
            <Text className={styles.chartTitle}>收入走势（元）</Text>
            <LineChart data={revenueData} color="#2D5A27" height={280} />
            
            <View className={styles.revenueBreakdown}>
              {revenueBreakdown.map((item, index) => (
                <View key={index} className={styles.breakdownItem}>
                  <View className={`${styles.breakdownDot} ${index === 0 ? 'seat' : index === 1 ? 'locker' : 'membership'}`} />
                  <Text className={styles.breakdownValue}>{formatPrice(item.value)}</Text>
                  <Text className={styles.breakdownLabel}>{item.name}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        <View className={styles.section}>
          <View className={styles.sectionHeader}>
            <Text className={styles.sectionTitle}>收入构成</Text>
          </View>

          <View className={styles.revenueSection}>
            <DonutChart data={revenueBreakdown} size={320} />
          </View>
        </View>

        <View className={styles.section}>
          <View className={styles.sectionHeader}>
            <Text className={styles.sectionTitle}>智能定价建议</Text>
            <Text style={{ fontSize: '24rpx', color: '#86909C' }}>
              共 {pricingSuggestions.length} 条
            </Text>
          </View>

          <View className={styles.pricingSection}>
            <View className={styles.pricingList}>
              {pricingSuggestions.map(suggestion => (
                <View key={suggestion.id} className={styles.pricingCard}>
                  <View className={styles.cardHeader}>
                    <Text className={styles.pricingTitle}>{suggestion.title}</Text>
                    <View className={`${styles.pricingType} ${styles[suggestion.type]}`}>
                      {getPricingTypeName(suggestion.type)}
                    </View>
                  </View>
                  <Text className={styles.pricingDesc}>{suggestion.description}</Text>
                  
                  <View className={styles.pricingInfo}>
                    <View className={styles.infoItem}>
                      <Text className={styles.infoLabel}>原价</Text>
                      <Text className={`${styles.infoValue} ${styles.original}`}>
                        {formatPrice(suggestion.originalPrice)}/h
                      </Text>
                    </View>
                    <Text className={styles.priceArrow}>→</Text>
                    <View className={styles.infoItem}>
                      <Text className={styles.infoLabel}>建议价</Text>
                      <Text className={`${styles.infoValue} ${styles.suggested}`}>
                        {formatPrice(suggestion.suggestedPrice)}/h
                      </Text>
                    </View>
                  </View>

                  <Text className={styles.pricingImpact}>
                    <Text className={styles.impactIcon}>💡</Text>
                    {suggestion.expectedImpact}
                  </Text>

                  <View className={styles.pricingActions}>
                    <View
                      className={`${styles.actionBtn} ${styles.ignore}`}
                      onClick={() => handleIgnoreSuggestion(suggestion.id)}
                    >
                      忽略
                    </View>
                    <View
                      className={`${styles.actionBtn} ${styles.apply}`}
                      onClick={() => handleApplySuggestion(suggestion.id)}
                    >
                      应用
                    </View>
                  </View>
                </View>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>
  );
};

export default AdminPage;
