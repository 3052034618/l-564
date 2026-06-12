import React from 'react';
import { View, Text } from '@tarojs/components';
import classnames from 'classnames';
import styles from './index.module.scss';

interface BarChartProps {
  data: { label: string; value: number; color?: string }[];
  maxValue?: number;
  showValue?: boolean;
  height?: number;
}

export const BarChart: React.FC<BarChartProps> = ({ data, maxValue, showValue = true, height = 200 }) => {
  const max = maxValue || Math.max(...data.map(d => d.value)) * 1.1;
  
  return (
    <View className={styles.chartContainer} style={{ height: `${height}rpx` }}>
      <View className={styles.bars}>
        {data.map((item, index) => {
          const barHeight = (item.value / max) * 100;
          return (
            <View key={index} className={styles.barWrapper}>
              {showValue && (
                <Text className={styles.barValue}>{item.value}</Text>
              )}
              <View className={styles.barTrack}>
                <View
                  className={styles.barFill}
                  style={{
                    height: `${barHeight}%`,
                    backgroundColor: item.color || '#2D5A27'
                  }}
                />
              </View>
              <Text className={styles.barLabel}>{item.label}</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
};

interface LineChartProps {
  data: { label: string; value: number }[];
  color?: string;
  showDots?: boolean;
  height?: number;
}

export const LineChart: React.FC<LineChartProps> = ({ data, color = '#2D5A27', showDots = true, height = 200 }) => {
  const max = Math.max(...data.map(d => d.value)) * 1.1;
  const min = 0;
  const range = max - min;
  
  const points = data.map((item, index) => {
    const x = (index / (data.length - 1)) * 100;
    const y = ((max - item.value) / range) * 100;
    return { x, y, value: item.value, label: item.label };
  });
  
  const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaD = `${pathD} L 100 100 L 0 100 Z`;
  
  return (
    <View className={classnames(styles.chartContainer, styles.lineChart)} style={{ height: `${height}rpx` }}>
      <svg className={styles.svg} viewBox="0 0 100 100" preserveAspectRatio="none">
        <defs>
          <linearGradient id="lineGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={color} stopOpacity="0.3" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={areaD} fill="url(#lineGradient)" />
        <path d={pathD} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        {showDots && points.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r="1.5" fill={color} />
        ))}
      </svg>
      <View className={styles.xAxis}>
        {data.map((item, i) => (
          <Text key={i} className={styles.xLabel}>{item.label}</Text>
        ))}
      </View>
    </View>
  );
};

interface DonutChartProps {
  data: { name: string; value: number; color: string }[];
  size?: number;
  showLegend?: boolean;
}

export const DonutChart: React.FC<DonutChartProps> = ({ data, size = 200, showLegend = true }) => {
  const total = data.reduce((sum, d) => sum + d.value, 0);
  let currentAngle = 0;
  
  return (
    <View className={styles.donutContainer}>
      <View className={styles.donutWrapper} style={{ width: `${size}rpx`, height: `${size}rpx` }}>
        <svg className={styles.svg} viewBox="0 0 42 42">
          <circle cx="21" cy="21" r="15.9155" fill="none" stroke="#F2F3F5" strokeWidth="6" />
          {data.map((item, i) => {
            const angle = (item.value / total) * 360;
            const startAngle = currentAngle;
            currentAngle += angle;
            
            const start = polarToCartesian(21, 21, 15.9155, startAngle);
            const end = polarToCartesian(21, 21, 15.9155, startAngle + angle);
            const largeArcFlag = angle > 180 ? 1 : 0;
            
            const d = `M ${start.x} ${start.y} A 15.9155 15.9155 0 ${largeArcFlag} 1 ${end.x} ${end.y}`;
            
            return (
              <path key={i} d={d} fill="none" stroke={item.color} strokeWidth="6" />
            );
          })}
        </svg>
        <View className={styles.centerText}>
          <Text className={styles.centerValue}>{total}</Text>
          <Text className={styles.centerLabel}>总计</Text>
        </View>
      </View>
      {showLegend && (
        <View className={styles.legend}>
          {data.map((item, i) => (
            <View key={i} className={styles.legendItem}>
              <View className={styles.legendDot} style={{ backgroundColor: item.color }} />
              <Text className={styles.legendName}>{item.name}</Text>
              <Text className={styles.legendValue}>{item.value}h ({((item.value / total) * 100).toFixed(1)}%)</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
};

function polarToCartesian(centerX: number, centerY: number, radius: number, angleInDegrees: number) {
  const angleInRadians = (angleInDegrees - 90) * Math.PI / 180.0;
  return {
    x: centerX + (radius * Math.cos(angleInRadians)),
    y: centerY + (radius * Math.sin(angleInRadians))
  };
}
