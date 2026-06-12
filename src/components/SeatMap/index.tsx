import React from 'react';
import { View, Text } from '@tarojs/components';
import classnames from 'classnames';
import type { Seat, SeatStatus } from '@/types/seat';
import styles from './index.module.scss';

interface SeatMapProps {
  seats: Seat[];
  selectedSeatId?: string;
  onSeatClick?: (seat: Seat) => void;
}

const SeatMap: React.FC<SeatMapProps> = ({ seats, selectedSeatId, onSeatClick }) => {
  const rows = [...new Set(seats.map(s => s.position.row))].sort((a, b) => a - b);
  const cols = [...new Set(seats.map(s => s.position.col))].sort((a, b) => a - b);

  const getSeatAtPosition = (row: number, col: number) => {
    return seats.find(s => s.position.row === row && s.position.col === col);
  };

  const handleSeatClick = (seat: Seat) => {
    if (seat.status === 'available' && onSeatClick) {
      onSeatClick(seat);
    }
  };

  const getSeatColor = (status: SeatStatus, isSelected: boolean) => {
    if (isSelected) return '#2D5A27';
    const colors: Record<SeatStatus, string> = {
      available: '#52C41A',
      occupied: '#F53F3F',
      booked: '#FAAD14',
      maintenance: '#86909C'
    };
    return colors[status];
  };

  return (
    <View className={styles.container}>
      <View className={styles.legend}>
        <View className={styles.legendItem}>
          <View className={styles.legendDot} style={{ backgroundColor: '#52C41A' }} />
          <Text className={styles.legendText}>空闲</Text>
        </View>
        <View className={styles.legendItem}>
          <View className={styles.legendDot} style={{ backgroundColor: '#F53F3F' }} />
          <Text className={styles.legendText}>占用</Text>
        </View>
        <View className={styles.legendItem}>
          <View className={styles.legendDot} style={{ backgroundColor: '#FAAD14' }} />
          <Text className={styles.legendText}>已预订</Text>
        </View>
        <View className={styles.legendItem}>
          <View className={styles.legendDot} style={{ backgroundColor: '#86909C' }} />
          <Text className={styles.legendText}>维护中</Text>
        </View>
      </View>

      <View className={styles.screen}>
        <Text className={styles.screenText}>讲台 / 入口</Text>
      </View>

      <View className={styles.seatGrid}>
        {rows.map(row => (
          <View key={row} className={styles.seatRow}>
            {cols.map(col => {
              const seat = getSeatAtPosition(row, col);
              const isSelected = seat?.id === selectedSeatId;
              
              return (
                <View key={`${row}-${col}`} className={styles.seatCell}>
                  {seat && (
                    <View
                      className={classnames(
                        styles.seat,
                        { [styles.selected]: isSelected },
                        { [styles.clickable]: seat.status === 'available' }
                      )}
                      style={{
                        backgroundColor: getSeatColor(seat.status, isSelected),
                        opacity: seat.status === 'available' ? 1 : 0.6
                      }}
                      onClick={() => handleSeatClick(seat)}
                    >
                      <Text className={styles.seatNumber}>{seat.seatNumber.slice(-2)}</Text>
                      {seat.hasPower && <Text className={styles.seatIcon}>⚡</Text>}
                      {seat.hasWindow && <Text className={styles.seatIcon}>🪟</Text>}
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
};

export default SeatMap;
