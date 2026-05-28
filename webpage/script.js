document.addEventListener('DOMContentLoaded', () => {
    // 1. Canvas 기반 입자 애니메이션 배경
    initParticleBackground();

    // 2. 탭 탐색 (Navigation)
    initNavigation();

    // 3. 차트 초기화 (Chart.js)
    initCharts();

    // 4. KIST 임무 클러스터 아코디언
    initAccordion();

    // 5. Post-PBS 정책 시뮬레이터
    initSimulator();

    // 6. PDF 다운로드 활성화
    initPdfDownload();
});

/* ----------------------------------------------------
   1. Canvas Particle Background
   ---------------------------------------------------- */
function initParticleBackground() {
    const canvas = document.getElementById('particle-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let particles = [];
    let mouse = { x: null, y: null, radius: 120 };

    // Canvas 리사이징
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // 마우스 움직임 감지
    window.addEventListener('mousemove', (e) => {
        mouse.x = e.x;
        mouse.y = e.y;
    });

    window.addEventListener('mouseout', () => {
        mouse.x = null;
        mouse.y = null;
    });

    // 입자(Particle) 클래스 정의
    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 2 + 1; // 1 ~ 3px
            this.speedX = Math.random() * 0.4 - 0.2; // 느긋한 움직임
            this.speedY = Math.random() * 0.4 - 0.2;
            this.color = Math.random() > 0.5 ? 'rgba(0, 240, 255, 0.25)' : 'rgba(171, 71, 188, 0.2)';
        }

        update() {
            this.x += this.speedX;
            this.y += this.speedY;

            // 바운더리 체크
            if (this.x < 0 || this.x > canvas.width) this.speedX *= -1;
            if (this.y < 0 || this.y > canvas.height) this.speedY *= -1;

            // 마우스 상호작용 (밀어내기 또는 이끌림)
            if (mouse.x != null && mouse.y != null) {
                let dx = mouse.x - this.x;
                let dy = mouse.y - this.y;
                let distance = Math.sqrt(dx * dx + dy * dy);
                if (distance < mouse.radius) {
                    const force = (mouse.radius - distance) / mouse.radius;
                    this.x -= (dx / distance) * force * 1.5;
                    this.y -= (dy / distance) * force * 1.5;
                }
            }
        }

        draw() {
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    // 입자 풀(Pool) 생성
    const particleCount = Math.min(80, Math.floor((canvas.width * canvas.height) / 18000));
    for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
    }

    // 입자 간 선 그리기
    function connectParticles() {
        let maxDistance = 110;
        for (let a = 0; a < particles.length; a++) {
            for (let b = a; b < particles.length; b++) {
                let dx = particles[a].x - particles[b].x;
                let dy = particles[a].y - particles[b].y;
                let distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < maxDistance) {
                    // 거리가 가까울수록 선이 진해짐
                    let opacity = (1 - distance / maxDistance) * 0.08;
                    ctx.strokeStyle = `rgba(92, 100, 236, ${opacity})`;
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.moveTo(particles[a].x, particles[a].y);
                    ctx.lineTo(particles[b].x, particles[b].y);
                    ctx.stroke();
                }
            }
        }
    }

    // 루프 애니메이션
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        particles.forEach(p => {
            p.update();
            p.draw();
        });
        
        connectParticles();
        requestAnimationFrame(animate);
    }
    animate();
}

/* ----------------------------------------------------
   2. Navigation & Tabs Switcher
   ---------------------------------------------------- */
function initNavigation() {
    const navItems = document.querySelectorAll('.sidebar-nav li');
    const panels = document.querySelectorAll('.tab-panel');
    const pageTitle = document.getElementById('current-page-title');

    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();

            // 이전 활성 상태 제거
            navItems.forEach(nav => nav.classList.remove('active'));
            panels.forEach(p => {
                p.classList.remove('active');
                p.style.display = 'none';
            });

            // 현재 선택한 활성 상태 추가
            this.classList.add('active');
            const targetTab = this.getAttribute('data-tab');
            const activePanel = document.getElementById(`tab-${targetTab}`);
            
            if (activePanel) {
                activePanel.style.display = 'block';
                // 약간의 시간차를 두어 매끄럽게 페이드인 실행
                setTimeout(() => {
                    activePanel.classList.add('active');
                }, 50);
            }

            // 페이지 상단 타이틀 텍스트 동적 수정
            const tabText = this.querySelector('span').textContent;
            if (pageTitle) pageTitle.textContent = tabText;

            // 스크롤 탑
            document.querySelector('.main-content').scrollTop = 0;
        });
    });
}

/* ----------------------------------------------------
   3. Charts (Chart.js Configuration)
   ---------------------------------------------------- */
function initCharts() {
    // 3.1 5개년 예산 추이 라인 차트
    const ctxTrend = document.getElementById('chart-5year-trend');
    if (ctxTrend) {
        new Chart(ctxTrend.getContext('2d'), {
            type: 'line',
            data: {
                labels: ['2022년', '2023년', '2024년 (삭감)', '2025년 (회복)', '2026년 (반등)'],
                datasets: [
                    {
                        label: '정부 R&D 총예산 (조 원)',
                        data: [29.8, 30.7, 26.5, 29.6, 35.5],
                        borderColor: '#00f0ff',
                        backgroundColor: 'rgba(0, 240, 255, 0.05)',
                        borderWidth: 3,
                        pointBackgroundColor: '#00f0ff',
                        pointBorderColor: '#ffffff',
                        pointHoverRadius: 8,
                        fill: true,
                        tension: 0.35
                    },
                    {
                        label: '주요 R&D 예산 (자문회의 대상, 조 원)',
                        data: [24.2, 24.66, 21.5, 24.8, 30.1],
                        borderColor: '#5c64ec',
                        backgroundColor: 'rgba(92, 100, 236, 0.05)',
                        borderWidth: 2.5,
                        borderDash: [5, 5],
                        pointBackgroundColor: '#5c64ec',
                        pointHoverRadius: 6,
                        fill: false,
                        tension: 0.3
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        labels: {
                            color: '#8b95a5',
                            font: { family: 'Outfit', size: 12 }
                        }
                    },
                    tooltip: {
                        backgroundColor: '#101626',
                        titleFont: { family: 'Outfit' },
                        bodyFont: { family: 'Inter' },
                        borderColor: 'rgba(255,255,255,0.1)',
                        borderWidth: 1
                    }
                },
                scales: {
                    x: {
                        grid: { color: 'rgba(255, 255, 255, 0.03)' },
                        ticks: { color: '#8b95a5', font: { family: 'Noto Sans KR' } }
                    },
                    y: {
                        grid: { color: 'rgba(255, 255, 255, 0.03)' },
                        ticks: { color: '#8b95a5' },
                        min: 15,
                        max: 40
                    }
                }
            }
        });
    }

    // 3.2 주요 전략기술 예산 증감률 횡형 바 차트
    const ctxTech = document.getElementById('chart-tech-increase');
    if (ctxTech) {
        new Chart(ctxTech.getContext('2d'), {
            type: 'bar',
            data: {
                labels: ['AI R&D (직접)', '양자', '반도체 원천', 'AI반도체', '인공지능 (12대)', '차세대통신', '사이버보안'],
                datasets: [{
                    label: '2026년 예산 증감률 (%)',
                    data: [109.0, 50.0, 30.6, 29.6, 20.4, 17.0, 13.4],
                    backgroundColor: [
                        'rgba(255, 64, 129, 0.75)',  // AI 직접 (최고)
                        'rgba(0, 240, 255, 0.75)',   // 양자
                        'rgba(171, 71, 188, 0.75)',  // 반도체 원천
                        'rgba(0, 230, 118, 0.75)',   // AI반도체
                        'rgba(92, 100, 236, 0.75)',  // 인공지능 12대
                        'rgba(255, 179, 0, 0.75)',   // 차세대통신
                        'rgba(139, 149, 165, 0.6)'   // 사이버보안
                    ],
                    borderColor: 'rgba(255,255,255,0.08)',
                    borderWidth: 1,
                    borderRadius: 6
                }]
            },
            options: {
                indexAxis: 'y', // 가로형 바 차트
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: '#101626',
                        titleFont: { family: 'Noto Sans KR' },
                        bodyFont: { family: 'Inter' }
                    }
                },
                scales: {
                    x: {
                        grid: { color: 'rgba(255, 255, 255, 0.03)' },
                        ticks: { color: '#8b95a5' }
                    },
                    y: {
                        grid: { display: false },
                        ticks: { color: '#f1f3fa', font: { family: 'Noto Sans KR', size: 12.5 } }
                    }
                }
            }
        });
    }
}

/* ----------------------------------------------------
   4. Accordion for KIST Clusters
   ---------------------------------------------------- */
function initAccordion() {
    const accordionItems = document.querySelectorAll('.accordion-item');

    accordionItems.forEach(item => {
        const header = item.querySelector('.accordion-header');
        header.addEventListener('click', () => {
            const isActive = item.classList.contains('active');
            
            // 모든 아코디언 닫기
            accordionItems.forEach(i => i.classList.remove('active'));

            // 현재 아이템 토글
            if (!isActive) {
                item.classList.add('active');
            }
        });
    });
}

/* ----------------------------------------------------
   5. Interactive Post-PBS Simulator
   ---------------------------------------------------- */
function initSimulator() {
    const inputTransfer = document.getElementById('input-transfer');
    const inputAutonomy = document.getElementById('input-autonomy');
    const inputPolitics = document.getElementById('input-politics');

    const valTransfer = document.getElementById('val-transfer');
    const valAutonomy = document.getElementById('val-autonomy');
    const valPolitics = document.getElementById('val-politics');

    const resRatio = document.getElementById('res-ratio');
    const resShock = document.getElementById('res-shock');
    const resImmersion = document.getElementById('res-immersion');

    const fillRatio = document.getElementById('fill-ratio');
    const fillShock = document.getElementById('fill-shock');
    const fillImmersion = document.getElementById('fill-immersion');

    const goalStatus = document.getElementById('goal-status');
    const simFeedback = document.getElementById('sim-feedback');
    const verdictText = document.getElementById('verdict-text');

    if (!inputTransfer || !inputAutonomy || !inputPolitics) return;

    function updateSimulation() {
        const transfer = parseInt(inputTransfer.value);
        const autonomy = parseInt(inputAutonomy.value);
        const politics = parseInt(inputPolitics.value);

        // 레이블 디스플레이 업데이트
        valTransfer.textContent = `${transfer}%`;
        valAutonomy.textContent = `${autonomy}%`;
        
        let politicsLabel = '보통';
        if (politics < 35) politicsLabel = '매우 낮음';
        else if (politics < 55) politicsLabel = '낮음';
        else if (politics > 85) politicsLabel = '매우 안정';
        else if (politics > 65) politicsLabel = '안정';
        valPolitics.textContent = politicsLabel;

        // --- 1. 2030년 출연금 비중 계산 ---
        // 기본 35%에서 이관율과 정치 안정 지수에 연동
        let finalRatio = Math.round(35 + (transfer * 0.4) + (politics * 0.12));
        if (finalRatio > 100) finalRatio = 100;
        resRatio.textContent = `${finalRatio}%`;
        fillRatio.style.width = `${finalRatio}%`;

        // --- 2. 특구기관 충격 강도 계산 ---
        // 이관율이 올라갈 수록 수탁에 의존하던 ETRI, KARI 등은 일시 충격을 받음
        let shockVal = Math.round(transfer * 0.9 + (100 - politics) * 0.2);
        if (shockVal > 100) shockVal = 100;
        
        let shockLabel = '매우 안전';
        let shockClass = 'bg-green';
        if (shockVal > 80) {
            shockLabel = '위험 수준';
            shockClass = 'bg-orange'; // Red style for safety boundary
        } else if (shockVal > 55) {
            shockLabel = '경고 강도';
            shockClass = 'bg-orange';
        } else if (shockVal > 30) {
            shockLabel = '중간 충격';
            shockClass = 'bg-orange';
        } else {
            shockLabel = '낮음';
            shockClass = 'bg-green';
        }
        resShock.textContent = shockLabel;
        fillShock.style.width = `${shockVal}%`;
        fillShock.className = `bar-fill ${shockClass}`;

        // --- 3. 연구 몰입도 지수 계산 ---
        // 자율 예산 비율이 올라가고 행정이 이관될 수록 몰입도 수치 급상승
        let immersionVal = Math.round(40 + (autonomy * 1.0) + (politics * 0.15));
        if (immersionVal > 100) immersionVal = 100;
        resImmersion.textContent = `${immersionVal}점`;
        fillImmersion.style.width = `${immersionVal}%`;

        // --- 목표 부합도 분석 피드백 ---
        let statusText = '';
        let feedbackText = '';
        let gradeText = '';
        let gradeClass = '';

        if (finalRatio >= 80) {
            statusText = '🎯 정부목표(80%) 완벽 달성!';
            goalStatus.style.color = '#00e676';
            
            if (shockVal > 75) {
                feedbackText = '2030년 출연금 비중이 80%를 상회하여 완벽한 예산 보장 체제에 돌입했습니다! 그러나 이관율이 너무 급격해 ETRI, KFE 등 수탁 비중이 큰 기관은 단기 재정 절벽 리스크를 맞았습니다. 이관 보전 속도 조절책이 수반되어야 합니다.';
                gradeText = '급격한 성공 (조율 필요)';
                gradeClass = 'grade-warning';
            } else {
                feedbackText = '정책 기조가 고도로 수렴되어 2030년 출연금 목표치를 안정적으로 확보했습니다. KIST는 3대 임무 클러스터 전환을 선도하며 초격차 기초 연구의 글로벌 리더로 포지셔닝될 최적의 상황입니다.';
                gradeText = '국가 전략 최상위 우수';
                gradeClass = 'grade-success';
            }
        } else if (finalRatio >= 65) {
            statusText = '⚠️ 목표 근접 (80% 대비 소폭 미달)';
            goalStatus.style.color = '#ffb300';
            feedbackText = '재정 이관이 진행 중이나 목표치인 80%에는 못 미치고 있습니다. 연구원들의 행정 몰입도(자율성)를 강화하기 위해 융합임무 자율 예산 비중을 더 넓히는 대기 기획이 필수적입니다.';
            gradeText = '전환 과도기 (부분 성공)';
            gradeClass = 'grade-warning';
        } else {
            statusText = '❌ 전환 지연 위험 (정부목표 대비 현저 미달)';
            goalStatus.style.color = '#ff4081';
            feedbackText = '이관 속도가 지연되거나 정치적 모멘텀 약화로 인해 PBS 폐지 효과를 전혀 체감하지 못하고 있습니다. 잦은 과제 경쟁 수탁 제도가 존치되어 인재 유출이 지속될 우려가 높습니다. 정관 차원의 대형 입법 추진을 서둘러야 합니다.';
            gradeText = '정책 후퇴 (위험군)';
            gradeClass = 'grade-danger';
        }

        goalStatus.textContent = statusText;
        simFeedback.innerHTML = `<i class="fa-solid fa-quote-left" style="color: var(--color-cyan); margin-right: 6px;"></i> ${feedbackText}`;
        verdictText.textContent = gradeText;
        verdictText.className = `verdict-grade ${gradeClass}`;
    }

    // 슬라이더 이벤트 바인딩
    inputTransfer.addEventListener('input', updateSimulation);
    inputAutonomy.addEventListener('input', updateSimulation);
    inputPolitics.addEventListener('input', updateSimulation);

    // 최초 1회 실행
    updateSimulation();
}

/* ----------------------------------------------------
   6. PDF Download (html2pdf.js)
   ---------------------------------------------------- */
function initPdfDownload() {
    const btnPdf = document.getElementById('btn-pdf-download');
    if (!btnPdf) return;

    btnPdf.addEventListener('click', () => {
        // 1. 버튼 로딩 상태 표시
        const originalContent = btnPdf.innerHTML;
        btnPdf.disabled = true;
        btnPdf.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> PDF 변환 중...';

        // 2. 현재 활성화된 탭 패널의 컨텐츠 대상을 지정
        const activePanel = document.querySelector('.tab-panel.active');
        const activeTabName = document.querySelector('.sidebar-nav li.active span').textContent.trim();
        
        if (!activePanel) {
            btnPdf.disabled = false;
            btnPdf.innerHTML = originalContent;
            return;
        }

        // PDF 변환 옵션 설정
        const opt = {
            margin:       [15, 15, 15, 15], // 위, 아래, 왼, 오 여백
            filename:     `KIST_2026_RD_PostPBS_보고서(${activeTabName}).pdf`,
            image:        { type: 'jpeg', quality: 0.98 },
            html2canvas:  { 
                scale: 2, 
                useCORS: true, 
                backgroundColor: '#060913', // 다크 테마 배경 유지
                letterRendering: true
            },
            jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
        };

        // html2pdf 실행
        html2pdf().set(opt).from(activePanel).save().then(() => {
            // 3. 로딩 상태 복구
            btnPdf.disabled = false;
            btnPdf.innerHTML = originalContent;
        }).catch(err => {
            console.error('PDF 다운로드 실패:', err);
            btnPdf.disabled = false;
            btnPdf.innerHTML = originalContent;
            alert('PDF 생성에 실패했습니다. 인쇄 버튼을 눌러 PDF 저장 옵션을 사용해주세요.');
        });
    });
}
