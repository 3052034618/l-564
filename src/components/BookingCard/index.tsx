import React from 'react';
import { View, Text, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import type { Booking } from '@/types/booking';
import StatusBadge from '@/components/StatusBadge';
import { formatDuration } from '@/utils/time';
import { formatPrice } from '@/utils/price';
import styles from './index.module.scss';

interface BookingCardProps {
  booking: Booking;
  onCheckIn?: (id: string) => void;
  onCheckOut?: (id: string) => void;
  onCancel?: (id: string) => void;
  onRenew?: (id: string) => void;
  onPay?: (id: string) => void;
}

const statusTextMap: Record<Booking['status'], string> = {
  pending: '待确认',
  confirmed: '待支付',
  paid: '已支付',
  checked_in: '进行中',
  completed: '已完成',
  cancelled: '已取消',
  expired: '已过期'
};

const BookingCard: React.FC<BookingCardProps> = ({
  booking,
  onCheckIn,
  onCheckOut,
  onCancel,
  onRenew,
  onPay
}) => {
  const showActions = () => {
    const actions: { label: string; onClick: () => void; type: 'primary' | 'secondary' | 'danger' }[] = [];
    
    if (booking.status === 'confirmed') {
      actions.push({ label: '去支付', onClick: () => onPay?.(booking.id), type: 'primary' });
      actions.push({ label: '取消预订', onClick: () => onCancel?.(booking.id), type: 'danger' });
    }
    
    if (booking.status === 'paid') {
      actions.push({ label: '扫码签到', onClick: () => onCheckIn?.(booking.id), type: 'primary' });
      actions.push({ label: '取消预订', onClick: () => onCancel?.(booking.id), type: 'danger' });
    }
    
    if (booking.status === 'checked_in') {
      actions.push({ label: '续时', onClick: () => onRenew?.(booking.id), type: 'secondary' });
      actions.push({ label: '签退', onClick: () => onCheckOut?.(booking.id), type: 'primary' });
    }
    
    return actions;
  };

  const handleShowQR = () => {
    Taro.showModal({
      title: '签到二维码',
      content: booking.qrCode,
      showCancel: false
    });
  };

  const actions = showActions();

  return (
    <View className={styles.card}>
      <View className={styles.header}>
        <View className={styles.location}>
          <Text className={styles.floor}>{booking.floorName}</Text>
          <Text className={styles.zone}>{booking.zoneName}</Text>
          <Text className={styles.seat}>{booking.seatNumber}号座</Text>
        </View>
        <StatusBadge status={booking.status} text={statusTextMap[booking.status]} size="small" />
      </View>

      <View className={styles.info}>
        <View className={styles.infoRow}>
          <Text className={styles.label}>日期</Text>
          <Text className={styles.value}>{booking.date}</Text>
        </View>
        <View className={styles.infoRow}>
          <Text className={styles.label}>时间</Text>
          <Text className={styles.value}>{booking.startTime} - {booking.endTime}</Text>
        </View>
        <View className={styles.infoRow}>
          <Text className={styles.label}>时长</Text>
          <Text className={styles.value}>{formatDuration(booking.duration)}</Text>
        </View>
        {booking.checkInTime && (
          <View className={styles.infoRow}>
            <Text className={styles.label}>签到时间</Text>
            <Text className={styles.value}>{booking.checkInTime}</Text>
          </View>
        )}
      </View>

      <View className={styles.footer}>
        <View className={styles.footerMain}>
          <View className={styles.priceRow}>
            <Text className={styles.priceLabel}>费用</Text>
            <Text className={styles.price}>{formatPrice(booking.totalPrice)}</Text>
            {booking.paidAmount > 0 && (
              <Text className={styles.paid}>已付 {formatPrice(booking.paidAmount)}</Text>
            )}
          </View>

          {(booking.status === 'paid' || booking.status === 'checked_in') && (
            <Button className={styles.qrBtn} onClick={handleShowQR}>
              签到码
            </Button>
          )}
        </View>
        {booking.status === 'expired' && booking.paidAmount > 0 && booking.paidAmount < booking.totalPrice && (
          <View className={styles.expiredInfo}>
            <Text className={styles.expiredText}>
              超时未签到，扣除违约金 {formatPrice(booking.paidAmount)}，已退还 {formatPrice(booking.totalPrice - booking.paidAmount)}
            </Text>
          </View>
        )}
      </View>

      {actions.length > 0 && (
        <View className={styles.actions}>
          {actions.map((action, index) => (
            <Button
              key={index}
              className={classnames(
                styles.actionBtn,
                styles[action.type]
              )}
              onClick={action.onClick}
            >
              {action.label}
            </Button>
          ))}
        </View>
      )}
    </View>
  );
};

export default BookingCard;
