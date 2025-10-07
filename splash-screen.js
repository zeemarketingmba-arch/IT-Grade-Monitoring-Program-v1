// مدير الشاشة الافتتاحية
class SplashScreenManager {
    constructor() {
        this.duration = 5000; // 5 ثوان
        this.progressElement = null;
        this.percentageElement = null;
        this.loadingSteps = [
            { text: 'تهيئة النظام...', duration: 800 },
            { text: 'تحميل قاعدة البيانات...', duration: 1000 },
            { text: 'تحميل واجهة المستخدم...', duration: 800 },
            { text: 'تهيئة نظام التنبيهات...', duration: 700 },
            { text: 'تحميل نظام تحليل الأداء...', duration: 900 },
            { text: 'تهيئة الذكاء الاصطناعي...', duration: 800 },
            { text: 'اكتمل التحميل!', duration: 500 }
        ];
        this.currentStep = 0;
        this.currentProgress = 0;
    }

    // تهيئة الشاشة الافتتاحية
    init() {
        this.progressElement = document.querySelector('.progress-fill');
        this.percentageElement = document.querySelector('.loading-percentage');
        this.loadingTextElement = document.querySelector('.loading-text');

        // بدء عملية التحميل
        this.startLoading();

        // إضافة تأثيرات إضافية
        this.addExtraEffects();

        // تشغيل الأصوات (اختياري)
        this.playStartupSound();
    }

    // بدء عملية التحميل
    startLoading() {
        this.animateProgress();
        this.animateLoadingSteps();
    }

    // تحريك شريط التقدم
    animateProgress() {
        const totalDuration = this.duration;
        const updateInterval = 50; // تحديث كل 50ms
        const totalUpdates = totalDuration / updateInterval;
        const progressIncrement = 100 / totalUpdates;

        const progressInterval = setInterval(() => {
            this.currentProgress += progressIncrement;
            
            if (this.currentProgress >= 100) {
                this.currentProgress = 100;
                clearInterval(progressInterval);
                
                // انتظار قليل ثم إخفاء الشاشة
                setTimeout(() => {
                    this.hideSplashScreen();
                }, 500);
            }

            // تحديث شريط التقدم والنسبة المئوية
            if (this.progressElement) {
                this.progressElement.style.width = `${this.currentProgress}%`;
            }
            
            if (this.percentageElement) {
                this.percentageElement.textContent = `${Math.round(this.currentProgress)}%`;
            }
        }, updateInterval);
    }

    // تحريك خطوات التحميل
    animateLoadingSteps() {
        let totalTime = 0;

        this.loadingSteps.forEach((step, index) => {
            setTimeout(() => {
                if (this.loadingTextElement) {
                    // تأثير تلاشي النص القديم
                    this.loadingTextElement.style.opacity = '0';
                    
                    setTimeout(() => {
                        this.loadingTextElement.textContent = step.text;
                        this.loadingTextElement.style.opacity = '1';
                        
                        // إضافة تأثير نبضة للخطوة الأخيرة
                        if (index === this.loadingSteps.length - 1) {
                            this.loadingTextElement.style.animation = 'pulse 0.5s ease-in-out 3';
                        }
                    }, 200);
                }
            }, totalTime);
            
            totalTime += step.duration;
        });
    }

    // إضافة تأثيرات إضافية
    addExtraEffects() {
        // إضافة جسيمات إضافية
        this.createDynamicParticles();
        
        // تأثير الضوء المتحرك
        this.createLightEffect();
        
        // تأثير النجوم المتلألئة
        this.createStarEffect();
    }

    // إنشاء جسيمات ديناميكية
    createDynamicParticles() {
        const particlesContainer = document.querySelector('.particles');
        if (!particlesContainer) return;

        // إنشاء 20 جسيم إضافي
        for (let i = 0; i < 20; i++) {
            const particle = document.createElement('div');
            particle.className = 'dynamic-particle';
            
            // موقع عشوائي
            particle.style.left = Math.random() * 100 + '%';
            particle.style.top = Math.random() * 100 + '%';
            
            // حجم عشوائي
            const size = Math.random() * 3 + 2;
            particle.style.width = size + 'px';
            particle.style.height = size + 'px';
            
            // لون عشوائي
            const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#f093fb', '#ffffff'];
            particle.style.background = colors[Math.floor(Math.random() * colors.length)];
            
            // تأخير عشوائي
            particle.style.animationDelay = Math.random() * 5 + 's';
            particle.style.animationDuration = (Math.random() * 3 + 4) + 's';
            
            particlesContainer.appendChild(particle);
        }

        // إضافة CSS للجسيمات الديناميكية
        const style = document.createElement('style');
        style.textContent = `
            .dynamic-particle {
                position: absolute;
                border-radius: 50%;
                opacity: 0.7;
                animation: dynamicFloat 6s linear infinite;
            }
            
            @keyframes dynamicFloat {
                0% {
                    transform: translateY(0px) translateX(0px) rotate(0deg);
                    opacity: 0;
                }
                10% {
                    opacity: 0.7;
                }
                90% {
                    opacity: 0.7;
                }
                100% {
                    transform: translateY(-100vh) translateX(${Math.random() * 200 - 100}px) rotate(360deg);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
    }

    // إنشاء تأثير الضوء
    createLightEffect() {
        const lightEffect = document.createElement('div');
        lightEffect.className = 'light-beam';
        lightEffect.style.cssText = `
            position: absolute;
            top: 0;
            left: -100%;
            width: 100%;
            height: 100%;
            background: linear-gradient(90deg, 
                transparent 0%, 
                rgba(255, 255, 255, 0.1) 50%, 
                transparent 100%);
            animation: lightSweep 3s ease-in-out infinite;
            z-index: 5;
            pointer-events: none;
        `;

        document.querySelector('.splash-container').appendChild(lightEffect);

        // إضافة CSS للتأثير
        const style = document.createElement('style');
        style.textContent = `
            @keyframes lightSweep {
                0% {
                    left: -100%;
                }
                100% {
                    left: 100%;
                }
            }
        `;
        document.head.appendChild(style);
    }

    // إنشاء تأثير النجوم
    createStarEffect() {
        const starsContainer = document.createElement('div');
        starsContainer.className = 'stars-container';
        starsContainer.style.cssText = `
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            z-index: 3;
            pointer-events: none;
        `;

        // إنشاء 50 نجمة
        for (let i = 0; i < 50; i++) {
            const star = document.createElement('div');
            star.className = 'star';
            star.style.cssText = `
                position: absolute;
                width: 2px;
                height: 2px;
                background: white;
                border-radius: 50%;
                left: ${Math.random() * 100}%;
                top: ${Math.random() * 100}%;
                animation: twinkle ${Math.random() * 3 + 2}s ease-in-out infinite;
                animation-delay: ${Math.random() * 5}s;
            `;
            starsContainer.appendChild(star);
        }

        document.querySelector('.splash-container').appendChild(starsContainer);

        // إضافة CSS للنجوم
        const style = document.createElement('style');
        style.textContent = `
            @keyframes twinkle {
                0%, 100% {
                    opacity: 0.3;
                    transform: scale(1);
                }
                50% {
                    opacity: 1;
                    transform: scale(1.5);
                }
            }
        `;
        document.head.appendChild(style);
    }

    // تشغيل صوت البداية (اختياري)
    playStartupSound() {
        try {
            // يمكن إضافة ملف صوتي هنا
            // const audio = new Audio('startup-sound.mp3');
            // audio.volume = 0.3;
            // audio.play().catch(e => console.log('لا يمكن تشغيل الصوت:', e));
        } catch (error) {
            console.log('الصوت غير متاح');
        }
    }

    // إخفاء الشاشة الافتتاحية
    hideSplashScreen() {
        const splashContainer = document.querySelector('.splash-container');
        if (splashContainer) {
            splashContainer.classList.add('fade-out');

            setTimeout(() => {
                // حل مبسط وموثوق
                this.transitionToMainPage();
            }, 1000);
        }
    }

    // الانتقال إلى الصفحة الرئيسية
    transitionToMainPage() {
        try {
            console.log('بدء الانتقال إلى الصفحة الرئيسية...');

            // التحقق من بيئة التشغيل
            if (typeof require !== 'undefined') {
                // في بيئة Electron
                try {
                    const { ipcRenderer } = require('electron');
                    console.log('إرسال إشارة IPC لتحميل الصفحة الرئيسية...');
                    ipcRenderer.send('load-main-page');

                    // إضافة timeout للتأكد من الانتقال
                    setTimeout(() => {
                        console.log('انتهت مهلة IPC، سيتم استخدام الطريقة البديلة');
                        this.loadMainPageDirectly();
                    }, 3000);

                    return;
                } catch (error) {
                    console.warn('فشل في استخدام IPC:', error);
                }
            }

            // الطريقة البديلة للمتصفح أو في حالة فشل IPC
            this.loadMainPageDirectly();

        } catch (error) {
            console.error('خطأ في الانتقال للصفحة الرئيسية:', error);
            this.loadMainPageDirectly();
        }
    }

    // تحميل الصفحة الرئيسية مباشرة
    loadMainPageDirectly() {
        try {
            console.log('تحميل الصفحة الرئيسية مباشرة...');

            // إخفاء الشاشة الافتتاحية تدريجياً
            document.body.style.transition = 'opacity 0.5s ease-out';
            document.body.style.opacity = '0';

            setTimeout(() => {
                // استخدام replace بدلاً من href لتجنب مشاكل التاريخ
                window.location.replace('index.html');
            }, 500);

        } catch (error) {
            console.error('خطأ في التحميل المباشر:', error);
            // الحل الأخير
            window.location.href = 'index.html';
        }
    }



    // تخطي الشاشة الافتتاحية (عند النقر)
    skipSplashScreen() {
        this.currentProgress = 100;
        if (this.progressElement) {
            this.progressElement.style.width = '100%';
        }
        if (this.percentageElement) {
            this.percentageElement.textContent = '100%';
        }
        if (this.loadingTextElement) {
            this.loadingTextElement.textContent = 'اكتمل التحميل!';
        }
        
        setTimeout(() => {
            this.hideSplashScreen();
        }, 500);
    }
}

// تهيئة الشاشة الافتتاحية عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', () => {
    try {
        const splashManager = new SplashScreenManager();
        splashManager.init();

        // إضافة إمكانية تخطي الشاشة بالنقر
        document.addEventListener('click', () => {
            splashManager.skipSplashScreen();
        });

        // إضافة إمكانية تخطي الشاشة بالضغط على أي مفتاح
        document.addEventListener('keydown', () => {
            splashManager.skipSplashScreen();
        });

        // معالج خطأ عام للانتقال التلقائي في حالة حدوث مشكلة
        setTimeout(() => {
            if (document.querySelector('.splash-container')) {
                console.warn('انتهت مهلة الشاشة الافتتاحية، سيتم الانتقال للصفحة الرئيسية');
                window.location.replace('index.html');
            }
        }, 10000); // 10 ثوان كحد أقصى

    } catch (error) {
        console.error('خطأ في تهيئة الشاشة الافتتاحية:', error);
        // الانتقال المباشر للصفحة الرئيسية في حالة الخطأ
        setTimeout(() => {
            window.location.replace('index.html');
        }, 1000);
    }
});

// معالج خطأ عام للنافذة
window.addEventListener('error', (event) => {
    console.error('خطأ في الشاشة الافتتاحية:', event.error);
    // الانتقال للصفحة الرئيسية في حالة حدوث خطأ
    setTimeout(() => {
        window.location.replace('index.html');
    }, 2000);
});

// معالج خطأ للوعود المرفوضة
window.addEventListener('unhandledrejection', (event) => {
    console.error('وعد مرفوض في الشاشة الافتتاحية:', event.reason);
    // الانتقال للصفحة الرئيسية في حالة حدوث خطأ
    setTimeout(() => {
        window.location.replace('index.html');
    }, 2000);
});

// منع النقر بالزر الأيمن والاختصارات
document.addEventListener('contextmenu', (e) => {
    e.preventDefault();
});

document.addEventListener('keydown', (e) => {
    // منع F12, Ctrl+Shift+I, Ctrl+U
    if (e.key === 'F12' ||
        (e.ctrlKey && e.shiftKey && e.key === 'I') ||
        (e.ctrlKey && e.key === 'u')) {
        e.preventDefault();
    }
});
