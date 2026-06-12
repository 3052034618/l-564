export default defineAppConfig({
  pages: [
    'pages/home/index',
    'pages/booking/index',
    'pages/mine/index',
    'pages/admin/index',
    'pages/seat-select/index',
    'pages/study-report/index',
    'pages/locker/index',
    'pages/membership/index',
    'pages/booking-history/index',
    'pages/settings/index'
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#2D5A27',
    navigationBarTitleText: '共享自习室',
    navigationBarTextStyle: 'white',
    backgroundColor: '#F5F7F4'
  },
  tabBar: {
    color: '#86909C',
    selectedColor: '#2D5A27',
    backgroundColor: '#FFFFFF',
    borderStyle: 'black',
    list: [
      {
        pagePath: 'pages/home/index',
        text: '首页'
      },
      {
        pagePath: 'pages/booking/index',
        text: '预订'
      },
      {
        pagePath: 'pages/mine/index',
        text: '我的'
      },
      {
        pagePath: 'pages/admin/index',
        text: '管理'
      }
    ]
  }
})
