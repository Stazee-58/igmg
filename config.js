export default {
  // 'fake': giao diện giả lập Instagram ngay trên web (mặc định, cho phép giả ngày đăng)
  // 'post': giao diện mạng xã hội mây nội bộ kèm bài đăng
  // 'ig': diễn trên Instagram thật (hiện gợi ý vị trí trong Lưu trữ ở ô "bài viết")
  mode: 'fake',
  // Cấu hình riêng cho giao diện giả lập Instagram (mode: 'fake')
  fake: {
    category: 'Nghệ sĩ',
    location: 'Sài Gòn',
    postsCount: null, // null => tự tính = fillers.length + 1
    dateFormat: 'vi', // 'vi' => "12 tháng 6, 2021", 'en' => "June 12, 2021"
    highlights: [
      { label: 'Sài Gòn', emoji: '🌆', bg: 'linear-gradient(145deg, #2C3E50 0%, #4CA1AF 100%)' },
      { label: 'Hậu trường', emoji: '🎩', bg: 'linear-gradient(145deg, #434343 0%, #1F1F1F 100%)' },
      { label: 'Du lịch', emoji: '✈️', bg: 'linear-gradient(145deg, #0E9F9A 0%, #2B6CB0 100%)' },
      { label: 'Bạn bè', emoji: '🫶', bg: 'linear-gradient(145deg, #D38312 0%, #A83279 100%)' },
    ],
    nextPost: {
      fillerIndex: 1,
      likes: '873',
      caption: 'Chiều muộn 🌅',
      date: '2021-05-30',
    },
  },
  // 'asc': A bích nằm đầu tiên (ô trên-trái) trong Kho lưu trữ. Nếu ngược lại, đổi thành 'desc'
  archiveOrder: 'asc',
  // Caption dùng khi đăng 52 bài lên Instagram thật
  igCaption: 'Chụp ngày 12.6.2021. Một ngày nào đó, bạn sẽ nghĩ đến lá này. 🔮',
  appName: 'mây',
  username: 'ao.thuat.gia',
  displayName: 'Minh Ảo Thuật',
  bio: '✨ Ảo thuật đường phố\n📍 Sài Gòn',
  avatar: 'img/avatar.svg',
  stats: {
    followers: '1.248',
    following: '310',
  },
  postDate: '2021-06-12',
  // Ghi đè ngày riêng cho từng lá bài nếu cần, ví dụ: { '12-3': '2019-11-04' }
  dates: {},
  likes: '1.204',
  commentsCount: 48,
  caption: 'Một ngày nào đó, bạn sẽ nghĩ đến lá\u00A0này.\u00A0🔮',
  comments: [
    { user: 'linh.tran', text: 'Ủa chụp hồi nào vậy anh? Nhìn bí ẩn ghê 😄' },
    { user: 'hoang.nguyen', text: 'Lá bài này nhìn quen quen...' },
    { user: 'thanh.vy', text: 'Đúng cái vibe tối Sài Gòn luôn ✨' },
  ],
  // Đổi thành `code => \`cards/${code}.jpg\`` nếu bạn thay bằng ảnh chụp thật
  cardPath: (code) => `cards/${code}.svg`,
  haptics: true,
  // Để trông thật hơn, chép ảnh của bạn vào img/feed/ rồi thêm img: 'img/feed/1.jpg' vào từng mục.
  // Khi có img, ô sẽ hiển thị ảnh thật thay vì màu nền và emoji.
  fillers: [
    { bg: 'linear-gradient(145deg, #2C3E50 0%, #4CA1AF 100%)', label: '☕', sub: 'Sáng Q1' },
    { bg: 'linear-gradient(145deg, #F2994A 0%, #F2C94C 100%)', label: '🌅', sub: 'Chiều muộn' },
    { bg: 'linear-gradient(145deg, #134E5E 0%, #71B280 100%)', label: '🌿', sub: 'Đà Lạt' },
    { bg: 'linear-gradient(145deg, #434343 0%, #1F1F1F 100%)', label: '🎩', sub: 'Đạo cụ' },
    { bg: 'linear-gradient(145deg, #0E9F9A 0%, #2B6CB0 100%)', label: '🌊', sub: 'Vũng Tàu' },
    { bg: 'linear-gradient(145deg, #D38312 0%, #A83279 100%)', label: '🎶', sub: 'Phố đi bộ' },
    { bg: 'linear-gradient(145deg, #536976 0%, #292E49 100%)', label: '🌙', sub: 'Đêm mưa' },
    { bg: 'linear-gradient(145deg, #C9D6FF 0%, #E2E2E2 100%)', label: '☁️', sub: 'Mây trôi', darkText: true },
    { bg: 'linear-gradient(145deg, #614385 0%, #516395 100%)', label: '✨', sub: 'Hậu trường' },
    { bg: 'linear-gradient(145deg, #8E6E53 0%, #C7A27C 100%)', label: '📖', sub: 'Sổ tay' },
    { bg: 'linear-gradient(145deg, #1D4350 0%, #A43931 100%)', label: '🍜', sub: 'Ăn khuya' },
    { bg: 'linear-gradient(145deg, #3A6186 0%, #89253E 100%)', label: '📷', sub: 'Film 35mm' },
  ],
};
