import React, { useState, useMemo, useCallback } from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import { useUserStore } from '@/store/useUserStore';
import { useSeatStore } from '@/store/useSeatStore';
import StatusBadge from '@/components/StatusBadge';
import { formatPrice } from '@/utils/price';
import { formatDuration } from '@/utils/time';
import { calculateOverdueFee } from '@/utils/price';
import type { Locker, LockerSize, LockerBooking } from '@/types/locker';
import styles from './index.module.scss';

type TabType = 'booking' | 'my';

const LockerPage: React.FC = () => {
  const {
    lockers,
    lockerBookings,
    currentUser,
    bookLocker,
    unlockLocker,
    updateBalance
  } = useUserStore();
  const { floors } = useSeatStore();

  const [activeTab, setActiveTab] = useState<TabType>('booking');
  const [selectedFloorId, setSelectedFloorId] = useState<string>('all');
  const [selectedSize, setSelectedSize] = useState<LockerSize | 'all'>('all');
  const [selectedLocker, setSelectedLocker] = useState<Locker | null>(null);
  const [selectedDuration, setSelectedDuration] = useState<number>(4);
  const [showUnlockModal, setShowUnlockModal] = useState(false);
  const [unlockedLocker, setUnlockedLocker] = useState<LockerBooking | null>(null);
  const [processing, setProcessing] = useState(false);

  const durations = [1, 2, 4, 6, 8, 12, 24];

  const sizeNames: Record<LockerSize, string> = {
    small: '小号',
    medium: '中号',
    large: '大号'
  };

  const sizeTags: Record<LockerSize, string> = {
    small: 'S',
    medium: 'M',
    large: 'L'
  };

  const filteredLockers = useMemo(() => {
    return lockers.filter(locker => {
      const floorMatch = selectedFloorId === 'all' || locker.floorId === selectedFloorId;
      const sizeMatch = selectedSize === 'all' || locker.size === selectedSize;
      return floorMatch && sizeMatch;
    });
  }, [lockers, selectedFloorId, selectedSize]);

  const myActiveBookings = useMemo(() => 
    lockerBookings.filter(b => b.userId === currentUser?.id && b.status === 'active'),
    [lockerBookings, currentUser]
  );

  const myCompletedBookings = useMemo(() => 
    lockerBookings.filter(b => b.userId === currentUser?.id && b.status === 'completed'),
    [lockerBookings, currentUser]
  );

  const myOverdueBookings = useMemo(() => 
    lockerBookings.filter(b => b.userId === currentUser?.id && b.status === 'overdue'),
    [lockerBookings, currentUser]
  );

  const getLockerSize = (lockerId: string) => {
    return lockers.find(l => l.id === lockerId)?.size || 'small';
  };

  const calculateUsageTime = (startTime: string, endTime?: string) => {
    const start = new Date(startTime).getTime();
    const end = endTime ? new Date(endTime).getTime() : Date.now();
    return Math.max(0, Math.round((end - start) / (1000 * 60 * 60) * 10) / 10);
  };

  const getOverdueInfo = (booking: LockerBooking) => {
    if (booking.status !== 'overdue' || !booking.duration) return null;
    const usageTime = calculateUsageTime(booking.startTime, booking.endTime);
    const overdueHours = Math.max(0, usageTime - booking.duration);
    const overdueFee = calculateOverdueFee(booking.totalPrice, overdueHours);
    return { overdueHours, overdueFee };
  };

  const handleFloorChange = (floorId: string) => {
    setSelectedFloorId(floorId);
    setSelectedLocker(null);
    console.log('[Locker] Floor selected:', floorId);
  };

  const handleSizeChange = (size: LockerSize | 'all') => {
    setSelectedSize(size);
    setSelectedLocker(null);
    console.log('[Locker] Size selected:', size);
  };

  const handleLockerClick = (locker: Locker) => {
    if (locker.status !== 'available') {
      const statusText = {
        occupied: '此储物柜已被占用',
        reserved: '此储物柜已被预订',
        maintenance: '此储物柜正在维护中'
      };
      Taro.showToast({ title: statusText[locker.status], icon: 'none' });
      return;
    }
    setSelectedLocker(locker);
    console.log('[Locker] Locker selected:', locker.id);
  };

  const handleDurationClick = (duration: number) => {
    setSelectedDuration(duration);
    console.log('[Locker] Duration selected:', duration);
  };

  const handleBookLocker = async () => {
    if (!selectedLocker || !currentUser || processing) return;

    setProcessing(true);
    try {
      Taro.showLoading({ title: '预订中...' });

      const booking = await bookLocker(selectedLocker.id, selectedDuration);
      if (!booking) {
        Taro.hideLoading();
        Taro.showToast({ title: '预订失败，请重试', icon: 'error' });
        return;
      }

      const totalPrice = selectedLocker.pricePerHour * selectedDuration;
      updateBalance(-totalPrice);

      Taro.hideLoading();
      Taro.showToast({ title: '预订成功！', icon: 'success' });
      setSelectedLocker(null);
      setActiveTab('my');

      console.log('[Locker] Booking completed:', booking.id);
    } catch (error) {
      console.error('[Locker] Booking failed:', error);
      Taro.hideLoading();
      Taro.showToast({ title: '操作失败，请重试', icon: 'error' });
    } finally {
      setProcessing(false);
    }
  };

  const handleUnlock = useCallback(async (booking: LockerBooking) => {
    setProcessing(true);
    try {
      Taro.showLoading({ title: '开锁中...' });
      
      const success = await unlockLocker(booking.id);
      Taro.hideLoading();
      
      if (success) {
        setUnlockedLocker(booking);
        setShowUnlockModal(true);
        console.log('[Locker] Unlock successful:', booking.lockerNumber);
      } else {
        Taro.showToast({ title: '开锁失败，请重试', icon: 'error' });
      }
    } catch (error) {
      console.error('[Locker] Unlock failed:', error);
      Taro.hideLoading();
      Taro.showToast({ title: '操作失败，请重试', icon: 'error' });
    } finally {
      setProcessing(false);
    }
  }, [unlockLocker]);

  const handleScanUnlock = async () => {
    try {
      const res = await Taro.scanCode({
        onlyFromCamera: false,
        scanType: ['qrCode', 'barCode']
      });
      console.log('[Locker] Scan result:', res.result);

      const booking = myActiveBookings.find(b => b.qrCode === res.result);
      if (booking) {
        handleUnlock(booking);
      } else {
        Taro.showToast({ title: '无效的二维码', icon: 'error' });
      }
    } catch (error) {
      console.error('[Locker] Scan failed:', error);
      Taro.showToast({ title: '扫码失败，请重试', icon: 'error' });
    }
  };

  const totalPrice = selectedLocker ? selectedLocker.pricePerHour * selectedDuration : 0;

  const renderBookingTab = () => (
    <>
      <View className={styles.section}>
        <View className={styles.sectionHeader}>
          <Text className={styles.sectionTitle}>选择楼层</Text>
        </View>
        <ScrollView className={styles.filterRow} scrollX enhanced showScrollbar={false}>
          <View
            className={classnames(styles.filterItem, { [styles.active]: selectedFloorId === 'all' })}
            onClick={() => handleFloorChange('all')}
          >
            <Text>全部楼层</Text>
          </View>
          {floors.map(floor => (
            <View
              key={floor.id}
              className={classnames(styles.filterItem, { [styles.active]: selectedFloorId === floor.id })}
              onClick={() => handleFloorChange(floor.id)}
            >
              <Text>{floor.name}</Text>
            </View>
          ))}
        </ScrollView>
      </View>

      <View className={styles.section}>
        <View className={styles.sectionHeader}>
          <Text className={styles.sectionTitle}>柜子大小</Text>
        </View>
        <ScrollView className={styles.filterRow} scrollX enhanced showScrollbar={false}>
          <View
            className={classnames(styles.filterItem, { [styles.active]: selectedSize === 'all' })}
            onClick={() => handleSizeChange('all')}
          >
            <Text>全部</Text>
          </View>
          {(['small', 'medium', 'large'] as LockerSize[]).map(size => (
            <View
              key={size}
              className={classnames(styles.filterItem, { [styles.active]: selectedSize === size })}
              onClick={() => handleSizeChange(size)}
            >
              <Text>{sizeNames[size]}</Text>
            </View>
          ))}
        </ScrollView>
      </View>

      <View className={styles.section}>
        <View className={styles.sectionHeader}>
          <Text className={styles.sectionTitle}>选择储物柜</Text>
          <Text style={{ fontSize: '24rpx', color: '#86909C' }}>
            空闲 {filteredLockers.filter(l => l.status === 'available').length} 个
          </Text>
        </View>
        <View className={styles.lockerGrid}>
          {filteredLockers.map(locker => (
            <View
              key={locker.id}
              className={classnames(
                styles.lockerItem,
                styles[locker.status],
                { [styles.selected]: selectedLocker?.id === locker.id }
              )}
              onClick={() => handleLockerClick(locker)}
            >
              <View className={`${styles.sizeTag} ${styles[locker.size]}`}>
                {sizeTags[locker.size]}
              </View>
              <Text className={styles.lockerIcon}>
                {locker.status === 'available' ? '🔓' : '🔒'}
              </Text>
              <Text className={styles.lockerNumber}>{locker.lockerNumber.split('-')[1]}</Text>
            </View>
          ))}
        </View>

        <View className={styles.legend}>
          <View className={styles.legendItem}>
            <View className={`${styles.legendDot} ${styles.available}`} />
            <Text className={styles.legendText}>空闲</Text>
          </View>
          <View className={styles.legendItem}>
            <View className={`${styles.legendDot} ${styles.occupied}`} />
            <Text className={styles.legendText}>占用</Text>
          </View>
          <View className={styles.legendItem}>
            <View className={`${styles.legendDot} ${styles.reserved}`} />
            <Text className={styles.legendText}>已预订</Text>
          </View>
          <View className={styles.legendItem}>
            <View className={`${styles.legendDot} ${styles.maintenance}`} />
            <Text className={styles.legendText}>维护</Text>
          </View>
        </View>
      </View>

      {selectedLocker && (
        <View className={styles.section}>
          <View className={styles.sectionHeader}>
            <Text className={styles.sectionTitle}>已选储物柜</Text>
          </View>
          <View className={styles.selectedInfo}>
            <View className={styles.infoRow}>
              <Text className={styles.infoLabel}>储物柜编号</Text>
              <Text className={styles.infoValue}>{selectedLocker.lockerNumber}</Text>
            </View>
            <View className={styles.infoRow}>
              <Text className={styles.infoLabel}>柜子大小</Text>
              <Text className={styles.infoValue}>{sizeNames[selectedLocker.size]}</Text>
            </View>
            <View className={styles.infoRow}>
              <Text className={styles.infoLabel}>单价</Text>
              <Text className={styles.infoValue}>{formatPrice(selectedLocker.pricePerHour)}/小时</Text>
            </View>
          </View>

          <View className={styles.sectionHeader} style={{ marginTop: '32rpx' }}>
            <Text className={styles.sectionTitle}>选择时长</Text>
          </View>
          <View className={styles.durationSelector}>
            {durations.map(duration => (
              <View
                key={duration}
                className={classnames(styles.durationItem, { [styles.active]: duration === selectedDuration })}
                onClick={() => handleDurationClick(duration)}
              >
                <Text className={styles.durationText}>{formatDuration(duration)}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {selectedLocker && (
        <View className={styles.bottomBar}>
          <View className={styles.priceInfo}>
            <Text className={styles.priceLabel}>预估总价</Text>
            <Text className={styles.priceValue}>
              {formatPrice(totalPrice)}
              <Text className={styles.priceUnit}></Text>
            </Text>
          </View>
          <View
            className={classnames(styles.bookBtn, { [styles.disabled]: processing })}
            onClick={handleBookLocker}
          >
            {processing ? '预订中...' : '立即预订'}
          </View>
        </View>
      )}
    </>
  );

  const renderBookingCard = (booking: LockerBooking, showActions: boolean = true) => {
    const size = getLockerSize(booking.lockerId);
    const usageTime = calculateUsageTime(booking.startTime, booking.endTime);
    const overdueInfo = getOverdueInfo(booking);

    return (
      <View key={booking.id} className={styles.bookingCard}>
        <View className={styles.cardHeader}>
          <View className={styles.lockerInfo}>
            <View className={styles.lockerIcon}>🔒</View>
            <View className={styles.lockerDetail}>
              <Text className={styles.lockerNumber}>{booking.lockerNumber}</Text>
              <Text className={styles.lockerSize}>
                {sizeNames[size]} · {formatPrice(lockers.find(l => l.id === booking.lockerId)?.pricePerHour || 0)}/时
              </Text>
            </View>
          </View>
          <StatusBadge
            status={booking.status === 'active' ? 'available' : booking.status === 'overdue' ? 'occupied' : 'maintenance'}
            text={booking.status === 'active' ? '使用中' : booking.status === 'overdue' ? '已超时' : '已完成'}
            size="small"
          />
        </View>

        <View className={styles.bookingInfo}>
          <View className={styles.infoRow}>
            <Text className={styles.infoLabel}>开始时间</Text>
            <Text className={styles.infoValue}>
              {new Date(booking.startTime).toLocaleString()}
            </Text>
          </View>
          {booking.endTime && (
            <View className={styles.infoRow}>
              <Text className={styles.infoLabel}>结束时间</Text>
              <Text className={styles.infoValue}>
                {new Date(booking.endTime).toLocaleString()}
              </Text>
            </View>
          )}
          <View className={styles.infoRow}>
            <Text className={styles.infoLabel}>已使用时长</Text>
            <Text className={classnames(styles.infoValue, { [styles.warning]: booking.status === 'overdue' })}>
              {formatDuration(usageTime)}
            </Text>
          </View>
          {booking.duration && (
            <View className={styles.infoRow}>
              <Text className={styles.infoLabel}>预订时长</Text>
              <Text className={styles.infoValue}>{formatDuration(booking.duration)}</Text>
            </View>
          )}
          <View className={styles.infoRow}>
            <Text className={styles.infoLabel}>预订费用</Text>
            <Text className={styles.infoValue}>{formatPrice(booking.totalPrice)}</Text>
          </View>
          {overdueInfo && (
            <View className={styles.infoRow}>
              <Text className={styles.infoLabel}>超时费用</Text>
              <Text className={`${styles.infoValue} ${styles.overdue}`}>
                +{formatPrice(overdueInfo.overdueFee)}
              </Text>
            </View>
          )}
          {overdueInfo && (
            <View className={styles.infoRow}>
              <Text className={styles.infoLabel}>总计应付</Text>
              <Text className={`${styles.infoValue} ${styles.overdue}`}>
                {formatPrice(booking.totalPrice + overdueInfo.overdueFee)}
              </Text>
            </View>
          )}
        </View>

        {overdueInfo && (
          <View className={styles.overdueWarning}>
            <Text className={styles.warningIcon}>⚠️</Text>
            <Text className={styles.warningText}>
              已超时{formatDuration(overdueInfo.overdueHours)}，请尽快取出物品并结算费用
            </Text>
          </View>
        )}

        {showActions && booking.status === 'active' && (
          <View className={styles.cardActions}>
            <View className={`${styles.actionBtn} ${styles.secondary}`} onClick={handleScanUnlock}>
              扫码开锁
            </View>
            <View
              className={`${styles.actionBtn} ${styles.primary}`}
              onClick={() => handleUnlock(booking)}
            >
              一键开锁
            </View>
          </View>
        )}

        {showActions && booking.status === 'overdue' && (
          <View className={styles.cardActions}>
            <View
              className={`${styles.actionBtn} ${styles.warning}`}
              onClick={() => Taro.showToast({ title: '请前往结算超时费用', icon: 'none' })}
            >
              结算费用
            </View>
          </View>
        )}
      </View>
    );
  };

  const renderMyTab = () => (
    <>
      {myActiveBookings.length > 0 && (
        <View className={styles.section}>
          <View className={styles.sectionHeader}>
            <Text className={styles.sectionTitle}>使用中</Text>
            <Text style={{ fontSize: '24rpx', color: '#86909C' }}>
              {myActiveBookings.length} 个
            </Text>
          </View>
          {myActiveBookings.map(booking => renderBookingCard(booking))}
        </View>
      )}

      {myOverdueBookings.length > 0 && (
        <View className={styles.section}>
          <View className={styles.sectionHeader}>
            <Text className={styles.sectionTitle} style={{ color: '#F53F3F' }}>已超时</Text>
            <Text style={{ fontSize: '24rpx', color: '#F53F3F' }}>
              {myOverdueBookings.length} 个
            </Text>
          </View>
          {myOverdueBookings.map(booking => renderBookingCard(booking))}
        </View>
      )}

      {myCompletedBookings.length > 0 && (
        <View className={styles.section}>
          <View className={styles.sectionHeader}>
            <Text className={styles.sectionTitle}>已完成</Text>
            <Text style={{ fontSize: '24rpx', color: '#86909C' }}>
              {myCompletedBookings.length} 个
            </Text>
          </View>
          {myCompletedBookings.map(booking => renderBookingCard(booking, false))}
        </View>
      )}

      {myActiveBookings.length === 0 && myOverdueBookings.length === 0 && myCompletedBookings.length === 0 && (
        <View className={styles.section}>
          <View style={{ textAlign: 'center', padding: '80rpx 0' }}>
            <Text style={{ fontSize: '80rpx', marginBottom: '16rpx' }}>📭</Text>
            <Text style={{ fontSize: '28rpx', color: '#86909C' }}>暂无储物柜使用记录</Text>
            <View
              style={{
                marginTop: '32rpx',
                padding: '16rpx 48rpx',
                backgroundColor: '#2D5A27',
                color: '#fff',
                borderRadius: '32rpx',
                display: 'inline-block'
              }}
              onClick={() => setActiveTab('booking')}
            >
              去预订
            </View>
          </View>
        </View>
      )}
    </>
  );

  return (
    <ScrollView className={styles.container} scrollY enhanced showScrollbar={false}>
      <View className={styles.header}>
        <Text className={styles.headerTitle}>物品寄存</Text>
        <Text className={styles.headerSubtitle}>安全便捷的储物服务</Text>
      </View>

      <View className={styles.tabs}>
        <View
          className={classnames(styles.tabItem, { [styles.active]: activeTab === 'booking' })}
          onClick={() => setActiveTab('booking')}
        >
          <Text className={styles.tabText}>储物柜预订</Text>
        </View>
        <View
          className={classnames(styles.tabItem, { [styles.active]: activeTab === 'my' })}
          onClick={() => setActiveTab('my')}
        >
          <Text className={styles.tabText}>我的柜子</Text>
        </View>
      </View>

      {activeTab === 'booking' ? renderBookingTab() : renderMyTab()}

      {showUnlockModal && unlockedLocker && (
        <View className={styles.unlockModal} onClick={() => setShowUnlockModal(false)}>
          <View className={styles.modalContent} onClick={e => e.stopPropagation()}>
            <View className={styles.successIcon}>🔓</View>
            <Text className={styles.modalTitle}>开锁成功！</Text>
            <Text className={styles.modalDesc}>
              储物柜已解锁，请及时存取物品，离开时请记得锁好柜门
            </Text>
            <Text className={styles.lockerNumber}>{unlockedLocker.lockerNumber}</Text>
            <View className={styles.okBtn} onClick={() => setShowUnlockModal(false)}>
              我知道了
            </View>
          </View>
        </View>
      )}
    </ScrollView>
  );
};

export default LockerPage;
