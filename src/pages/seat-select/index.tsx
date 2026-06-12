import React, { useState, useMemo, useEffect } from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import { useSeatStore } from '@/store/useSeatStore';
import { useBookingStore } from '@/store/useBookingStore';
import { useUserStore } from '@/store/useUserStore';
import SeatMap from '@/components/SeatMap';
import StatusBadge from '@/components/StatusBadge';
import { formatPrice } from '@/utils/price';
import { addHours, getNextDays, getWeekday } from '@/utils/time';
import type { Seat } from '@/types/seat';
import styles from './index.module.scss';

const SeatSelectPage: React.FC = () => {
  const {
    floors,
    zones,
    seats,
    selectedFloorId,
    selectedZoneId,
    selectedDate,
    selectedStartTime,
    selectedDuration,
    setSelectedFloor,
    setSelectedZone,
    setSelectedDate,
    setSelectedStartTime,
    setSelectedDuration,
    getSeatsByZone
  } = useSeatStore();

  const { createBooking, processPayment, loading } = useBookingStore();
  const { currentUser, updateBalance } = useUserStore();

  const [selectedSeat, setSelectedSeat] = useState<Seat | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'wechat' | 'alipay' | 'balance'>('wechat');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    console.log('[SeatSelect] Page loaded with:', {
      floor: selectedFloorId,
      zone: selectedZoneId,
      date: selectedDate,
      time: selectedStartTime,
      duration: selectedDuration
    });
  }, [selectedFloorId, selectedZoneId, selectedDate, selectedStartTime, selectedDuration]);

  const nextDays = useMemo(() => getNextDays(7), []);

  const timeSlots = useMemo(() => {
    const slots: { time: string; isDisabled: boolean }[] = [];
    for (let hour = 6; hour <= 22; hour++) {
      const time = `${String(hour).padStart(2, '0')}:00`;
      const isDisabled = selectedDate === new Date().toISOString().split('T')[0] && 
                        hour <= new Date().getHours();
      slots.push({ time, isDisabled });
    }
    return slots;
  }, [selectedDate]);

  const durations = [1, 2, 3, 4, 6, 8];

  const currentFloorZones = useMemo(() => 
    zones.filter(z => z.floorId === selectedFloorId),
    [zones, selectedFloorId]
  );

  const zoneSeats = useMemo(() => 
    selectedZoneId ? getSeatsByZone(selectedZoneId) : [],
    [selectedZoneId, getSeatsByZone]
  );

  const selectedZone = useMemo(() => 
    zones.find(z => z.id === selectedZoneId),
    [zones, selectedZoneId]
  );

  const selectedFloor = useMemo(() => 
    floors.find(f => f.id === selectedFloorId),
    [floors, selectedFloorId]
  );

  const totalPrice = useMemo(() => {
    if (!selectedSeat) return 0;
    const basePrice = selectedSeat.pricePerHour * selectedDuration;
    const discount = currentUser?.membershipLevel === 'gold' ? 0.8 : 
                     currentUser?.membershipLevel === 'silver' ? 0.9 : 1;
    return Math.round(basePrice * discount * 100) / 100;
  }, [selectedSeat, selectedDuration, currentUser]);

  const endTime = useMemo(() => 
    addHours(selectedStartTime, selectedDuration),
    [selectedStartTime, selectedDuration]
  );

  const canBook = selectedSeat && selectedDate && selectedStartTime && selectedDuration > 0;

  const handleFloorClick = (floorId: string) => {
    setSelectedFloor(floorId);
    setSelectedSeat(null);
    console.log('[SeatSelect] Floor selected:', floorId);
  };

  const handleZoneClick = (zoneId: string) => {
    setSelectedZone(zoneId);
    setSelectedSeat(null);
    console.log('[SeatSelect] Zone selected:', zoneId);
  };

  const handleSeatClick = (seat: Seat) => {
    setSelectedSeat(seat);
    console.log('[SeatSelect] Seat selected:', seat.id);
  };

  const handleDateClick = (date: string) => {
    setSelectedDate(date);
    console.log('[SeatSelect] Date selected:', date);
  };

  const handleTimeClick = (time: string) => {
    setSelectedStartTime(time);
    console.log('[SeatSelect] Time selected:', time);
  };

  const handleDurationClick = (duration: number) => {
    setSelectedDuration(duration);
    console.log('[SeatSelect] Duration selected:', duration);
  };

  const handleBookClick = () => {
    if (!canBook) {
      Taro.showToast({ title: '请完善预订信息', icon: 'none' });
      return;
    }
    setShowPaymentModal(true);
  };

  const handlePayment = async () => {
    if (!selectedSeat || !currentUser || processing) return;

    setProcessing(true);
    try {
      Taro.showLoading({ title: '处理中...' });

      const booking = await createBooking(
        {
          seatId: selectedSeat.id,
          date: selectedDate,
          startTime: selectedStartTime,
          duration: selectedDuration
        },
        currentUser.id,
        currentUser.membershipLevel
      );

      if (!booking) {
        Taro.hideLoading();
        Taro.showToast({ title: '预订失败，请重试', icon: 'error' });
        return;
      }

      const paymentSuccess = await processPayment(booking.id, paymentMethod);
      
      if (!paymentSuccess) {
        Taro.hideLoading();
        Taro.showToast({ title: '支付失败，请重试', icon: 'error' });
        return;
      }

      if (paymentMethod === 'balance') {
        updateBalance(-totalPrice);
      }

      Taro.hideLoading();
      Taro.showToast({ title: '预订成功！', icon: 'success' });
      setShowPaymentModal(false);

      setTimeout(() => {
        Taro.switchTab({ url: '/pages/booking/index' });
      }, 1500);

      console.log('[SeatSelect] Booking completed:', booking.id);
    } catch (error) {
      console.error('[SeatSelect] Payment failed:', error);
      Taro.hideLoading();
      Taro.showToast({ title: '操作失败，请重试', icon: 'error' });
    } finally {
      setProcessing(false);
    }
  };

  const availableSeatsCount = zoneSeats.filter(s => s.status === 'available').length;

  return (
    <ScrollView className={styles.container} scrollY enhanced showScrollbar={false}>
      <View className={styles.header}>
        <Text className={styles.headerTitle}>选择座位</Text>
        <Text className={styles.headerSubtitle}>选择您喜欢的位置开始学习</Text>
      </View>

      <View className={styles.section}>
        <View className={styles.sectionHeader}>
          <Text className={styles.sectionTitle}>选择楼层</Text>
        </View>
        <ScrollView className={styles.floorTabs} scrollX enhanced showScrollbar={false}>
          {floors.map(floor => (
            <View
              key={floor.id}
              className={classnames(styles.floorTab, { [styles.active]: floor.id === selectedFloorId })}
              onClick={() => handleFloorClick(floor.id)}
            >
              <Text>{floor.name}</Text>
            </View>
          ))}
        </ScrollView>
      </View>

      <View className={styles.section}>
        <View className={styles.sectionHeader}>
          <Text className={styles.sectionTitle}>选择区域</Text>
        </View>
        <View className={styles.zoneGrid}>
          {currentFloorZones.map(zone => {
            const zoneAvailableSeats = seats.filter(
              s => s.zoneId === zone.id && s.status === 'available'
            ).length;
            return (
              <View
                key={zone.id}
                className={classnames(styles.zoneCard, { [styles.active]: zone.id === selectedZoneId })}
                onClick={() => handleZoneClick(zone.id)}
              >
                <Text className={styles.zoneName}>{zone.name}</Text>
                <Text className={styles.zoneDesc}>{zone.description}</Text>
                <View className={styles.zoneInfo}>
                  <Text className={styles.zoneSeats}>
                    {zoneAvailableSeats}/{zone.seatCount} 空闲
                  </Text>
                  <Text className={styles.zonePrice}>¥8/h起</Text>
                </View>
              </View>
            );
          })}
        </View>
      </View>

      {selectedZoneId && (
        <View className={styles.section}>
          <View className={styles.sectionHeader}>
            <Text className={styles.sectionTitle}>
              {selectedZone?.name} 座位图
            </Text>
            <Text style={{ fontSize: '24rpx', color: '#86909C' }}>
              空闲 {availableSeatsCount} 个
            </Text>
          </View>
          <View className={styles.seatMapCard}>
            <SeatMap
              seats={zoneSeats}
              selectedSeatId={selectedSeat?.id}
              onSeatClick={handleSeatClick}
            />
          </View>
        </View>
      )}

      {selectedSeat && (
        <View className={styles.section}>
          <View className={styles.sectionHeader}>
            <Text className={styles.sectionTitle}>已选座位</Text>
          </View>
          <View className={styles.selectionInfo}>
            <View className={styles.infoRow}>
              <Text className={styles.infoLabel}>座位号</Text>
              <Text className={styles.infoValue}>
                {selectedFloor?.name} {selectedZone?.name} {selectedSeat.seatNumber}
              </Text>
            </View>
            <View className={styles.infoRow}>
              <Text className={styles.infoLabel}>座位类型</Text>
              <View style={{ display: 'flex', alignItems: 'center', gap: '16rpx' }}>
                <StatusBadge
                  status={selectedSeat.isPremium ? 'booked' : 'available'}
                  text={selectedSeat.isPremium ? 'VIP座位' : '普通座位'}
                  size="small"
                />
                {selectedSeat.hasPower && <Text>⚡</Text>}
                {selectedSeat.hasWindow && <Text>🪟</Text>}
              </View>
            </View>
            <View className={styles.infoRow}>
              <Text className={styles.infoLabel}>单价</Text>
              <Text className={styles.infoValue}>{formatPrice(selectedSeat.pricePerHour)}/小时</Text>
            </View>
          </View>
        </View>
      )}

      <View className={styles.section}>
        <View className={styles.sectionHeader}>
          <Text className={styles.sectionTitle}>选择日期</Text>
        </View>
        <ScrollView className={styles.dateSelector} scrollX enhanced showScrollbar={false}>
          {nextDays.map(day => (
            <View
              key={day.date}
              className={classnames(styles.dateItem, { [styles.active]: day.date === selectedDate })}
              onClick={() => handleDateClick(day.date)}
            >
              <Text className={styles.dateWeek}>{getWeekday(day.date)}</Text>
              <Text className={styles.dateDay}>{day.display}</Text>
            </View>
          ))}
        </ScrollView>
      </View>

      <View className={styles.section}>
        <View className={styles.sectionHeader}>
          <Text className={styles.sectionTitle}>选择开始时间</Text>
        </View>
        <View className={styles.timeSelector}>
          {timeSlots.map(slot => (
            <View
              key={slot.time}
              className={classnames(
                styles.timeItem,
                { [styles.active]: slot.time === selectedStartTime },
                { [styles.disabled]: slot.isDisabled }
              )}
              onClick={() => !slot.isDisabled && handleTimeClick(slot.time)}
            >
              <Text className={styles.timeText}>{slot.time}</Text>
            </View>
          ))}
        </View>
      </View>

      <View className={styles.section}>
        <View className={styles.sectionHeader}>
          <Text className={styles.sectionTitle}>选择时长</Text>
        </View>
        <View className={styles.durationSelector}>
          {durations.map(duration => (
            <View
              key={duration}
              className={classnames(styles.durationItem, { [styles.active]: duration === selectedDuration })}
              onClick={() => handleDurationClick(duration)}
            >
              <Text className={styles.durationText}>{duration}小时</Text>
            </View>
          ))}
        </View>
      </View>

      {selectedSeat && (
        <View className={styles.section}>
          <View className={styles.sectionHeader}>
            <Text className={styles.sectionTitle}>预订信息</Text>
          </View>
          <View className={styles.selectionInfo}>
            <View className={styles.infoRow}>
              <Text className={styles.infoLabel}>使用时间</Text>
              <Text className={styles.infoValue}>
                {selectedDate} {selectedStartTime} - {endTime}
              </Text>
            </View>
            <View className={styles.infoRow}>
              <Text className={styles.infoLabel}>时长</Text>
              <Text className={styles.infoValue}>{selectedDuration} 小时</Text>
            </View>
            {currentUser?.membershipLevel !== 'normal' && (
              <View className={styles.infoRow}>
                <Text className={styles.infoLabel}>会员折扣</Text>
                <Text className={styles.infoValue} style={{ color: '#FAAD14' }}>
                  {currentUser?.membershipLevel === 'gold' ? '8折' : '9折'}
                </Text>
              </View>
            )}
          </View>
        </View>
      )}

      <View className={styles.bottomBar}>
        <View className={styles.priceInfo}>
          <Text className={styles.priceLabel}>预估总价</Text>
          <Text className={styles.priceValue}>
            {formatPrice(totalPrice)}
            <Text className={styles.priceUnit}></Text>
          </Text>
        </View>
        <View
          className={classnames(styles.bookBtn, { [styles.disabled]: !canBook || loading })}
          onClick={handleBookClick}
        >
          {loading ? '处理中...' : '立即预订'}
        </View>
      </View>

      {showPaymentModal && (
        <View className={styles.paymentModal} onClick={() => setShowPaymentModal(false)}>
          <View className={styles.modalContent} onClick={e => e.stopPropagation()}>
            <View className={styles.modalHeader}>
              <Text className={styles.modalTitle}>确认支付</Text>
              <Text className={styles.closeBtn} onClick={() => setShowPaymentModal(false)}>
                ✕
              </Text>
            </View>

            <View className={styles.bookingSummary}>
              <View className={styles.summaryRow}>
                <Text className={styles.summaryLabel}>座位</Text>
                <Text className={styles.summaryValue}>
                  {selectedFloor?.name} {selectedZone?.name} {selectedSeat?.seatNumber}
                </Text>
              </View>
              <View className={styles.summaryRow}>
                <Text className={styles.summaryLabel}>时间</Text>
                <Text className={styles.summaryValue}>
                  {selectedDate} {selectedStartTime} - {endTime}
                </Text>
              </View>
              <View className={styles.summaryRow}>
                <Text className={styles.summaryLabel}>时长</Text>
                <Text className={styles.summaryValue}>{selectedDuration} 小时</Text>
              </View>
              <View className={styles.summaryRow}>
                <Text className={styles.summaryLabel}>应付金额</Text>
                <Text className={`${styles.summaryValue} ${styles.total}`}>
                  {formatPrice(totalPrice)}
                </Text>
              </View>
            </View>

            <View className={styles.paymentMethods}>
              <Text className={styles.methodTitle}>选择支付方式</Text>
              <View className={styles.methodList}>
                <View
                  className={classnames(styles.methodItem, { [styles.active]: paymentMethod === 'wechat' })}
                  onClick={() => setPaymentMethod('wechat')}
                >
                  <View className={styles.methodLeft}>
                    <View className={`${styles.methodIcon} ${styles.wechat}`}>💚</View>
                    <View className={styles.methodInfo}>
                      <Text className={styles.methodName}>微信支付</Text>
                      <Text className={styles.methodDesc}>推荐使用</Text>
                    </View>
                  </View>
                  <View className={classnames(styles.methodRadio, { [styles.active]: paymentMethod === 'wechat' })} />
                </View>

                <View
                  className={classnames(styles.methodItem, { [styles.active]: paymentMethod === 'alipay' })}
                  onClick={() => setPaymentMethod('alipay')}
                >
                  <View className={styles.methodLeft}>
                    <View className={`${styles.methodIcon} ${styles.alipay}`}>💙</View>
                    <View className={styles.methodInfo}>
                      <Text className={styles.methodName}>支付宝</Text>
                      <Text className={styles.methodDesc}>快速支付</Text>
                    </View>
                  </View>
                  <View className={classnames(styles.methodRadio, { [styles.active]: paymentMethod === 'alipay' })} />
                </View>

                <View
                  className={classnames(styles.methodItem, { [styles.active]: paymentMethod === 'balance' })}
                  onClick={() => setPaymentMethod('balance')}
                >
                  <View className={styles.methodLeft}>
                    <View className={`${styles.methodIcon} ${styles.balance}`}>💰</View>
                    <View className={styles.methodInfo}>
                      <Text className={styles.methodName}>余额支付</Text>
                      <Text className={styles.methodDesc}>
                        余额: {formatPrice(currentUser?.balance || 0)}
                      </Text>
                    </View>
                  </View>
                  <View className={classnames(styles.methodRadio, { [styles.active]: paymentMethod === 'balance' })} />
                </View>
              </View>
            </View>

            <View
              className={styles.confirmPayBtn}
              onClick={handlePayment}
            >
              {processing ? '支付中...' : `确认支付 ${formatPrice(totalPrice)}`}
            </View>
          </View>
        </View>
      )}
    </ScrollView>
  );
};

export default SeatSelectPage;
