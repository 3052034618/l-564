import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, Button } from '@tarojs/components';
import Taro, { usePullDownRefresh } from '@tarojs/taro';
import classnames from 'classnames';
import { useSeatStore } from '@/store/useSeatStore';
import { useUserStore } from '@/store/useUserStore';
import HeatMap from '@/components/HeatMap';
import { formatPrice } from '@/utils/price';
import styles from './index.module.scss';

const HomePage: React.FC = () => {
  const {
    floors,
    zones,
    selectedFloorId,
    heatMapData,
    recommendedSlots,
    setSelectedFloor,
    fetchSeats
  } = useSeatStore();
  
  const { currentUser } = useUserStore();
  const [greeting, setGreeting] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 6) setGreeting('凌晨好');
    else if (hour < 9) setGreeting('早上好');
    else if (hour < 12) setGreeting('上午好');
    else if (hour < 14) setGreeting('中午好');
    else if (hour < 18) setGreeting('下午好');
    else if (hour < 22) setGreeting('晚上好');
    else setGreeting('夜深了');
    
    console.log('[HomePage] Page loaded, current user:', currentUser?.nickname);
  }, [currentUser]);

  usePullDownRefresh(async () => {
    try {
      await fetchSeats();
      console.log('[HomePage] Pull down refresh completed');
    } catch (error) {
      console.error('[HomePage] Refresh failed:', error);
    } finally {
      Taro.stopPullDownRefresh();
    }
  });

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await fetchSeats();
      console.log('[HomePage] Pull down refresh completed');
    } catch (error) {
      console.error('[HomePage] Refresh failed:', error);
    } finally {
      setRefreshing(false);
    }
  }, [fetchSeats]);

  const handleFloorClick = (floorId: string) => {
    setSelectedFloor(floorId);
    console.log('[HomePage] Floor selected:', floorId);
  };

  const handleZoneClick = (zoneId: string) => {
    useSeatStore.getState().setSelectedZone(zoneId);
    Taro.navigateTo({ url: '/pages/seat-select/index' });
  };

  const handleQuickBook = () => {
    Taro.navigateTo({ url: '/pages/seat-select/index' });
  };

  const handleRecommendClick = (slot: any) => {
    const store = useSeatStore.getState();
    store.setSelectedZone(slot.zoneId);
    store.setSelectedDate(slot.date);
    store.setSelectedStartTime(slot.startTime);
    store.setSelectedDuration(3);
    Taro.navigateTo({ url: '/pages/seat-select/index' });
  };

  const currentFloorZones = zones.filter(z => z.floorId === selectedFloorId);
  
  const zoneNameMap = zones.reduce((acc, zone) => {
    acc[zone.id] = zone.name;
    return acc;
  }, {} as Record<string, string>);

  const todayStudy = currentUser?.studyReport.weeklyData[6]?.hours || 0;
  const availableSeats = useSeatStore.getState().seats.filter(s => s.status === 'available').length;

  return (
    <ScrollView
      className={styles.container}
      scrollY
      enhanced
      showScrollbar={false}
    >
        <View className={styles.header}>
          <Text className={styles.greeting}>{greeting}，{currentUser?.nickname || '同学'}</Text>
          <Text className={styles.subGreeting}>今天也要加油学习哦 💪</Text>
          
          <View className={styles.headerStats}>
            <View className={styles.statItem}>
              <Text className={styles.statValue}>{todayStudy.toFixed(1)}h</Text>
              <Text className={styles.statLabel}>今日学习</Text>
            </View>
            <View className={styles.statItem}>
              <Text className={styles.statValue}>{availableSeats}</Text>
              <Text className={styles.statLabel}>空闲座位</Text>
            </View>
          </View>
          
          <Button className={styles.quickBookBtn} onClick={handleQuickBook}>
            快速预订
          </Button>
        </View>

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

        <View className={styles.sectionHeader}>
          <Text className={styles.sectionTitle}>学习区域</Text>
          <Text className={styles.viewAll}>共 {currentFloorZones.length} 个区域</Text>
        </View>

        <View className={styles.zoneGrid}>
          {currentFloorZones.map(zone => (
            <View
              key={zone.id}
              className={styles.zoneCard}
              onClick={() => handleZoneClick(zone.id)}
            >
              <Text className={styles.zoneName}>{zone.name}</Text>
              <Text className={styles.zoneDesc}>{zone.description}</Text>
              <Text className={styles.zoneSeats}>
                {zone.seatCount} 个座位 · {useSeatStore.getState().seats.filter(s => s.zoneId === zone.id && s.status === 'available').length} 空闲
              </Text>
              <View className={styles.zoneProgress}>
                <View
                  className={styles.zoneProgressFill}
                  style={{ width: `${zone.occupancyRate}%` }}
                />
              </View>
              <Text className={styles.zoneRate}>占用率 {zone.occupancyRate}%</Text>
            </View>
          ))}
        </View>

        <View className={styles.sectionHeader}>
          <Text className={styles.sectionTitle}>时段热力图</Text>
        </View>

        <View className={styles.heatMapCard}>
          <Text className={styles.heatMapTitle}>今日各区域时段热度</Text>
          <HeatMap
            data={heatMapData.filter(d => zones.some(z => z.id === d.zoneId && z.floorId === selectedFloorId))}
            zoneNameMap={zoneNameMap}
            startHour={6}
            endHour={22}
          />
        </View>

        <View className={styles.sectionHeader}>
          <Text className={styles.sectionTitle}>智能推荐</Text>
          <Text className={styles.viewAll}>为您精选</Text>
        </View>

        <View className={styles.recommendList}>
          {recommendedSlots.map((slot, index) => (
            <View
              key={index}
              className={styles.recommendCard}
              onClick={() => handleRecommendClick(slot)}
            >
              <View className={styles.recommendInfo}>
                <Text className={styles.recommendZone}>{slot.zoneName}</Text>
                <Text className={styles.recommendTime}>
                  {slot.date} {slot.startTime} - {slot.endTime}
                </Text>
                <View className={styles.recommendMeta}>
                  <Text className={styles.recommendSeats}>
                    剩余 {slot.availableSeats} 个座位
                  </Text>
                  {slot.discount && (
                    <Text className={styles.discountTag}>
                      省 {slot.discount}%
                    </Text>
                  )}
                </View>
              </View>
              <View className={styles.recommendPrice}>
                <Text className={styles.priceValue}>{formatPrice(slot.price)}</Text>
                <Text className={styles.priceLabel}>3小时</Text>
              </View>
              <Button className={styles.bookBtn}>
                预订
              </Button>
            </View>
          ))}
        </View>
      </ScrollView>
  );
};

export default HomePage;
