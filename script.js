
const WEATHER_API_KEY = '3a7e4bd37f66b7f47c1f0556db7aa5d4';

// DOM Elements
const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const weatherInfo = document.getElementById('weatherInfo');
const backgroundImage = document.getElementById('backgroundImage');
const loading = document.getElementById('loading');

// Biến toàn cục
let currentCity = '';

// Cập nhật giờ và lời chào
function updateClock() {
  const now = new Date();
  const hours = now.getHours();
  const timeStr = now.toLocaleTimeString('vi-VN');
  const greeting = hours < 12 ? "Chào buổi sáng 🌞" :
                   hours < 18 ? "Buổi chiều tốt lành ☀️" :
                   "Chúc buổi tối thư giãn 🌙";
  const dateStr = now.toLocaleDateString('vi-VN', {
    weekday: 'long',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
  document.getElementById('greeting').textContent = greeting;
  document.getElementById('timeNow').textContent = `Bây giờ là ${timeStr}`;
}
setInterval(updateClock, 1000);
updateClock();

function generateCalendar() {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth(); // 0-11
  const currentDate = now.getDate();

  const monthYearText = `Tháng ${currentMonth + 1}/${currentYear}`;
  document.getElementById("monthYear").textContent = monthYearText;

  const firstDay = new Date(currentYear, currentMonth, 1).getDay(); // 0=CN
  const lastDate = new Date(currentYear, currentMonth + 1, 0).getDate();

  const dayNames = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
  const calendarGrid = document.getElementById("calendarGrid");

  calendarGrid.innerHTML = "";

  // Hàng tiêu đề thứ trong tuần
  dayNames.forEach((day) => {
    const div = document.createElement("div");
    div.textContent = day;
    div.classList.add("day-name");
    calendarGrid.appendChild(div);
  });

  // Thêm ô trống trước ngày 1
  for (let i = 0; i < firstDay; i++) {
    const empty = document.createElement("div");
    calendarGrid.appendChild(empty);
  }

  // Thêm ngày trong tháng
  for (let d = 1; d <= lastDate; d++) {
    const dayDiv = document.createElement("div");
    dayDiv.textContent = d;
    dayDiv.classList.add("day");
    if (d === currentDate) {
      dayDiv.classList.add("today");
    }
    calendarGrid.appendChild(dayDiv);
  }
}

generateCalendar();


// Ánh xạ ảnh theo tỉnh thành - CẬP NHẬT THEO FILE THẬT
const cityImageMap = {
 
    'hà nội': 'images/hanoi.jpg',
    'hà giang': 'images/hagiang.jpg', 
    'hạ long': 'images/halong.jpg',
    'lạng sơn': 'images/langson.jpg', 
    'thái nguyên': 'images/thainguyen.jpg',
    'vĩnh phúc': 'images/vinhphuc.jpg',
    'đà nẵng': 'images/danang.jpg', 
    'huế': 'images/hue.jpg',
    'hồ chí minh city': 'images/saigon.jpg', 
    'đà lạt': 'images/dalat.jpg',

    // Mặc định
    'default': 'images/default.jpg'
};

// Lời khuyên sức khỏe
const healthAdviceMap = {
    'Clear': [
        "🌞 Trời nắng đẹp! Nhớ thoa kem chống nắng, uống đủ nước và hạn chế ra ngoài từ 10h-14h.",
        "🌞 Nắng gắt! Đội mũ rộng vành, đeo kính râm để bảo vệ mắt và da.",
        "🌞 Thời tiết đẹp! Thích hợp cho hoạt động ngoài trời, nhớ giữ nước cho cơ thể."
    ],
    'Rain': [
        "🌧️ Trời mưa! Mang theo ô/áo mưa, hạn chế ra đường khi mưa to.",
        "🌧️ Mưa ẩm! Phòng ngừa cảm lạnh, giữ ấm cơ thể và vệ sinh tay thường xuyên.",
        "🌧️ Đường trơn! Cẩn thận khi tham gia giao thông, đi giày chống trượt."
    ],
    'Clouds': [
        "☁️ Trời nhiều mây! Thời tiết dễ chịu, thích hợp cho các hoạt động ngoài trời.",
        "☁️ Âm u! Tâm trạng dễ buồn, hãy nghe nhạc vui hoặc gặp gỡ bạn bè.",
        "☁️ Mát mẻ! Hoàn hảo cho tập thể dục buổi sáng hoặc đi dạo."
    ],
    'Thunderstorm': [
        "⛈️ Giông bão! Ở trong nhà, tránh xa cửa sổ và thiết bị điện.",
        "⛈️ Sấm sét! Rút phích cắm các thiết bị điện không cần thiết.",
        "⛈️ Thời tiết nguy hiểm! Tránh các khu vực cây cao, ao hồ."
    ],
    'Drizzle': [
        "🌦️ Mưa phùn! Mang áo khoác nhẹ, tóc dễ bết nên buộc gọn gàng.",
        "🌦️ Ẩm ướt nhẹ! Vẫn có thể ra ngoài nhưng nhớ che ô nhỏ."
    ],
   
    'default': [
        "💡 Theo dõi sức khỏe, uống đủ nước và mặc trang phục phù hợp với thời tiết."
    ]
};

// Khởi tạo ứng dụng
document.addEventListener('DOMContentLoaded', function() {
    console.log('Ứng dụng thời tiết đã sẵn sàng!');
    
    // Event listeners
    searchBtn.addEventListener('click', searchWeather);
    cityInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') searchWeather();
    });
    
});

// Hàm chính tìm kiếm thời tiết
async function searchWeather() {
    const city = cityInput.value.trim();
    
    if (!city) {
        alert('Vui lòng nhập tên thành phố!');
        return;
    }
    
    currentCity = city;
    showLoading(true);
    
    try {
       const weatherData = await getWeatherData(city);

if (!weatherData) {
    weatherInfo.innerHTML = '<p>❌ Không tìm thấy thành phố! Vui lòng kiểm tra lại tên.</p>';
    showLoading(false);
    return;
}

        if (weatherData) {
            const imageUrl = getCityImage(city);
            console.log(`🖼️ Đang tải ảnh: ${imageUrl}`);
            updateUI(weatherData, imageUrl);
        } else {
            weatherInfo.innerHTML = '<p>❌ Không tìm thấy thành phố! Thử: Hà Nội, Sài Gòn, Đà Nẵng, Hạ Long, Hà Giang</p>';
        }
        
    } catch (error) {
        console.error('Lỗi:', error);
        weatherInfo.innerHTML = '<p>❌ Có lỗi xảy ra! Vui lòng thử lại.</p>';
    } finally {
        showLoading(false);
    }
}

// Lấy dữ liệu thời tiết thật từ API
async function getWeatherData(city) {
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${WEATHER_API_KEY}&units=metric&lang=vi`;
  const res = await fetch(url);
  return res.ok ? res.json() : null;
}

// Lấy ảnh theo thành phố
function getCityImage(cityName) {
    const cityKey = cityName.toLowerCase().trim();
    
    for (const [city, imagePath] of Object.entries(cityImageMap)) {
        if (cityKey.includes(city)) {
            console.log(`✅ Tìm thấy ảnh cho "${cityName}": ${imagePath}`);
            return imagePath;
        }
    }
    
    console.log(`❌ Không tìm thấy ảnh cho "${cityName}", dùng ảnh mặc định`);
    return cityImageMap['default'];
}

// Lấy lời khuyên sức khỏe
function getHealthAdvice(weatherType) {
    const adviceList = healthAdviceMap[weatherType] || healthAdviceMap['default'];
    const randomIndex = Math.floor(Math.random() * adviceList.length);
    return adviceList[randomIndex];
}

// Cập nhật giao diện
function updateUI(weatherData, imageUrl) {
    const city = weatherData.name;
    const country = weatherData.sys.country;
    const temp = Math.round(weatherData.main.temp);
    const description = weatherData.weather[0].description;
    const weatherMain = weatherData.weather[0].main;
    const humidity = weatherData.main.humidity;
    const windSpeed = weatherData.wind.speed;
    
    // Cập nhật ảnh nền
    backgroundImage.style.backgroundImage = `url("${imageUrl}")`;
    
    // Cập nhật thông tin thời tiết
    weatherInfo.innerHTML = `
        <div class="weather-details">
            <div class="city-name">${city}, ${country}</div>
            <div class="temperature">${temp}°C</div>
            <div class="weather-description">${description}</div>
            <div class="additional-info">
                <p>💧 Độ ẩm: ${humidity}% | 🌬️ Gió: ${windSpeed} m/s</p>
            </div>
        </div>
    `;
    
    // Hiển thị lời khuyên sức khỏe
    const healthAdvice = getHealthAdvice(weatherMain);
    document.getElementById('adviceText').textContent = healthAdvice;
}

// Tâm trạng & dòng động viên
const moods = document.querySelectorAll(".mood");
const message = document.getElementById("moodMessage");

moods.forEach((mood) => {
  mood.addEventListener("click", () => {
    // Bỏ trạng thái active của icon khác
    moods.forEach((m) => m.classList.remove("active"));
    // Làm nổi icon đang chọn
    mood.classList.add("active");

    const moodType = mood.dataset.mood;
    let text = "";

    switch (moodType) {
      case "vui":
        text = "🌞 Tuyệt vời! Hãy lan tỏa năng lượng tích cực hôm nay nhé!";
        break;
      case "bth":
        text = "🌤️ Một ngày yên bình cũng là một niềm vui nhỏ bé.";
        break;
      case "buon":
        text = "🌈 Buồn một chút cũng không sao, mai trời sẽ sáng hơn!";
        break;
        break;
      case "met":
        text = "☕ Bạn đã cố gắng rất nhiều rồi, nghỉ một chút cũng xứng đáng lắm!";
        break;
      case "phat":
        text = "🌿 Bình tĩnh nào, mọi chuyện rồi sẽ ổn thôi!";
        break;
    }

    // Hiển thị dòng động viên
    message.textContent = text;
  });
});


// Hiển thị trạng thái loading
function showLoading(show) {
    loading.style.display = show ? 'block' : 'none';
    searchBtn.disabled = show;
}