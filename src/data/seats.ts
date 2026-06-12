import type { Floor, Zone, Seat, HeatMapData, RecommendedSlot } from '@/types/seat';

export const mockFloors: Floor[] = [
  {
    id: 'floor-1',
    name: '1楼',
    floorNumber: 1,
    zones: [
      { id: 'zone-1-1', name: '安静学习区', floorId: 'floor-1', description: '适合沉浸式学习', seatCount: 40, occupancyRate: 75 },
      { id: 'zone-1-2', name: '讨论交流区', floorId: 'floor-1', description: '允许小声讨论', seatCount: 30, occupancyRate: 45 }
    ]
  },
  {
    id: 'floor-2',
    name: '2楼',
    floorNumber: 2,
    zones: [
      { id: 'zone-2-1', name: 'VIP尊享区', floorId: 'floor-2', description: '独立隔间，私密安静', seatCount: 20, occupancyRate: 90 },
      { id: 'zone-2-2', name: '景观座位区', floorId: 'floor-2', description: '靠窗视野好', seatCount: 25, occupancyRate: 60 }
    ]
  },
  {
    id: 'floor-3',
    name: '3楼',
    floorNumber: 3,
    zones: [
      { id: 'zone-3-1', name: '考研冲刺区', floorId: 'floor-3', description: '24小时开放', seatCount: 50, occupancyRate: 85 },
      { id: 'zone-3-2', name: '舒适休闲区', floorId: 'floor-3', description: '沙发座椅，轻松学习', seatCount: 35, occupancyRate: 30 }
    ]
  }
];

export const mockZones: Zone[] = mockFloors.flatMap(floor => floor.zones);

const generateSeats = (zoneId: string, floorId: string, count: number, startRow: number): Seat[] => {
  const seats: Seat[] = [];
  const statuses: Seat['status'][] = ['available', 'occupied', 'booked', 'available', 'available', 'occupied', 'available', 'maintenance'];
  const types: Seat['type'][] = ['single', 'single', 'single', 'silent', 'single', 'double', 'premium', 'single'];
  
  for (let i = 0; i < count; i++) {
    const row = startRow + Math.floor(i / 5);
    const col = (i % 5) + 1;
    seats.push({
      id: `seat-${zoneId}-${i + 1}`,
      seatNumber: `${zoneId.split('-').slice(1).join('')}${String(i + 1).padStart(2, '0')}`,
      zoneId,
      floorId,
      status: statuses[i % statuses.length],
      type: types[i % types.length],
      hasPower: Math.random() > 0.3,
      hasWindow: col === 1 || col === 5,
      pricePerHour: types[i % types.length] === 'premium' ? 15 : types[i % types.length] === 'silent' ? 12 : 8,
      isPremium: types[i % types.length] === 'premium',
      position: { row, col }
    });
  }
  return seats;
};

export const mockSeats: Seat[] = [
  ...generateSeats('zone-1-1', 'floor-1', 40, 1),
  ...generateSeats('zone-1-2', 'floor-1', 30, 10),
  ...generateSeats('zone-2-1', 'floor-2', 20, 1),
  ...generateSeats('zone-2-2', 'floor-2', 25, 5),
  ...generateSeats('zone-3-1', 'floor-3', 50, 1),
  ...generateSeats('zone-3-2', 'floor-3', 35, 12)
];

export const mockHeatMapData: HeatMapData[] = [];
for (let hour = 6; hour <= 23; hour++) {
  mockZones.forEach(zone => {
    const baseRate = hour >= 9 && hour <= 12 ? 80 : hour >= 14 && hour <= 18 ? 85 : hour >= 19 && hour <= 22 ? 90 : 40;
    mockHeatMapData.push({
      zoneId: zone.id,
      hour,
      occupancyRate: Math.min(100, baseRate + Math.floor(Math.random() * 20 - 10))
    });
  });
}

export const mockRecommendedSlots: RecommendedSlot[] = [
  { zoneId: 'zone-1-1', zoneName: '安静学习区', date: '2026-06-12', startTime: '14:00', endTime: '17:00', availableSeats: 12, price: 24, discount: 10 },
  { zoneId: 'zone-3-2', zoneName: '舒适休闲区', date: '2026-06-12', startTime: '10:00', endTime: '13:00', availableSeats: 18, price: 18, discount: 15 },
  { zoneId: 'zone-2-2', zoneName: '景观座位区', date: '2026-06-13', startTime: '09:00', endTime: '12:00', availableSeats: 8, price: 30 },
  { zoneId: 'zone-1-2', zoneName: '讨论交流区', date: '2026-06-12', startTime: '16:00', endTime: '19:00', availableSeats: 15, price: 20, discount: 8 }
];
