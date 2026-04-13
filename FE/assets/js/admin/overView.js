const API = "http://localhost:8080";
const accessToken = localStorage.getItem('adminAccessToken');

let barChart, monthPie, yearPie, tmpChartData;

const initYearSelector = () => {
    const yearSelect = document.getElementById("yearSelect");
    const monthSelect = document.getElementById("monthSelect");
    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth();

    for (let i = 0; i < 5; i++) {
        const year = currentYear - i;
        yearSelect.innerHTML += `<option value="${year}">${year}</option>`;
    }

    monthSelect.value = currentMonth;
    yearSelect.addEventListener('change', (e) => loadRevenue(e.target.value));
    monthSelect.addEventListener('change', (e) => updateMonthPie(e.target.value));
};
const updateMonthPie = (monthIndex) => {
    if (!tmpChartData || !tmpChartData.monthlyDetails) return;

    const data = tmpChartData.monthlyDetails[monthIndex];

    if (monthPie) monthPie.destroy();
    monthPie = new Chart(document.getElementById('monthPieChart'), {
        type: 'doughnut',
        data: {
            labels: ['VIP', 'Thường'],
            datasets: [{
                data: [data.vip, data.normal],
                backgroundColor: ['#f1c40f', '#95a5a6']
            }]
        },
        options: { plugins: { legend: { position: 'bottom' } } }
    });
};
const renderRecentBookings = (orders) => {
    const table = document.getElementById("recentBookings");

    table.innerHTML = orders.map(b => `
        <tr>
            <td>#${b.orderCode}</td>
            <td>${b.fullName}</td>
            <td>${b.TourDeparture.Tour.tourName}</td>
            <td>${new Date(b.TourDeparture.startDate).toLocaleDateString('vi-VN')}</td>
            <td>${b.totalPrice.toLocaleString()}</td>
            <td><span class="status ${b.status}">${b.status}</span></td>
        </tr>
    `).join("");
};
const renderTopTours = (topTours) => {
    const list = document.getElementById("popularTours");

    list.innerHTML = topTours.map(t => `
        <div class="tour-item">
            <div class="tour-header">
                <span class="tour-name"><b>${t.tourName}</b></span>
                <span class="tour-orders">${t.totalBookings} đơn</span>
            </div>
            <div class="tour-info">
                <span>${parseInt(t.totalPeople)} khách</span>
            </div>
            <div class="tour-bar">
                <div class="tour-progress" style="width:${Math.min(parseInt(t.totalPeople) * 5, 100)}%"></div>
            </div>
        </div>
    `).join("");
};
const renderCharts = (chartData) => {
    const months = ["T1", "T2", "T3", "T4", "T5", "T6", "T7", "T8", "T9", "T10", "T11", "T12"];

    // Doanh thu 12 tháng
    if (barChart) barChart.destroy();
    barChart = new Chart(document.getElementById('revenueBarChart'), {
        type: 'bar',
        data: {
            labels: months,
            datasets: [{
                label: 'Doanh thu (VNĐ)',
                data: chartData.monthlyRevenue,
                backgroundColor: '#3498db'
            }]
        },
        options: { responsive: true }
    });

    // biểu đồ tròn doanh thu năm
    if (yearPie) yearPie.destroy();
    yearPie = new Chart(document.getElementById('yearPieChart'), {
        type: 'pie',
        data: {
            labels: ['VIP', 'Thường'],
            datasets: [{
                data: [chartData.yearPie.vip, chartData.yearPie.normal],
                backgroundColor: ['#e67e22', '#34495e']
            }]
        },
        options: {
            responsive: true,
            plugins: { legend: { position: 'bottom' } }
        }
    });

    // Biểu đồ tròn doanh thu tháng
    const currentSelectedMonth = document.getElementById("monthSelect").value;
    updateMonthPie(currentSelectedMonth);
};
const loadRevenue = async (year) => {
    try {
        const headers = { Authorization: `Bearer ${accessToken}` };

        const res = await fetch(`${API}/api/admin/revenue?year=${year}`, { headers });
        const revenueData = await res.json();
        console.log(revenueData);

        tmpChartData = revenueData.chartData;
        renderCharts(revenueData.chartData);

    } catch (err) {
        console.error("Lỗi load revenue:", err);
    }
};
const loadDashboard = async () => {
    try {
        const headers = { Authorization: `Bearer ${accessToken}` };

        const res = await fetch(`${API}/api/admin/dashboard`, { headers });
        const statData = await res.json();
        console.log(statData);

        // stats
        document.getElementById("totalTours").innerText = statData.tours;
        document.getElementById("totalBookings").innerText = statData.bookings;
        document.getElementById("totalCustomers").innerText = statData.customers;
        document.getElementById("totalGuides").innerText = statData.guides;

        renderTopTours(statData.topTours);
        renderRecentBookings(statData.recentOrder);

    } catch (err) {
        console.error("Lỗi load dashboard:", err);
    }
};

initYearSelector();
loadDashboard();
loadRevenue(new Date().getFullYear());