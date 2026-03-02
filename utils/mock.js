// utils/mock.js - 模拟数据（开发阶段使用，上线前替换为真实API）

const mockPhotographers = [
  {
    id: 'p001',
    name: '光影猎人',
    avatar: '/images/mock/avatar1.png',
    cover: '/images/mock/photo1.png',
    role: 'photographer',
    rating: 4.9,
    orderCount: 328,
    price: 599,
    priceUnit: '组',
    city: '上海',
    tags: ['二次元', 'JK', 'Lolita', '汉服'],
    specialties: ['Cosplay棚拍', '外景写真', '漫展跟拍'],
    description: '专注二次元摄影5年，擅长Cosplay棚拍和外景写真，后期调色风格多样。',
    photos: [
      '/images/mock/photo1.png',
      '/images/mock/photo2.png',
      '/images/mock/photo3.png',
      '/images/mock/photo4.png',
      '/images/mock/photo5.png',
      '/images/mock/photo6.png'
    ],
    schedule: {
      '2026-03-05': [
        { time: '09:00-12:00', status: 'available', price: 599 },
        { time: '14:00-17:00', status: 'booked', price: 599 },
        { time: '18:00-21:00', status: 'available', price: 699 }
      ],
      '2026-03-06': [
        { time: '09:00-12:00', status: 'available', price: 599 },
        { time: '14:00-17:00', status: 'available', price: 599 }
      ],
      '2026-03-07': [
        { time: '10:00-13:00', status: 'available', price: 699 },
        { time: '14:00-17:00', status: 'available', price: 599 }
      ]
    }
  },
  {
    id: 'p002',
    name: '次元捕手',
    avatar: '/images/mock/avatar2.png',
    cover: '/images/mock/photo3.png',
    role: 'photographer',
    rating: 4.8,
    orderCount: 215,
    price: 799,
    priceUnit: '组',
    city: '北京',
    tags: ['Cosplay', '特效', '棚拍'],
    specialties: ['特效后期', 'CG风格', '概念摄影'],
    description: '擅长特效合成与CG风格后期，让你的cos作品如同从游戏中走出。',
    photos: [
      '/images/mock/photo3.png',
      '/images/mock/photo4.png',
      '/images/mock/photo5.png'
    ],
    schedule: {
      '2026-03-05': [
        { time: '10:00-13:00', status: 'available', price: 799 },
        { time: '14:00-17:00', status: 'available', price: 799 }
      ],
      '2026-03-08': [
        { time: '09:00-12:00', status: 'available', price: 899 },
        { time: '14:00-17:00', status: 'booked', price: 799 }
      ]
    }
  },
  {
    id: 'p003',
    name: '幻境摄影',
    avatar: '/images/mock/avatar3.png',
    cover: '/images/mock/photo5.png',
    role: 'photographer',
    rating: 4.7,
    orderCount: 156,
    price: 499,
    priceUnit: '组',
    city: '广州',
    tags: ['清新', '日系', 'JK'],
    specialties: ['日系写真', '校园风', '小清新'],
    description: '日系清新风格摄影师，擅长自然光拍摄，让每一张照片都充满故事感。',
    photos: [
      '/images/mock/photo2.png',
      '/images/mock/photo6.png',
      '/images/mock/photo1.png'
    ],
    schedule: {
      '2026-03-06': [
        { time: '09:00-12:00', status: 'available', price: 499 },
        { time: '14:00-17:00', status: 'available', price: 499 },
        { time: '18:00-20:00', status: 'available', price: 399 }
      ]
    }
  },
  {
    id: 'p004',
    name: '织梦社',
    avatar: '/images/mock/avatar1.png',
    cover: '/images/mock/photo2.png',
    role: 'photographer',
    rating: 4.9,
    orderCount: 512,
    price: 899,
    priceUnit: '组',
    city: '成都',
    tags: ['Cosplay', 'Lolita', '棚拍'],
    specialties: ['Lolita棚拍', '暗黑哥特', '概念写真'],
    description: '成都Top棚拍团队，自有200平专业影棚，多种场景随心切换。',
    photos: [
      '/images/mock/photo4.png',
      '/images/mock/photo1.png',
      '/images/mock/photo3.png'
    ],
    schedule: {
      '2026-03-05': [
        { time: '10:00-13:00', status: 'available', price: 899 },
        { time: '14:00-17:00', status: 'available', price: 899 }
      ]
    }
  },
  {
    id: 'p005',
    name: '漫拍小分队',
    avatar: '/images/mock/avatar2.png',
    cover: '/images/mock/photo4.png',
    role: 'photographer',
    rating: 4.6,
    orderCount: 87,
    price: 399,
    priceUnit: '组',
    city: '杭州',
    tags: ['漫展跟拍', 'Cosplay', '外景'],
    specialties: ['漫展跟拍', '返图快', '修图精致'],
    description: '漫展跟拍达人，当天返图，擅长抓拍精彩瞬间，让你的漫展之旅不留遗憾。',
    photos: [
      '/images/mock/photo5.png',
      '/images/mock/photo2.png'
    ],
    schedule: {
      '2026-03-07': [
        { time: '09:00-18:00', status: 'available', price: 399 }
      ]
    }
  },
  {
    id: 'p006',
    name: '锦衣阁影像',
    avatar: '/images/mock/avatar3.png',
    cover: '/images/mock/photo6.png',
    role: 'photographer',
    rating: 4.8,
    orderCount: 243,
    price: 699,
    priceUnit: '组',
    city: '西安',
    tags: ['汉服', '古风', '外景'],
    specialties: ['汉服写真', '古风外景', '传统文化'],
    description: '专注汉服与古风摄影，在西安各大古迹取景，还原千年风华。',
    photos: [
      '/images/mock/photo6.png',
      '/images/mock/photo1.png',
      '/images/mock/photo5.png'
    ],
    schedule: {
      '2026-03-06': [
        { time: '08:00-11:00', status: 'available', price: 699 },
        { time: '15:00-18:00', status: 'available', price: 699 }
      ]
    }
  },
  {
    id: 'p007',
    name: '像素工坊',
    avatar: '/images/mock/avatar1.png',
    cover: '/images/mock/photo3.png',
    role: 'photographer',
    rating: 4.5,
    orderCount: 64,
    price: 349,
    priceUnit: '组',
    city: '深圳',
    tags: ['JK', '外景', '日系'],
    specialties: ['JK制服', '校园日常', '日系胶片'],
    description: '新锐摄影师，日系胶片感调色，记录青春最美好的样子。',
    photos: [
      '/images/mock/photo2.png',
      '/images/mock/photo4.png'
    ],
    schedule: {
      '2026-03-05': [
        { time: '14:00-17:00', status: 'available', price: 349 }
      ]
    }
  },
  {
    id: 'p008',
    name: '星轨视觉',
    avatar: '/images/mock/avatar2.png',
    cover: '/images/mock/photo1.png',
    role: 'photographer',
    rating: 4.9,
    orderCount: 478,
    price: 1299,
    priceUnit: '组',
    city: '上海',
    tags: ['Cosplay', '棚拍', '特效'],
    specialties: ['大片级后期', '电影光效', 'CG合成'],
    description: '业内顶级后期团队，电影级布光与CG合成，打造殿堂级Cosplay大片。',
    photos: [
      '/images/mock/photo1.png',
      '/images/mock/photo3.png',
      '/images/mock/photo5.png'
    ],
    schedule: {
      '2026-03-08': [
        { time: '10:00-13:00', status: 'available', price: 1299 },
        { time: '14:00-17:00', status: 'available', price: 1299 }
      ]
    }
  }
];

const mockCosers = [
  {
    id: 'c001',
    name: '星璃',
    avatar: '/images/mock/avatar4.png',
    cover: '/images/mock/photo2.png',
    role: 'coser',
    followers: 12800,
    likeCount: 56000,
    city: '上海',
    tags: ['原神', '明日方舟', '崩坏星穹铁道'],
    description: '全职Coser，主cos原神和崩铁角色，约拍私信~',
    photos: [
      { id: 'img001', url: '/images/mock/photo1.png', title: '雷电将军cos', likes: 2340, character: '雷电将军', series: '原神', createTime: '2026-02-28' },
      { id: 'img002', url: '/images/mock/photo2.png', title: '甘雨cos', likes: 1890, character: '甘雨', series: '原神', createTime: '2026-02-25' },
      { id: 'img003', url: '/images/mock/photo3.png', title: '银狼cos', likes: 3210, character: '银狼', series: '崩坏星穹铁道', createTime: '2026-02-20' }
    ]
  },
  {
    id: 'c002',
    name: '月华',
    avatar: '/images/mock/avatar5.png',
    cover: '/images/mock/photo4.png',
    role: 'coser',
    followers: 8600,
    likeCount: 34500,
    city: '成都',
    tags: ['蔚蓝档案', 'Lolita', 'JK'],
    description: '兼职Coser，擅长蔚蓝档案和各种JK制服。',
    photos: [
      { id: 'img004', url: '/images/mock/photo4.png', title: '爱丽丝cos', likes: 1560, character: '爱丽丝', series: '蔚蓝档案', createTime: '2026-02-27' },
      { id: 'img005', url: '/images/mock/photo5.png', title: 'JK制服写真', likes: 2100, character: '', series: 'JK', createTime: '2026-02-22' }
    ]
  },
  {
    id: 'c003',
    name: '云深',
    avatar: '/images/mock/avatar6.png',
    cover: '/images/mock/photo6.png',
    role: 'coser',
    followers: 5200,
    likeCount: 18900,
    city: '杭州',
    tags: ['古风', '汉服', '剑网三'],
    description: '古风Coser，热爱汉服文化和古风摄影。',
    photos: [
      { id: 'img006', url: '/images/mock/photo6.png', title: '汉服写真', likes: 980, character: '', series: '汉服', createTime: '2026-02-26' }
    ]
  },
  {
    id: 'c004',
    name: '绯樱',
    avatar: '/images/mock/avatar4.png',
    cover: '/images/mock/photo1.png',
    role: 'coser',
    followers: 23500,
    likeCount: 98000,
    city: '北京',
    tags: ['原神', '崩坏星穹铁道', 'Lolita'],
    description: '资深Coser，原神全角色挑战中，擅长华丽风格和道具制作。',
    photos: [
      { id: 'img007', url: '/images/mock/photo1.png', title: '神里绫华cos', likes: 4520, character: '神里绫华', series: '原神', createTime: '2026-02-26' },
      { id: 'img008', url: '/images/mock/photo3.png', title: '花火cos', likes: 3870, character: '花火', series: '崩坏星穹铁道', createTime: '2026-02-18' }
    ]
  },
  {
    id: 'c005',
    name: '桃酥',
    avatar: '/images/mock/avatar5.png',
    cover: '/images/mock/photo5.png',
    role: 'coser',
    followers: 6300,
    likeCount: 27400,
    city: '广州',
    tags: ['JK', 'Lolita', '蔚蓝档案'],
    description: 'JK/Lo娘，日常约拍欢迎私信，广州地区优先~',
    photos: [
      { id: 'img009', url: '/images/mock/photo5.png', title: 'JK水手服', likes: 1780, character: '', series: 'JK', createTime: '2026-02-24' },
      { id: 'img010', url: '/images/mock/photo4.png', title: 'Lolita茶会', likes: 2030, character: '', series: 'Lolita', createTime: '2026-02-19' }
    ]
  },
  {
    id: 'c006',
    name: '鹤归',
    avatar: '/images/mock/avatar6.png',
    cover: '/images/mock/photo6.png',
    role: 'coser',
    followers: 15600,
    likeCount: 72000,
    city: '西安',
    tags: ['汉服', '古风', '明日方舟'],
    description: '古风汉服Coser，日常在西安各大古迹拍摄，也接明日方舟相关cos。',
    photos: [
      { id: 'img011', url: '/images/mock/photo6.png', title: '唐风汉服写真', likes: 3400, character: '', series: '汉服', createTime: '2026-02-23' },
      { id: 'img012', url: '/images/mock/photo2.png', title: '阿米娅cos', likes: 2560, character: '阿米娅', series: '明日方舟', createTime: '2026-02-15' }
    ]
  },
  {
    id: 'c007',
    name: '千夏',
    avatar: '/images/mock/avatar4.png',
    cover: '/images/mock/photo3.png',
    role: 'coser',
    followers: 31200,
    likeCount: 145000,
    city: '上海',
    tags: ['崩坏星穹铁道', '原神', '蔚蓝档案'],
    description: '全职Coser+UP主，崩铁和原神双厨狂喜，B站同名账号。',
    photos: [
      { id: 'img013', url: '/images/mock/photo3.png', title: '黑天鹅cos', likes: 5680, character: '黑天鹅', series: '崩坏星穹铁道', createTime: '2026-02-27' },
      { id: 'img014', url: '/images/mock/photo1.png', title: '纳西妲cos', likes: 4230, character: '纳西妲', series: '原神', createTime: '2026-02-21' }
    ]
  },
  {
    id: 'c008',
    name: '锦鲤',
    avatar: '/images/mock/avatar5.png',
    cover: '/images/mock/photo4.png',
    role: 'coser',
    followers: 4100,
    likeCount: 15600,
    city: '南京',
    tags: ['明日方舟', '原神', '古风'],
    description: '明日方舟重度玩家，也cos原神和古风角色，道具全部手作。',
    photos: [
      { id: 'img015', url: '/images/mock/photo4.png', title: '德克萨斯cos', likes: 1340, character: '德克萨斯', series: '明日方舟', createTime: '2026-02-25' }
    ]
  },
  {
    id: 'c009',
    name: '霜糖',
    avatar: '/images/mock/avatar6.png',
    cover: '/images/mock/photo5.png',
    role: 'coser',
    followers: 9800,
    likeCount: 41000,
    city: '深圳',
    tags: ['Lolita', 'JK', '崩坏星穹铁道'],
    description: 'Lo娘+Coser，甜系风格为主，也会cos崩铁可爱系角色。',
    photos: [
      { id: 'img016', url: '/images/mock/photo5.png', title: 'Angelic Pretty', likes: 2890, character: '', series: 'Lolita', createTime: '2026-02-26' },
      { id: 'img017', url: '/images/mock/photo3.png', title: '三月七cos', likes: 3150, character: '三月七', series: '崩坏星穹铁道', createTime: '2026-02-20' }
    ]
  },
  {
    id: 'c010',
    name: '沐白',
    avatar: '/images/mock/avatar4.png',
    cover: '/images/mock/photo1.png',
    role: 'coser',
    followers: 18400,
    likeCount: 83000,
    city: '成都',
    tags: ['蔚蓝档案', '明日方舟', 'JK'],
    description: '蔚蓝档案死忠粉，同时也热爱明日方舟，偶尔拍JK日常。',
    photos: [
      { id: 'img018', url: '/images/mock/photo1.png', title: '白子cos', likes: 4670, character: '白子', series: '蔚蓝档案', createTime: '2026-02-28' },
      { id: 'img019', url: '/images/mock/photo2.png', title: '能天使cos', likes: 2340, character: '能天使', series: '明日方舟', createTime: '2026-02-16' }
    ]
  }
];

// 首页瀑布流图片数据
const mockFeedPhotos = [
  { id: 'f001', url: '/images/mock/photo1.png', title: '雷电将军 · 薙草之稻光', author: '星璃', authorAvatar: '/images/mock/avatar4.png', likes: 2340, width: 600, height: 800 },
  { id: 'f002', url: '/images/mock/photo2.png', title: '甘雨 · 璃月仙鹤', author: '月华', authorAvatar: '/images/mock/avatar5.png', likes: 1890, width: 600, height: 750 },
  { id: 'f003', url: '/images/mock/photo3.png', title: '银狼 · 虚拟世界', author: '星璃', authorAvatar: '/images/mock/avatar4.png', likes: 3210, width: 600, height: 900 },
  { id: 'f004', url: '/images/mock/photo4.png', title: '蔚蓝档案 · 爱丽丝', author: '月华', authorAvatar: '/images/mock/avatar5.png', likes: 1560, width: 600, height: 700 },
  { id: 'f005', url: '/images/mock/photo5.png', title: 'JK少女 · 春日限定', author: '云深', authorAvatar: '/images/mock/avatar6.png', likes: 2100, width: 600, height: 850 },
  { id: 'f006', url: '/images/mock/photo6.png', title: '汉服 · 踏雪寻梅', author: '云深', authorAvatar: '/images/mock/avatar6.png', likes: 980, width: 600, height: 780 },
  { id: 'f007', url: '/images/mock/photo1.png', title: '明日方舟 · 阿米娅', author: '星璃', authorAvatar: '/images/mock/avatar4.png', likes: 1740, width: 600, height: 820 },
  { id: 'f008', url: '/images/mock/photo3.png', title: '原神 · 纳西妲', author: '月华', authorAvatar: '/images/mock/avatar5.png', likes: 2680, width: 600, height: 760 }
];

// 分类标签
const categories = [
  { id: 'all', name: '全部' },
  { id: 'cosplay', name: 'Cosplay' },
  { id: 'jk', name: 'JK' },
  { id: 'lolita', name: 'Lolita' },
  { id: 'hanfu', name: '汉服' },
  { id: 'genshin', name: '原神' },
  { id: 'starrail', name: '崩铁' },
  { id: 'arknights', name: '明日方舟' },
  { id: 'bluearchive', name: '蔚蓝档案' }
];

module.exports = {
  mockPhotographers,
  mockCosers,
  mockFeedPhotos,
  categories
};
