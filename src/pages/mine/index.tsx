import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, Image } from '@tarojs/components';
import Taro, { usePullDownRefresh } from '@tarojs/taro';
import { useUserStore } from '@/store/useUserStore';
import { useBookingStore } from '@/store/useBookingStore';
import { BarChart } from '@/components/Chart';
import ProgressBar from '@/components/ProgressBar';
import StatusBadge from '@/components/StatusBadge';
import { getMembershipColor, getMembershipName } from '@/data/membership';
import { formatPrice } from '@/utils/price';
import { calculateUpgradeProgress } from '@/utils/membership';
import styles from './index.module.scss';

const MinePage: React.FC = () => {
  const { currentUser, membership, lockerBookings, fetchStudyRecords, fetchLockers, fetchMembership, unlockLocker } = useUserStore();
  const { bookings } = useBookingStore();
  const [refreshing, setRefreshing] = useState(false);

  usePullDownRefresh(async () => {
    try {
      await Promise.all([fetchStudyRecords(), fetchLockers(), fetchMembership()]);
      console.log('[MinePage] Pull down refresh completed');
    } catch (error) {
      console.error('[MinePage] Refresh failed:', error);
    } finally {
      Taro.stopPullDownRefresh();
    }
  });

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([fetchStudyRecords(), fetchLockers(), fetchMembership()]);
      console.log('[MinePage] Pull down refresh completed');
    } catch (error) {
      console.error('[MinePage] Refresh failed:', error);
    } finally {
      setRefreshing(false);
    }
  }, [fetchStudyRecords, fetchLockers, fetchMembership]);

  const handleViewReport = () => {
    Taro.navigateTo({ url: '/pages/study-report/index' });
  };

  const handleLocker = () => {
    Taro.navigateTo({ url: '/pages/locker/index' });
  };

  const handleMembership = () => {
    Taro.navigateTo({ url: '/pages/membership/index' });
  };

  const handleSettings = () => {
    Taro.navigateTo({ url: '/pages/settings/index' });
  };

  const handleUnlockLocker = async (bookingId: string) => {
    try {
      const success = await unlockLocker(bookingId);
      if (success) {
        Taro.showToast({ title: '开锁成功', icon: 'success' });
      } else {
        Taro.showToast({ title: '开锁失败', icon: 'error' });
      }
    } catch (error) {
      console.error('[MinePage] Unlock locker failed:', error);
      Taro.showToast({ title: '操作失败', icon: 'error' });
    }
  };

  const handleBookLocker = () => {
    Taro.navigateTo({ url: '/pages/locker/index' });
  };

  const handleMenuClick = (menu: string) => {
    switch (menu) {
      case 'history':
        Taro.navigateTo({ url: '/pages/booking-history/index' });
        break;
      case 'payment':
        Taro.showToast({ title: '支付记录', icon: 'none' });
        break;
      case 'help':
        Taro.showToast({ title: '帮助中心', icon: 'none' });
        break;
      case 'about':
        Taro.showToast({ title: '关于我们', icon: 'none' });
        break;
      default:
        break;
    }
  };

  const activeLockerBookings = lockerBookings.filter(b => b.status === 'active');
  const completedBookings = bookings.filter(b => b.status === 'completed').length;
  const upgradeProgress = membership ? calculateUpgradeProgress(membership.currentHours, membership.currentSignInRate, membership.nextLevel) : 0;

  const weeklyChartData = currentUser?.studyReport.weeklyData.map(d => ({
    label: d.date,
    value: d.hours,
    color: '#2D5A27'
  })) || [];

  return (
    <ScrollView
      className={styles.container}
      scrollY
      enhanced
      showScrollbar={false}
    >
        <View className={styles.header}>
          <View className={styles.userInfo}>
            <Image
              className={styles.avatar}
              src={currentUser?.avatar || 'https://picsum.photos/id/64/200/200'}
              mode="aspectFill"
            />
            <View className={styles.info}>
              <Text className={styles.nickname}>
                {currentUser?.nickname || '用户'}
                {currentUser?.role === 'admin' && <Text>👑</Text>}
              </Text>
              <View className={styles.membership}>
                <Text className={styles.membershipIcon}>🏅</Text>
                <Text
                  className={styles.membershipName}
                  style={{ color: getMembershipColor(membership?.level || 'normal') }}
                >
                  {getMembershipName(membership?.level || 'normal')}
                </Text>
              </View>
              <Text className={styles.phone}>{currentUser?.phone || ''}</Text>
            </View>
            <View className={styles.settingsBtn} onClick={handleSettings}>
              ⚙️
            </View>
          </View>

          <View className={styles.stats}>
            <View className={styles.statItem}>
              <Text className={styles.statValue}>{formatPrice(currentUser?.balance || 0)}</Text>
              <Text className={styles.statLabel}>余额</Text>
            </View>
            <View className={styles.statItem}>
              <Text className={styles.statValue}>{currentUser?.currentPoints || 0}</Text>
              <Text className={styles.statLabel}>积分</Text>
            </View>
            <View className={styles.statItem}>
              <Text className={styles.statValue}>{completedBookings}</Text>
              <Text className={styles.statLabel}>完成预订</Text>
            </View>
          </View>
        </View>

        <View className={styles.section}>
          <View className={styles.sectionHeader}>
            <Text className={styles.sectionTitle}>学习概览</Text>
            <Text className={styles.viewAll} onClick={handleViewReport}>查看报告</Text>
          </View>

          <View className={styles.studyOverview}>
            <View className={styles.overviewGrid}>
              <View className={styles.overviewItem}>
                <Text className={styles.overviewValue}>{currentUser?.studyReport.totalHours.toFixed(1)}h</Text>
                <Text className={styles.overviewLabel}>总时长</Text>
              </View>
              <View className={styles.overviewItem}>
                <Text className={styles.overviewValue}>{currentUser?.studyReport.averageDailyHours.toFixed(1)}h</Text>
                <Text className={styles.overviewLabel}>日均时长</Text>
              </View>
              <View className={`${styles.overviewItem} ${styles.focus}`}>
                <Text className={styles.overviewValue}>{currentUser?.studyReport.focusScore}</Text>
                <Text className={styles.overviewLabel}>专注度评分</Text>
              </View>
            </View>

            <Text className={styles.chartTitle}>本周学习时长</Text>
            <BarChart data={weeklyChartData} height={240} showValue={true} />
          </View>
        </View>

        <View className={styles.section}>
          <View className={styles.sectionHeader}>
            <Text className={styles.sectionTitle}>会员中心</Text>
            <Text className={styles.viewAll} onClick={handleMembership}>更多权益</Text>
          </View>

          <View className={styles.membershipCard}>
            <View className={styles.cardHeader}>
              <View className={styles.levelInfo}>
                <Text className={styles.levelIcon}>🏆</Text>
                <Text className={styles.levelBadge}>
                  {getMembershipName(membership?.level || 'normal')}
                </Text>
              </View>
              <Text className={styles.joinDate}>
                加入于 {membership?.joinDate?.slice(0, 7) || ''}
              </Text>
            </View>

            {membership?.nextLevel && (
              <View className={styles.progressInfo}>
                <View className={styles.progressText}>
                  <Text className={styles.current}>
                    累计 {membership.currentHours.toFixed(1)}h · 签到率 {membership.currentSignInRate}%
                  </Text>
                  <Text className={styles.target}>
                    距离{getMembershipName(membership.nextLevel.level)}还差 {membership.nextLevel.remainingHours.toFixed(1)}h
                  </Text>
                </View>
                <ProgressBar progress={upgradeProgress} color="#FAAD14" />
              </View>
            )}

            {!membership?.nextLevel && (
              <View className={styles.progressInfo}>
                <View className={styles.progressText}>
                  <Text className={styles.current}>🎉 恭喜您已达到最高等级！</Text>
                </View>
              </View>
            )}

            <Text className={styles.benefitsTitle}>我的权益</Text>
            <View className={styles.benefitsList}>
              {membership?.benefits?.map((benefit, index) => (
                <View key={index} className={styles.benefitItem}>
                  <Text className={styles.benefitIcon}>✓</Text>
                  <Text className={styles.benefitText}>{benefit}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        <View className={styles.section}>
          <View className={styles.quickActions}>
            <View className={styles.actionItem} onClick={handleViewReport}>
              <View className={`${styles.actionIcon} ${styles.report}`}>📊</View>
              <Text className={styles.actionText}>学习报告</Text>
            </View>
            <View className={styles.actionItem} onClick={handleLocker}>
              <View className={`${styles.actionIcon} ${styles.locker}`}>🔒</View>
              <Text className={styles.actionText}>物品寄存</Text>
            </View>
            <View className={styles.actionItem} onClick={handleMembership}>
              <View className={`${styles.actionIcon} ${styles.vip}`}>👑</View>
              <Text className={styles.actionText}>会员中心</Text>
            </View>
            <View className={styles.actionItem} onClick={handleSettings}>
              <View className={`${styles.actionIcon} ${styles.settings}`}>⚙️</View>
              <Text className={styles.actionText}>设置</Text>
            </View>
          </View>
        </View>

        <View className={styles.section}>
          <View className={styles.lockerSection}>
            <View className={styles.lockerHeader}>
              <View className={styles.lockerTitle}>
                <Text className={styles.lockerIcon}>📦</Text>
                <Text>我的储物柜</Text>
              </View>
              <Text className={styles.bookBtn} onClick={handleBookLocker}>
                + 预约储物柜
              </Text>
            </View>

            {activeLockerBookings.length > 0 ? (
              <View className={styles.lockerList}>
                {activeLockerBookings.map(booking => (
                  <View key={booking.id} className={styles.lockerItem}>
                    <View className={styles.lockerInfo}>
                      <Text className={styles.lockerNumber}>
                        {booking.lockerNumber} 号柜
                        <StatusBadge status="active" text="使用中" size="small" />
                      </Text>
                      <Text className={styles.lockerTime}>
                        开始时间：{new Date(booking.startTime).toLocaleString()}
                      </Text>
                    </View>
                    <View className={styles.unlockBtn} onClick={() => handleUnlockLocker(booking.id)}>
                      扫码开锁
                    </View>
                  </View>
                ))}
              </View>
            ) : (
              <View className={styles.emptyLocker}>
                <Text className={styles.emptyIcon}>📭</Text>
                <Text className={styles.emptyText}>暂无使用中的储物柜</Text>
              </View>
            )}
          </View>
        </View>

        <View className={styles.section}>
          <View className={styles.menuList}>
            <View className={styles.menuItem} onClick={() => handleMenuClick('history')}>
              <View className={styles.menuLeft}>
                <View className={`${styles.menuIcon} ${styles.history}`}>📋</View>
                <Text className={styles.menuText}>预订记录</Text>
              </View>
              <View className={styles.menuRight}>
                <Text className={styles.menuValue}>{bookings.length} 条</Text>
                <Text className={styles.menuArrow}>›</Text>
              </View>
            </View>
            <View className={styles.menuItem} onClick={() => handleMenuClick('payment')}>
              <View className={styles.menuLeft}>
                <View className={`${styles.menuIcon} ${styles.payment}`}>💳</View>
                <Text className={styles.menuText}>支付记录</Text>
              </View>
              <View className={styles.menuRight}>
                <Text className={styles.menuArrow}>›</Text>
              </View>
            </View>
            <View className={styles.menuItem} onClick={() => handleMenuClick('help')}>
              <View className={styles.menuLeft}>
                <View className={`${styles.menuIcon} ${styles.help}`}>❓</View>
                <Text className={styles.menuText}>帮助中心</Text>
              </View>
              <View className={styles.menuRight}>
                <Text className={styles.menuArrow}>›</Text>
              </View>
            </View>
            <View className={styles.menuItem} onClick={() => handleMenuClick('about')}>
              <View className={styles.menuLeft}>
                <View className={`${styles.menuIcon} ${styles.about}`}>ℹ️</View>
                <Text className={styles.menuText}>关于我们</Text>
              </View>
              <View className={styles.menuRight}>
                <Text className={styles.menuArrow}>›</Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </PullToRefresh>
  );
};

export default MinePage;
