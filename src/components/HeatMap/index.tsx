import React from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import type { HeatMapData } from '@/types/seat';
import styles from './index.module.scss';

interface HeatMapProps {
  data: HeatMapData[];
  zoneNameMap: Record<string, string>;
  startHour?: number;
  endHour?: number;
}

const HeatMap: React.FC<HeatMapProps> = ({ data, zoneNameMap, startHour = 6, endHour = 23 }) => {
  const hours = Array.from({ length: endHour - startHour + 1 }, (_, i) => startHour + i);
  const zoneIds = [...new Set(data.map(d => d.zoneId))];

  const getHeatColor = (rate: number): string => {
    if (rate < 30) return '#E6F4EA';
    if (rate < 50) return '#A5D6A7';
    if (rate < 70) return '#52C41A';
    if (rate < 90) return '#2D5A27';
    return '#1A3A15';
  };

  const getHeatOpacity = (rate: number): number => {
    return Math.max(0.3, rate / 100);
  };

  return (
    <View className={styles.container}>
      <View className={styles.header}>
        <View className={styles.timeLabels}>
          {hours.map(hour => (
            <Text key={hour} className={styles.timeLabel}>
              {String(hour).padStart(2, '0')}
            </Text>
          ))}
        </View>
      </View>

      <ScrollView className={styles.scrollContainer} scrollX>
        <View className={styles.heatGrid}>
          {zoneIds.map(zoneId => (
            <View key={zoneId} className={styles.zoneRow}>
              <Text className={styles.zoneLabel} numberOfLines={1}>
                {zoneNameMap[zoneId] || zoneId}
              </Text>
              <View className={styles.heatCells}>
                {hours.map(hour => {
                  const cellData = data.find(d => d.zoneId === zoneId && d.hour === hour);
                  const rate = cellData?.occupancyRate || 0;
                  
                  return (
                    <View
                      key={hour}
                      className={styles.heatCell}
                      style={{
                        backgroundColor: getHeatColor(rate),
                        opacity: getHeatOpacity(rate)
                      }}
                    >
                      {rate >= 50 && (
                        <Text className={styles.heatText}>{rate}%</Text>
                      )}
                    </View>
                  );
                })}
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      <View className={styles.legend}>
        <Text className={styles.legendLabel}>热度低</Text>
        <View className={styles.legendGradient} />
        <Text className={styles.legendLabel}>热度高</Text>
      </View>
    </View>
  );
};

export default HeatMap;
