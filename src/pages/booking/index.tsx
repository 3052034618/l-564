import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { View, Text, ScrollView, Button } from '@tarojs/components';
import Taro, { usePullDownRefresh } from '@tarojs/taro';
import classnames from 'classnames';
import { useBookingStore } from '@/store/useBookingStore';
import { useUserStore } from '@/store/useUserStore';
import BookingCard from '@/components/BookingCard';
import EmptyState from '@/components/EmptyState';
import type { BookingStatus } from '@/types/booking';
import styles from './index.module.scss';

type TabType = 'active' | 'pending' | 'history';

const tabConfig: { key: TabType; label: string; statuses: BookingStatus[] }[] = [
  { key: 'active', label: '进行中', statuses: ['paid', 'checked_in'] },
  { key: 'pending', label: '待处理', statuses: ['confirmed'] },
  { key: 'history', label: '历史记录', statuses: ['completed', 'cancelled', 'expired'] }
];

const BookingPage: React.FC = () => {
  const {
    bookings,
    fetchBookings,
    checkIn,
    checkOut,
    cancelBooking,
    renewBooking,
    processPayment,
    checkAndExpireBookings
  } = useBookingStore();
  
  const { currentUser } = useUserStore();
  const [activeTab, setActiveTab] = useState<TabType>('active');
  const [refreshing, setRefreshing] = useState(false);
  const [showRenewModal, setShowRenewModal] = useState(false);
  const [renewBookingId, setRenewBookingId] = useState<string | null>(null);
  const [renewHours, setRenewHours] = useState(1);
  const [timer, setTimer] = useState({ hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    if (currentUser) {
      fetchBookings(currentUser.id);
      checkAndExpireBookings();
    }
    console.log('[BookingPage] Page loaded');
    
    const expireInterval = setInterval(() => {
      checkAndExpireBookings();
    }, 60000);
    
    return () => clearInterval(expireInterval);
  }, [currentUser, fetchBookings, checkAndExpireBookings]);

  const checkedInBooking = useMemo(() => {
    return bookings.find(b => b.status === 'checked_in');
  }, [bookings]);

  useEffect(() => {
    if (!checkedInBooking) {
      setTimer({ hours: 0, minutes: 0, seconds: 0 });
      return;
    }

    const updateTimer = () => {
      const now = new Date();
      const [startH, startM] = checkedInBooking.startTime.split(':').map(Number);
      const startTime = new Date();
      startTime.setHours(startH, startM, 0, 0);
      
      const diff = now.getTime() - startTime.getTime();
      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);
      
      setTimer({ hours, minutes, seconds });
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    
    return () => clearInterval(interval);
  }, [checkedInBooking]);

  usePullDownRefresh(async () => {
    try {
      if (currentUser) {
        await fetchBookings(currentUser.id);
        checkAndExpireBookings();
      }
      console.log('[BookingPage] Pull down refresh completed');
    } catch (error) {
      console.error('[BookingPage] Refresh failed:', error);
    } finally {
      Taro.stopPullDownRefresh();
    }
  });

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      if (currentUser) {
        await fetchBookings(currentUser.id);
        checkAndExpireBookings();
      }
      console.log('[BookingPage] Refresh completed');
    } catch (error) {
      console.error('[BookingPage] Refresh failed:', error);
    } finally {
      setRefreshing(false);
    }
  }, [currentUser, fetchBookings, checkAndExpireBookings]);

  const filteredBookings = useMemo(() => {
    const tab = tabConfig.find(t => t.key === activeTab);
    if (!tab) return [];
    return bookings.filter(b => tab.statuses.includes(b.status));
  }, [bookings, activeTab]);

  const handleScan = () => {
    Taro.scanCode({
      success: (res) => {
        console.log('[BookingPage] Scan result:', res.result);
        const booking = bookings.find(b => b.qrCode === res.result);
        if (booking && booking.status === 'paid') {
          handleCheckIn(booking.id);
        } else {
          Taro.showToast({ title: '无效的签到码', icon: 'none' });
        }
      },
      fail: (error) => {
        console.error('[BookingPage] Scan failed:', error);
      }
    });
  };

  const handleCheckIn = async (bookingId: string) => {
    const success = await checkIn(bookingId);
    if (success) {
      Taro.showToast({ title: '签到成功', icon: 'success' });
      console.log('[BookingPage] Checked in:', bookingId);
    } else {
      Taro.showToast({ title: '签到失败', icon: 'none' });
    }
  };

  const handleCheckOut = async (bookingId: string) => {
    const success = await checkOut(bookingId);
    if (success) {
      Taro.showToast({ title: '签退成功', icon: 'success' });
      console.log('[BookingPage] Checked out:', bookingId);
    } else {
      Taro.showToast({ title: '签退失败', icon: 'none' });
    }
  };

  const handleCancel = async (bookingId: string) => {
    Taro.showModal({
      title: '取消预订',
      content: '确定要取消这个预订吗？',
      success: async (res) => {
        if (res.confirm) {
          const success = await cancelBooking(bookingId);
          if (success) {
            Taro.showToast({ title: '已取消', icon: 'success' });
            console.log('[BookingPage] Booking cancelled:', bookingId);
          } else {
            Taro.showToast({ title: '取消失败', icon: 'none' });
          }
        }
      }
    });
  };

  const handleRenewClick = (bookingId: string) => {
    setRenewBookingId(bookingId);
    setRenewHours(1);
    setShowRenewModal(true);
  };

  const handleRenewConfirm = async () => {
    if (!renewBookingId) return;
    
    const booking = bookings.find(b => b.id === renewBookingId);
    if (!booking) return;
    
    const success = await renewBooking(renewBookingId, renewHours);
    if (success) {
      Taro.showToast({ title: `续时${renewHours}小时成功`, icon: 'success' });
      console.log('[BookingPage] Booking renewed:', renewBookingId, '+', renewHours, 'h');
    } else {
      Taro.showToast({ title: '续时失败', icon: 'none' });
    }
    
    setShowRenewModal(false);
    setRenewBookingId(null);
  };

  const handlePay = async (bookingId: string) => {
    Taro.showActionSheet({
      itemList: ['微信支付', '支付宝', '余额支付'],
      success: async (res) => {
        const methods: ('wechat' | 'alipay' | 'balance')[] = ['wechat', 'alipay', 'balance'];
        const success = await processPayment(bookingId, methods[res.tapIndex]);
        if (success) {
          Taro.showToast({ title: '支付成功', icon: 'success' });
          console.log('[BookingPage] Payment successful:', bookingId, methods[res.tapIndex]);
        } else {
          Taro.showToast({ title: '支付失败', icon: 'none' });
        }
      }
    });
  };

  const handleBookNow = () => {
    Taro.switchTab({ url: '/pages/home/index' });
  };

  const getTabCount = (tab: TabType) => {
    const config = tabConfig.find(t => t.key === tab);
    if (!config) return 0;
    return bookings.filter(b => config.statuses.includes(b.status)).length;
  };

  return (
    <ScrollView
      className={styles.container}
      scrollY
      enhanced
      showScrollbar={false}
    >
        <Button className={styles.scanBtn} onClick={handleScan}>
          <Text className={styles.scanIcon}>📷</Text>
          <Text>扫码签到</Text>
        </Button>

        {checkedInBooking && (
          <View className={styles.currentBooking}>
            <View className={styles.currentTitle}>
              <Text className={styles.currentIcon}>⏱️</Text>
              <Text className={styles.currentText}>正在学习中</Text>
            </View>
            
            <View className={styles.timer}>
              <View className={styles.timerItem}>
                <Text className={styles.timerValue}>{String(timer.hours).padStart(2, '0')}</Text>
                <Text className={styles.timerLabel}>小时</Text>
              </View>
              <Text className={styles.timerSeparator}>:</Text>
              <View className={styles.timerItem}>
                <Text className={styles.timerValue}>{String(timer.minutes).padStart(2, '0')}</Text>
                <Text className={styles.timerLabel}>分钟</Text>
              </View>
              <Text className={styles.timerSeparator}>:</Text>
              <View className={styles.timerItem}>
                <Text className={styles.timerValue}>{String(timer.seconds).padStart(2, '0')}</Text>
                <Text className={styles.timerLabel}>秒</Text>
              </View>
            </View>

            <BookingCard
              booking={checkedInBooking}
              onCheckOut={handleCheckOut}
              onRenew={handleRenewClick}
            />
          </View>
        )}

        <View className={styles.tabs}>
          {tabConfig.map(tab => (
            <View
              key={tab.key}
              className={classnames(styles.tab, { [styles.active]: activeTab === tab.key })}
              onClick={() => setActiveTab(tab.key)}
            >
              <Text>{tab.label}</Text>
              {getTabCount(tab.key) > 0 && (
                <Text className={styles.tabBadge}>{getTabCount(tab.key)}</Text>
              )}
            </View>
          ))}
        </View>

        <View className={styles.bookingList}>
          {filteredBookings.length === 0 ? (
            <EmptyState
              icon="📅"
              title="暂无预订记录"
              description="快去预订一个座位开始学习吧"
              actionText="立即预订"
              onAction={handleBookNow}
            />
          ) : (
            filteredBookings
              .filter(b => b.status !== 'checked_in')
              .map(booking => (
                <BookingCard
                  key={booking.id}
                  booking={booking}
                  onCheckIn={handleCheckIn}
                  onCheckOut={handleCheckOut}
                  onCancel={handleCancel}
                  onRenew={handleRenewClick}
                  onPay={handlePay}
                />
              ))
          )}
        </View>
      </ScrollView>

      {showRenewModal && (
        <View className={styles.renewModal} onClick={() => setShowRenewModal(false)}>
          <View className={styles.renewContent} onClick={e => e.stopPropagation()}>
            <Text className={styles.renewTitle}>选择续时时长</Text>
            
            <View className={styles.renewOptions}>
              {[1, 2, 3, 4, 6, 8].map(hours => {
                const booking = bookings.find(b => b.id === renewBookingId);
                const price = booking ? Math.round((booking.totalPrice / booking.duration) * hours * 100) / 100 : 0;
                return (
                  <View
                    key={hours}
                    className={classnames(styles.renewOption, { [styles.selected]: renewHours === hours })}
                    onClick={() => setRenewHours(hours)}
                  >
                    <Text className={styles.renewHours}>{hours}h</Text>
                    <Text className={styles.renewPrice}>¥{price}</Text>
                  </View>
                );
              })}
            </View>
            
            <View className={styles.renewActions}>
              <Button className={styles.cancelBtn} onClick={() => setShowRenewModal(false)}>
                取消
              </Button>
              <Button className={styles.confirmBtn} onClick={handleRenewConfirm}>
                确认续时
              </Button>
            </View>
          </View>
        </View>
      )}
    </ScrollView>
  );
};

export default BookingPage;
