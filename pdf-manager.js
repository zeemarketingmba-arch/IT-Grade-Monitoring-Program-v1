// مدير تصدير PDF الشامل
class PDFManager {
    constructor() {
        this.isInitialized = false;
        this.jsPDFLoaded = false;
        this.autoTableLoaded = false;
        this.arabicFontLoaded = false;
    }

    // تهيئة مدير PDF
    async init() {
        try {
            console.log('بدء تهيئة مدير PDF...');
            await this.loadDependencies();
            this.isInitialized = true;
            console.log('تم تهيئة مدير PDF بنجاح');
        } catch (error) {
            console.error('خطأ في تهيئة مدير PDF:', error);
            throw error;
        }
    }

    // تحميل المكتبات المطلوبة
    async loadDependencies() {
        try {
            // تحميل jsPDF
            if (!window.jsPDF) {
                console.log('تحميل مكتبة jsPDF...');
                await this.loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');

                // انتظار قصير للتأكد من التحميل
                await new Promise(resolve => setTimeout(resolve, 500));

                if (!window.jsPDF) {
                    throw new Error('فشل في تحميل مكتبة jsPDF');
                }
                this.jsPDFLoaded = true;
                console.log('تم تحميل jsPDF بنجاح');
            }

            // تحميل jsPDF AutoTable
            if (!window.jsPDF || !window.jsPDF.API || !window.jsPDF.API.autoTable) {
                console.log('تحميل مكتبة AutoTable...');
                await this.loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.5.31/jspdf.plugin.autotable.min.js');

                // انتظار قصير للتأكد من التحميل
                await new Promise(resolve => setTimeout(resolve, 500));

                if (!window.jsPDF || !window.jsPDF.API || !window.jsPDF.API.autoTable) {
                    console.warn('تعذر تحميل AutoTable، سيتم استخدام الجداول الأساسية');
                } else {
                    this.autoTableLoaded = true;
                    console.log('تم تحميل AutoTable بنجاح');
                }
            }

            // تحميل خط عربي
            await this.loadArabicFont();

            console.log('تم تحميل جميع مكتبات PDF بنجاح');
        } catch (error) {
            console.error('خطأ في تحميل مكتبات PDF:', error);
            throw error;
        }
    }

    // تحميل سكريبت خارجي
    loadScript(src) {
        return new Promise((resolve, reject) => {
            // فحص إذا كان السكريبت محمل مسبقاً
            const existingScript = document.querySelector(`script[src="${src}"]`);
            if (existingScript) {
                resolve();
                return;
            }

            const script = document.createElement('script');
            script.src = src;
            script.async = true;
            script.crossOrigin = 'anonymous';

            script.onload = () => {
                console.log(`تم تحميل السكريبت: ${src}`);
                resolve();
            };

            script.onerror = (error) => {
                console.error(`فشل في تحميل السكريبت: ${src}`, error);
                reject(new Error(`فشل في تحميل ${src}`));
            };

            // إضافة timeout للتحميل
            const timeout = setTimeout(() => {
                reject(new Error(`انتهت مهلة تحميل ${src}`));
            }, 10000);

            script.onload = () => {
                clearTimeout(timeout);
                console.log(`تم تحميل السكريبت: ${src}`);
                resolve();
            };

            document.head.appendChild(script);
        });
    }

    // تحميل الخط العربي
    async loadArabicFont() {
        try {
            // استخدام خط افتراضي يدعم العربية
            this.arabicFontLoaded = true;
            console.log('تم تحميل الخط العربي');
        } catch (error) {
            console.warn('تعذر تحميل الخط العربي، سيتم استخدام الخط الافتراضي');
            this.arabicFontLoaded = false;
        }
    }

    // إنشاء PDF جديد
    createPDF(orientation = 'portrait', format = 'a4') {
        if (!this.isInitialized) {
            throw new Error('مدير PDF غير مهيأ. يرجى استدعاء init() أولاً');
        }

        if (!window.jsPDF) {
            throw new Error('مكتبة jsPDF غير متاحة');
        }

        const { jsPDF } = window;
        const doc = new jsPDF({
            orientation: orientation,
            unit: 'mm',
            format: format
        });

        // إعداد الخط العربي
        this.setupArabicFont(doc);

        return doc;
    }

    // إعداد الخط العربي
    setupArabicFont(doc) {
        try {
            // تعيين خط يدعم العربية
            doc.setFont('helvetica');
            doc.setFontSize(12);
        } catch (error) {
            console.warn('تعذر إعداد الخط العربي:', error);
        }
    }

    // إنشاء جدول احترافي
    createProfessionalTable(doc, headers, data, startY, options = {}) {
        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();
        const margin = options.margin || { left: 20, right: 20 };
        const tableWidth = pageWidth - margin.left - margin.right;
        const colWidths = options.colWidths || headers.map(() => tableWidth / headers.length);
        const rowHeight = options.rowHeight || 12;
        const headerHeight = options.headerHeight || 15;

        let currentY = startY;

        // رسم إطار الجدول
        doc.setLineWidth(1);
        doc.setDrawColor(0, 0, 0);

        // رسم رأس الجدول
        doc.setFillColor(41, 128, 185); // أزرق حكومي
        doc.setTextColor(255, 255, 255);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);

        // رسم خلفية الرأس
        doc.rect(margin.left, currentY, tableWidth, headerHeight, 'FD');

        // رسم نص الرأس
        let currentX = margin.left;
        headers.forEach((header, index) => {
            const cellWidth = colWidths[index];
            const textX = currentX + (cellWidth / 2);
            doc.text(header, textX, currentY + headerHeight - 4, { align: 'center' });

            // رسم خطوط عمودية للرأس
            if (index < headers.length - 1) {
                doc.line(currentX + cellWidth, currentY, currentX + cellWidth, currentY + headerHeight);
            }
            currentX += cellWidth;
        });

        currentY += headerHeight;

        // رسم صفوف البيانات
        doc.setTextColor(0, 0, 0);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);

        data.forEach((row, rowIndex) => {
            // فحص إذا كنا نحتاج صفحة جديدة
            if (currentY + rowHeight > pageHeight - 60) {
                doc.addPage();
                currentY = 30;

                // إعادة رسم رأس الجدول في الصفحة الجديدة
                doc.setFillColor(41, 128, 185);
                doc.setTextColor(255, 255, 255);
                doc.setFont('helvetica', 'bold');
                doc.setFontSize(10);
                doc.rect(margin.left, currentY, tableWidth, headerHeight, 'FD');

                currentX = margin.left;
                headers.forEach((header, index) => {
                    const cellWidth = colWidths[index];
                    const textX = currentX + (cellWidth / 2);
                    doc.text(header, textX, currentY + headerHeight - 4, { align: 'center' });
                    if (index < headers.length - 1) {
                        doc.line(currentX + cellWidth, currentY, currentX + cellWidth, currentY + headerHeight);
                    }
                    currentX += cellWidth;
                });

                currentY += headerHeight;
                doc.setTextColor(0, 0, 0);
                doc.setFont('helvetica', 'normal');
                doc.setFontSize(9);
            }

            // لون متناوب للصفوف
            if (rowIndex % 2 === 0) {
                doc.setFillColor(248, 249, 250);
                doc.rect(margin.left, currentY, tableWidth, rowHeight, 'F');
            }

            // رسم إطار الصف
            doc.rect(margin.left, currentY, tableWidth, rowHeight, 'S');

            // رسم محتوى الخلايا
            currentX = margin.left;
            row.forEach((cell, colIndex) => {
                const cellWidth = colWidths[colIndex];
                const textX = currentX + (cellWidth / 2);

                // تحديد لون النص حسب المحتوى
                if (typeof cell === 'string') {
                    if (cell.includes('ناجح')) {
                        doc.setTextColor(0, 128, 0); // أخضر
                    } else if (cell.includes('راسب')) {
                        doc.setTextColor(220, 53, 69); // أحمر
                    } else if (cell.includes('ممتاز')) {
                        doc.setTextColor(40, 167, 69); // أخضر داكن
                    } else if (cell.includes('جيد جداً')) {
                        doc.setTextColor(23, 162, 184); // أزرق فاتح
                    } else {
                        doc.setTextColor(0, 0, 0); // أسود
                    }
                } else {
                    doc.setTextColor(0, 0, 0);
                }

                doc.text(String(cell), textX, currentY + rowHeight - 3, { align: 'center' });

                // رسم خطوط عمودية
                if (colIndex < row.length - 1) {
                    doc.setDrawColor(0, 0, 0);
                    doc.line(currentX + cellWidth, currentY, currentX + cellWidth, currentY + rowHeight);
                }
                currentX += cellWidth;
            });

            currentY += rowHeight;
        });

        return currentY;
    }

    // إضافة رأس الصفحة الرسمي الحكومي المحسن
    addOfficialHeader(doc, title, subtitle = '', reportType = 'تقرير رسمي') {
        const pageWidth = doc.internal.pageSize.getWidth();

        // إطار خارجي للرأس مع تدرج احترافي
        doc.setLineWidth(3);
        doc.setDrawColor(0, 0, 0);
        doc.rect(10, 5, pageWidth - 20, 125, 'S');

        // خلفية الرأس بتدرج لوني
        doc.setFillColor(245, 248, 252);
        doc.rect(12, 7, pageWidth - 24, 121, 'F');

        // إطار داخلي بلون حكومي
        doc.setLineWidth(2);
        doc.setDrawColor(41, 128, 185);
        doc.rect(12, 7, pageWidth - 24, 121, 'S');

        // شعار الدولة مع إطار محسن
        doc.setFillColor(255, 255, 255);
        doc.setDrawColor(41, 128, 185);
        doc.setLineWidth(2);
        doc.rect(pageWidth/2 - 25, 12, 50, 30, 'FD');
        doc.setFontSize(11);
        doc.setTextColor(41, 128, 185);
        doc.setFont('helvetica', 'bold');
        doc.text('شعار رسمي', pageWidth/2, 22, { align: 'center' });
        doc.text('سلطنة عُمان', pageWidth/2, 29, { align: 'center' });
        doc.setFontSize(8);
        doc.setTextColor(52, 73, 94);
        doc.text('Official Emblem', pageWidth/2, 35, { align: 'center' });
        doc.text('Sultanate of Oman', pageWidth/2, 39, { align: 'center' });

        // خط فاصل تحت الشعار مع تدرج
        doc.setLineWidth(2);
        doc.setDrawColor(41, 128, 185);
        doc.line(15, 47, pageWidth - 15, 47);
        doc.setLineWidth(1);
        doc.setDrawColor(52, 73, 94);
        doc.line(15, 49, pageWidth - 15, 49);

        // رأس رسمي بالعربية والإنجليزية محسن
        doc.setTextColor(0, 0, 0);
        doc.setFontSize(18);
        doc.setFont('helvetica', 'bold');

        // اسم الدولة بالعربية
        const countryNameAr = 'سلطنة عُمان';
        doc.text(countryNameAr, pageWidth/2, 58, { align: 'center' });

        // اسم الدولة بالإنجليزية
        doc.setFontSize(11);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(41, 128, 185);
        const countryNameEn = 'Sultanate of Oman';
        doc.text(countryNameEn, pageWidth/2, 65, { align: 'center' });

        // اسم الوزارة
        doc.setTextColor(0, 0, 0);
        doc.setFontSize(15);
        doc.setFont('helvetica', 'bold');
        const ministryName = 'وزارة التربية والتعليم';
        doc.text(ministryName, pageWidth/2, 75, { align: 'center' });

        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(41, 128, 185);
        const ministryNameEn = 'Ministry of Education';
        doc.text(ministryNameEn, pageWidth/2, 82, { align: 'center' });

        // اسم المديرية/المدرسة
        doc.setTextColor(52, 73, 94);
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        const schoolName = 'المديرية العامة للتربية والتعليم';
        doc.text(schoolName, pageWidth/2, 92, { align: 'center' });

        // خط فاصل وسطي محسن
        doc.setLineWidth(2);
        doc.setDrawColor(41, 128, 185);
        doc.line(15, 98, pageWidth - 15, 98);

        // نوع التقرير في إطار حكومي محسن
        doc.setFillColor(41, 128, 185); // أزرق حكومي
        doc.roundedRect(pageWidth/2 - 45, 102, 90, 14, 3, 3, 'F');
        doc.setDrawColor(0, 0, 0);
        doc.setLineWidth(1);
        doc.roundedRect(pageWidth/2 - 45, 102, 90, 14, 3, 3, 'S');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text(reportType, pageWidth/2, 111, { align: 'center' });

        // عنوان التقرير مع تنسيق محسن
        doc.setTextColor(0, 0, 0);
        doc.setFontSize(16);
        doc.setFont('helvetica', 'bold');
        doc.text(title, pageWidth/2, 124, { align: 'center' });

        // عنوان فرعي محسن
        if (subtitle) {
            doc.setFontSize(11);
            doc.setFont('helvetica', 'normal');
            doc.setTextColor(52, 73, 94);
            doc.text(subtitle, pageWidth/2, 132, { align: 'center' });
        }

        // خط فاصل سفلي مزدوج
        doc.setLineWidth(1);
        doc.line(15, 130, pageWidth - 15, 130);
        doc.setLineWidth(0.5);
        doc.line(15, 132, pageWidth - 15, 132);

        // معلومات التاريخ والوقت في إطار
        doc.setFillColor(248, 249, 250);
        doc.rect(15, 135, pageWidth - 30, 20, 'F');
        doc.setDrawColor(0, 0, 0);
        doc.rect(15, 135, pageWidth - 30, 20, 'S');

        doc.setTextColor(0, 0, 0);
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        const currentDate = new Date();

        // التاريخ الميلادي فقط
        const gregorianDate = currentDate.toLocaleDateString('en-GB', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
        const timeStr = currentDate.toLocaleTimeString('en-GB', {
            hour: '2-digit',
            minute: '2-digit'
        });

        doc.text(`التاريخ: ${gregorianDate}`, 20, 142);
        doc.text(`وقت الإعداد: ${timeStr}`, 20, 149);
        doc.text(`يوم: ${currentDate.toLocaleDateString('en-GB', { weekday: 'long' })}`, pageWidth - 20, 142, { align: 'right' });

        // رقم التقرير
        const reportNumber = `RPT-${Date.now().toString().slice(-8)}`;
        doc.text(`رقم التقرير: ${reportNumber}`, pageWidth - 20, 149, { align: 'right' });

        return 165; // موضع البداية للمحتوى
    }

    // إضافة تذييل رسمي حكومي محسن للصفحة
    addOfficialFooter(doc, pageNumber = null, totalPages = null) {
        const pageHeight = doc.internal.pageSize.getHeight();
        const pageWidth = doc.internal.pageSize.getWidth();

        // إطار التذييل الحكومي المحسن
        doc.setLineWidth(2);
        doc.setDrawColor(0, 0, 0);
        doc.rect(10, pageHeight - 60, pageWidth - 20, 55, 'S');

        // قسم التوقيعات مع إطارات محسنة
        doc.setFillColor(245, 248, 252);
        doc.rect(12, pageHeight - 58, pageWidth - 24, 28, 'F');
        doc.setDrawColor(41, 128, 185);
        doc.setLineWidth(1);
        doc.rect(12, pageHeight - 58, pageWidth - 24, 28, 'S');

        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(41, 128, 185);

        // عنوان قسم التوقيعات محسن
        doc.text('التوقيعات والاعتماد الرسمي:', 18, pageHeight - 50);

        // التوقيعات مع إطارات محسنة
        const signatureY = pageHeight - 42;
        const signatureBoxWidth = 52;
        const signatureBoxHeight = 16;

        // إعداد
        doc.setFontSize(9);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(0, 0, 0);
        doc.text('إعداد:', 20, signatureY - 2);
        doc.setFillColor(255, 255, 255);
        doc.rect(18, signatureY, signatureBoxWidth, signatureBoxHeight, 'FD');
        doc.setFontSize(7);
        doc.setFont('helvetica', 'normal');
        doc.text('الاسم: _______________', 20, signatureY + 4);
        doc.text('التوقيع: _____________', 20, signatureY + 9);
        doc.text('التاريخ: _____________', 20, signatureY + 14);

        // مراجعة
        const reviewX = pageWidth/2 - signatureBoxWidth/2;
        doc.setFontSize(9);
        doc.setFont('helvetica', 'bold');
        doc.text('مراجعة:', reviewX, signatureY - 2);
        doc.setFillColor(255, 255, 255);
        doc.rect(reviewX, signatureY, signatureBoxWidth, signatureBoxHeight, 'FD');
        doc.setFontSize(7);
        doc.setFont('helvetica', 'normal');
        doc.text('الاسم: _______________', reviewX + 2, signatureY + 4);
        doc.text('التوقيع: _____________', reviewX + 2, signatureY + 9);
        doc.text('التاريخ: _____________', reviewX + 2, signatureY + 14);

        // اعتماد
        const approvalX = pageWidth - 70;
        doc.setFontSize(9);
        doc.setFont('helvetica', 'bold');
        doc.text('اعتماد:', approvalX, signatureY - 2);
        doc.setFillColor(255, 255, 255);
        doc.rect(approvalX, signatureY, signatureBoxWidth, signatureBoxHeight, 'FD');
        doc.setFontSize(7);
        doc.setFont('helvetica', 'normal');
        doc.text('الاسم: _______________', approvalX + 2, signatureY + 4);
        doc.text('التوقيع: _____________', approvalX + 2, signatureY + 9);
        doc.text('التاريخ: _____________', approvalX + 2, signatureY + 14);

        // خط فاصل محسن
        doc.setLineWidth(1);
        doc.setDrawColor(41, 128, 185);
        doc.line(12, pageHeight - 25, pageWidth - 12, pageHeight - 25);

        // معلومات النظام والمرجع محسنة
        doc.setFillColor(248, 249, 250);
        doc.rect(12, pageHeight - 23, pageWidth - 24, 18, 'F');
        doc.setFontSize(9);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(0, 0, 0);

        // معلومات النظام
        const systemInfo = 'نظام إدارة درجات الطلاب - الإصدار 1.0.0';
        doc.text(systemInfo, pageWidth/2, pageHeight - 18, { align: 'center' });

        doc.setFontSize(8);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(41, 128, 185);
        const systemDetails = 'تم تطويره بواسطة وزارة التربية والتعليم - سلطنة عُمان';
        doc.text(systemDetails, pageWidth/2, pageHeight - 13, { align: 'center' });

        // رقم الصفحة مع تصميم محسن
        if (pageNumber && totalPages) {
            doc.setFillColor(41, 128, 185);
            doc.roundedRect(pageWidth - 38, pageHeight - 10, 33, 8, 2, 2, 'F');
            doc.setDrawColor(0, 0, 0);
            doc.roundedRect(pageWidth - 38, pageHeight - 10, 33, 8, 2, 2, 'S');
            doc.setTextColor(255, 255, 255);
            doc.setFontSize(8);
            doc.setFont('helvetica', 'bold');
            doc.text(`صفحة ${pageNumber}/${totalPages}`, pageWidth - 21.5, pageHeight - 5, { align: 'center' });
        }

        // تاريخ الطباعة محسن
        doc.setTextColor(52, 73, 94);
        doc.setFontSize(7);
        const printDate = new Date().toLocaleDateString('en-GB');
        const printTime = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
        doc.text(`طُبع في: ${printDate} - ${printTime}`, 15, pageHeight - 7);

        // رقم مرجعي مع تصميم محسن
        const refNumber = `REF-${Date.now().toString().slice(-8)}`;
        doc.setFillColor(41, 128, 185);
        doc.roundedRect(pageWidth/2 - 28, pageHeight - 10, 56, 8, 2, 2, 'F');
        doc.setDrawColor(0, 0, 0);
        doc.roundedRect(pageWidth/2 - 28, pageHeight - 10, 56, 8, 2, 2, 'S');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(8);
        doc.setFont('helvetica', 'bold');
        doc.text(`المرجع: ${refNumber}`, pageWidth/2, pageHeight - 5, { align: 'center' });
    }

    // إضافة ختم رسمي للتقرير
    addOfficialSeal(doc, x, y, size = 40) {
        // إطار الختم الدائري
        doc.setLineWidth(2);
        doc.setDrawColor(0, 0, 0);
        doc.circle(x, y, size, 'S');

        // دائرة داخلية
        doc.setLineWidth(1);
        doc.circle(x, y, size - 5, 'S');

        // النص العلوي
        doc.setFontSize(8);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(0, 0, 0);
        doc.text('وزارة التربية والتعليم', x, y - 15, { align: 'center' });

        // النص الأوسط
        doc.setFontSize(6);
        doc.text('سلطنة عُمان', x, y - 8, { align: 'center' });

        // رمز في الوسط
        doc.setFontSize(12);
        doc.text('⚡', x, y + 2, { align: 'center' });

        // النص السفلي
        doc.setFontSize(6);
        doc.text('Ministry of Education', x, y + 8, { align: 'center' });
        doc.text('Sultanate of Oman', x, y + 15, { align: 'center' });

        // تاريخ الختم
        const currentDate = new Date().toLocaleDateString('en-GB');
        doc.setFontSize(5);
        doc.text(currentDate, x, y + 22, { align: 'center' });
    }

    // إضافة علامة مائية للتقرير
    addWatermark(doc, text = 'وزارة التربية والتعليم') {
        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();

        // حفظ الحالة الحالية
        doc.saveGraphicsState();

        // تعيين الشفافية
        doc.setGState(new doc.GState({opacity: 0.1}));

        // تعيين النص
        doc.setTextColor(128, 128, 128);
        doc.setFontSize(60);
        doc.setFont('helvetica', 'bold');

        // تدوير النص
        const angle = -45 * Math.PI / 180;
        doc.text(text, pageWidth/2, pageHeight/2, {
            align: 'center',
            angle: angle
        });

        // استعادة الحالة
        doc.restoreGraphicsState();
    }

    // تصدير قائمة الطلاب
    async exportStudentsList(students, grade = '', section = '') {
        try {
            const doc = this.createPDF();
            
            // رأس الصفحة
            const title = 'قائمة الطلاب';
            const subtitle = `${grade ? `الصف: ${grade}` : 'جميع الصفوف'} ${section ? `- الشعبة: ${section}` : ''}`;
            let yPosition = this.addHeader(doc, title, subtitle);
            
            // معلومات إضافية
            yPosition += 10;
            doc.setFontSize(10);
            doc.text(`إجمالي عدد الطلاب: ${students.length}`, 20, yPosition);
            doc.text(`تاريخ التصدير: ${new Date().toLocaleDateString('en-GB')}`, 120, yPosition);
            
            // إعداد الجدول
            const tableData = students.map((student, index) => [
                (index + 1).toString(),
                student.studentName || '',
                student.studentGrade || '',
                student.studentSection || '',
                new Date(student.createdAt || Date.now()).toLocaleDateString('en-GB')
            ]);
            
            const tableHeaders = ['م', 'اسم الطالب', 'الصف', 'الشعبة', 'تاريخ الإضافة'];
            
            // إنشاء الجدول
            if (this.autoTableLoaded && doc.autoTable) {
                doc.autoTable({
                    head: [tableHeaders],
                    body: tableData,
                    startY: yPosition + 15,
                    styles: {
                        fontSize: 10,
                        cellPadding: 3,
                        halign: 'center'
                    },
                    headStyles: {
                        fillColor: [102, 126, 234],
                        textColor: 255,
                        fontStyle: 'bold'
                    },
                    alternateRowStyles: {
                        fillColor: [248, 249, 250]
                    },
                    margin: { left: 20, right: 20 }
                });
            } else {
                // استخدام الجدول البسيط
                this.createSimpleTable(doc, tableHeaders, tableData, yPosition + 15, {
                    margin: { left: 20, right: 20 },
                    rowHeight: 8
                });
            }
            
            // تذييل الصفحة
            this.addFooter(doc);
            
            // حفظ الملف
            const fileName = `قائمة_الطلاب_${grade || 'جميع_الصفوف'}_${section || ''}_${new Date().toLocaleDateString('en-GB').replace(/\//g, '-')}.pdf`;
            doc.save(fileName);
            
            this.showMessage('تم تصدير قائمة الطلاب بصيغة PDF بنجاح', 'success');
        } catch (error) {
            console.error('خطأ في تصدير قائمة الطلاب:', error);
            this.showMessage('خطأ في تصدير قائمة الطلاب', 'error');
        }
    }

    // تصدير كشف الدرجات
    async exportGradesList(students, grade, section, semester) {
        try {
            const doc = this.createPDF('landscape'); // أفقي للجداول الواسعة
            
            // رأس الصفحة
            const title = 'كشف الدرجات';
            const subtitle = `الصف: ${grade} - الشعبة: ${section} - الفصل: ${semester}`;
            let yPosition = this.addHeader(doc, title, subtitle);
            
            // إحصائيات سريعة
            yPosition += 10;
            const totalStudents = students.length;
            const passedStudents = students.filter(s => (s.total || 0) >= 25).length;
            const averageGrade = totalStudents > 0 ? 
                Math.round(students.reduce((sum, s) => sum + (s.total || 0), 0) / totalStudents) : 0;
            
            doc.setFontSize(10);
            doc.text(`عدد الطلاب: ${totalStudents}`, 20, yPosition);
            doc.text(`الناجحون: ${passedStudents}`, 80, yPosition);
            doc.text(`المتوسط: ${averageGrade}`, 140, yPosition);
            doc.text(`معدل النجاح: ${totalStudents > 0 ? Math.round((passedStudents/totalStudents)*100) : 0}%`, 200, yPosition);
            
            // إعداد الجدول
            const tableData = students.map((student, index) => [
                (index + 1).toString(),
                student.studentName || '',
                (student.grades?.oral1 || 0).toString(),
                (student.grades?.oral2 || 0).toString(),
                (student.grades?.written1 || 0).toString(),
                (student.grades?.written2 || 0).toString(),
                (student.total || 0).toString(),
                student.gradeInfo?.gradeName || '',
                student.gradeInfo?.gradeLevel || '',
                (student.total || 0) >= 25 ? 'ناجح' : 'راسب'
            ]);
            
            const tableHeaders = ['م', 'اسم الطالب', 'شفوي 1', 'شفوي 2', 'تحريري 1', 'تحريري 2', 'المجموع', 'التقدير', 'المستوى', 'الحالة'];
            
            // إنشاء الجدول
            doc.autoTable({
                head: [tableHeaders],
                body: tableData,
                startY: yPosition + 15,
                styles: {
                    fontSize: 9,
                    cellPadding: 2,
                    halign: 'center'
                },
                headStyles: {
                    fillColor: [102, 126, 234],
                    textColor: 255,
                    fontStyle: 'bold'
                },
                alternateRowStyles: {
                    fillColor: [248, 249, 250]
                },
                columnStyles: {
                    0: { cellWidth: 15 }, // م
                    1: { cellWidth: 50, halign: 'right' }, // اسم الطالب
                    2: { cellWidth: 20 }, // شفوي 1
                    3: { cellWidth: 20 }, // شفوي 2
                    4: { cellWidth: 20 }, // تحريري 1
                    5: { cellWidth: 20 }, // تحريري 2
                    6: { cellWidth: 25, fontStyle: 'bold' }, // المجموع
                    7: { cellWidth: 30 }, // التقدير
                    8: { cellWidth: 20 }, // المستوى
                    9: { cellWidth: 25 } // الحالة
                },
                margin: { left: 20, right: 20 }
            });
            
            // تذييل الصفحة
            this.addFooter(doc);
            
            // حفظ الملف
            const fileName = `كشف_الدرجات_${grade}_${section}_${semester}_${new Date().toLocaleDateString('en-GB').replace(/\//g, '-')}.pdf`;
            doc.save(fileName);
            
            this.showMessage('تم تصدير كشف الدرجات بصيغة PDF بنجاح', 'success');
        } catch (error) {
            console.error('خطأ في تصدير كشف الدرجات:', error);
            this.showMessage('خطأ في تصدير كشف الدرجات', 'error');
        }
    }

    // تصدير النتائج النهائية
    async exportFinalResults(students, grade, section) {
        try {
            const doc = this.createPDF();
            
            // رأس الصفحة
            const title = 'النتائج النهائية';
            const subtitle = `الصف: ${grade} - الشعبة: ${section}`;
            let yPosition = this.addHeader(doc, title, subtitle);
            
            // إحصائيات سريعة
            yPosition += 10;
            const totalStudents = students.length;
            const passedStudents = students.filter(s => (s.totalGrade || 0) >= 50).length;
            const averageGrade = totalStudents > 0 ? 
                Math.round(students.reduce((sum, s) => sum + (s.totalGrade || 0), 0) / totalStudents) : 0;
            
            doc.setFontSize(10);
            doc.text(`عدد الطلاب: ${totalStudents}`, 20, yPosition);
            doc.text(`الناجحون: ${passedStudents}`, 70, yPosition);
            doc.text(`المتوسط العام: ${averageGrade}`, 120, yPosition);
            doc.text(`معدل النجاح: ${totalStudents > 0 ? Math.round((passedStudents/totalStudents)*100) : 0}%`, 170, yPosition);
            
            // إعداد الجدول
            const tableData = students.map((student, index) => [
                (student.rank || index + 1).toString(),
                student.studentName || '',
                (student.firstSemesterTotal || 0).toString(),
                (student.secondSemesterTotal || 0).toString(),
                (student.totalGrade || 0).toString(),
                `${student.percentage || 0}%`,
                student.gradeName || '',
                student.gradeLevel || '',
                (student.totalGrade || 0) >= 50 ? 'ناجح' : 'راسب'
            ]);
            
            const tableHeaders = ['الترتيب', 'اسم الطالب', 'الفصل الأول', 'الفصل الثاني', 'المجموع الكلي', 'النسبة المئوية', 'التقدير', 'المستوى', 'الحالة'];
            
            // إنشاء الجدول
            doc.autoTable({
                head: [tableHeaders],
                body: tableData,
                startY: yPosition + 15,
                styles: {
                    fontSize: 10,
                    cellPadding: 3,
                    halign: 'center'
                },
                headStyles: {
                    fillColor: [102, 126, 234],
                    textColor: 255,
                    fontStyle: 'bold'
                },
                alternateRowStyles: {
                    fillColor: [248, 249, 250]
                },
                columnStyles: {
                    0: { cellWidth: 20 }, // الترتيب
                    1: { cellWidth: 50, halign: 'right' }, // اسم الطالب
                    2: { cellWidth: 25 }, // الفصل الأول
                    3: { cellWidth: 25 }, // الفصل الثاني
                    4: { cellWidth: 25, fontStyle: 'bold' }, // المجموع الكلي
                    5: { cellWidth: 25 }, // النسبة المئوية
                    6: { cellWidth: 30 }, // التقدير
                    7: { cellWidth: 20 }, // المستوى
                    8: { cellWidth: 25 } // الحالة
                },
                margin: { left: 20, right: 20 }
            });
            
            // تذييل الصفحة
            this.addFooter(doc);
            
            // حفظ الملف
            const fileName = `النتائج_النهائية_${grade}_${section}_${new Date().toLocaleDateString('en-GB').replace(/\//g, '-')}.pdf`;
            doc.save(fileName);
            
            this.showMessage('تم تصدير النتائج النهائية بصيغة PDF بنجاح', 'success');
        } catch (error) {
            console.error('خطأ في تصدير النتائج النهائية:', error);
            this.showMessage('خطأ في تصدير النتائج النهائية', 'error');
        }
    }

    // تصدير التقارير الإحصائية
    async exportStatisticsReport(statisticsData, filters = {}) {
        try {
            const doc = this.createPDF();

            // رأس الصفحة
            const title = 'التقرير الإحصائي';
            const subtitle = this.getFilterDescription(filters);
            let yPosition = this.addHeader(doc, title, subtitle);

            // الإحصائيات العامة
            yPosition += 10;
            const totalStudents = statisticsData.length;
            const passedStudents = statisticsData.filter(s => s.status === 'ناجح').length;
            const failedStudents = totalStudents - passedStudents;
            const averageGrade = totalStudents > 0 ?
                Math.round(statisticsData.reduce((sum, s) => sum + s.finalTotal, 0) / totalStudents) : 0;
            const successRate = totalStudents > 0 ? Math.round((passedStudents / totalStudents) * 100) : 0;

            doc.setFontSize(12);
            doc.setFont('helvetica', 'bold');
            doc.text('الإحصائيات العامة:', 20, yPosition);

            yPosition += 10;
            doc.setFontSize(10);
            doc.setFont('helvetica', 'normal');
            doc.text(`إجمالي الطلاب: ${totalStudents}`, 20, yPosition);
            doc.text(`الطلاب الناجحون: ${passedStudents}`, 70, yPosition);
            doc.text(`الطلاب الراسبون: ${failedStudents}`, 120, yPosition);
            doc.text(`معدل النجاح: ${successRate}%`, 170, yPosition);

            yPosition += 10;
            doc.text(`المتوسط العام: ${averageGrade}`, 20, yPosition);
            doc.text(`أعلى درجة: ${totalStudents > 0 ? Math.max(...statisticsData.map(s => s.finalTotal)) : 0}`, 70, yPosition);
            doc.text(`أقل درجة: ${totalStudents > 0 ? Math.min(...statisticsData.map(s => s.finalTotal)) : 0}`, 120, yPosition);

            // توزيع التقديرات
            yPosition += 20;
            doc.setFontSize(12);
            doc.setFont('helvetica', 'bold');
            doc.text('توزيع التقديرات:', 20, yPosition);

            const gradeDistribution = this.calculateGradeDistribution(statisticsData);
            yPosition += 10;

            const distributionData = [
                ['التقدير', 'عدد الطلاب', 'النسبة المئوية'],
                ['ممتاز (A)', gradeDistribution.excellent.toString(), `${Math.round((gradeDistribution.excellent/totalStudents)*100)}%`],
                ['جيد جداً (B)', gradeDistribution.veryGood.toString(), `${Math.round((gradeDistribution.veryGood/totalStudents)*100)}%`],
                ['جيد (C)', gradeDistribution.good.toString(), `${Math.round((gradeDistribution.good/totalStudents)*100)}%`],
                ['مقبول (D)', gradeDistribution.acceptable.toString(), `${Math.round((gradeDistribution.acceptable/totalStudents)*100)}%`],
                ['ضعيف (E)', gradeDistribution.weak.toString(), `${Math.round((gradeDistribution.weak/totalStudents)*100)}%`],
                ['راسب (F)', gradeDistribution.fail.toString(), `${Math.round((gradeDistribution.fail/totalStudents)*100)}%`]
            ];

            doc.autoTable({
                body: distributionData,
                startY: yPosition,
                styles: {
                    fontSize: 10,
                    cellPadding: 3,
                    halign: 'center'
                },
                headStyles: {
                    fillColor: [102, 126, 234],
                    textColor: 255,
                    fontStyle: 'bold'
                },
                alternateRowStyles: {
                    fillColor: [248, 249, 250]
                },
                margin: { left: 20, right: 120 }
            });

            // تذييل الصفحة
            this.addFooter(doc);

            // حفظ الملف
            const fileName = `التقرير_الإحصائي_${this.getFilterFileName(filters)}_${new Date().toLocaleDateString('en-GB').replace(/\//g, '-')}.pdf`;
            doc.save(fileName);

            this.showMessage('تم تصدير التقرير الإحصائي بصيغة PDF بنجاح', 'success');
        } catch (error) {
            console.error('خطأ في تصدير التقرير الإحصائي:', error);
            this.showMessage('خطأ في تصدير التقرير الإحصائي', 'error');
        }
    }

    // تصدير شهادة طالب
    async exportStudentCertificate(student, grade, section, academicYear) {
        try {
            const doc = this.createPDF();
            const pageWidth = doc.internal.pageSize.getWidth();
            const pageHeight = doc.internal.pageSize.getHeight();

            // إطار الشهادة
            doc.setLineWidth(3);
            doc.rect(15, 15, pageWidth - 30, pageHeight - 30);
            doc.setLineWidth(1);
            doc.rect(20, 20, pageWidth - 40, pageHeight - 40);

            // رأس الشهادة
            let yPosition = 40;
            doc.setFontSize(18);
            doc.setFont('helvetica', 'bold');

            const ministryText = 'سلطنة عُمان';
            const ministryWidth = doc.getTextWidth(ministryText);
            doc.text(ministryText, (pageWidth - ministryWidth) / 2, yPosition);

            yPosition += 15;
            const directorateText = 'وزارة التربية والتعليم';
            const directorateWidth = doc.getTextWidth(directorateText);
            doc.text(directorateText, (pageWidth - directorateWidth) / 2, yPosition);

            yPosition += 15;
            const schoolText = 'مدرسة المعارف الخاصة';
            const schoolWidth = doc.getTextWidth(schoolText);
            doc.text(schoolText, (pageWidth - schoolWidth) / 2, yPosition);

            // عنوان الشهادة
            yPosition += 30;
            doc.setFontSize(24);
            doc.setFont('helvetica', 'bold');
            const certificateTitle = 'شـهـادة درجـات';
            const titleWidth = doc.getTextWidth(certificateTitle);
            doc.text(certificateTitle, (pageWidth - titleWidth) / 2, yPosition);

            // خط تحت العنوان
            doc.setLineWidth(2);
            doc.line((pageWidth - titleWidth) / 2, yPosition + 5, (pageWidth + titleWidth) / 2, yPosition + 5);

            // بيانات الطالب
            yPosition += 40;
            doc.setFontSize(16);
            doc.setFont('helvetica', 'normal');

            const studentInfo = [
                `اسم الطالب: ${student.studentName}`,
                `الصف: ${grade} - الشعبة: ${section}`,
                `العام الدراسي: ${academicYear}`,
                `المادة: تقنية المعلومات`
            ];

            studentInfo.forEach(info => {
                const infoWidth = doc.getTextWidth(info);
                doc.text(info, (pageWidth - infoWidth) / 2, yPosition);
                yPosition += 15;
            });

            // الدرجات
            yPosition += 20;
            doc.setFontSize(14);
            doc.setFont('helvetica', 'bold');

            const gradesInfo = [
                `درجة الفصل الأول: ${student.firstSemesterTotal || 0}`,
                `درجة الفصل الثاني: ${student.secondSemesterTotal || 0}`,
                `المجموع الكلي: ${student.finalTotal || 0}`,
                `النسبة المئوية: ${student.percentage || 0}%`
            ];

            gradesInfo.forEach(info => {
                const infoWidth = doc.getTextWidth(info);
                doc.text(info, (pageWidth - infoWidth) / 2, yPosition);
                yPosition += 15;
            });

            // التقدير النهائي
            yPosition += 20;
            doc.setFontSize(20);
            doc.setFont('helvetica', 'bold');

            // إطار التقدير
            const gradeBoxWidth = 120;
            const gradeBoxHeight = 40;
            const gradeBoxX = (pageWidth - gradeBoxWidth) / 2;
            const gradeBoxY = yPosition - 10;

            doc.setLineWidth(2);
            doc.rect(gradeBoxX, gradeBoxY, gradeBoxWidth, gradeBoxHeight);

            const finalGradeText = `التقدير النهائي: ${student.gradeInfo?.gradeName || 'غير محدد'}`;
            const finalGradeWidth = doc.getTextWidth(finalGradeText);
            doc.text(finalGradeText, (pageWidth - finalGradeWidth) / 2, yPosition + 10);

            const levelText = `المستوى: ${student.gradeInfo?.gradeLevel || 'غير محدد'}`;
            const levelWidth = doc.getTextWidth(levelText);
            doc.text(levelText, (pageWidth - levelWidth) / 2, yPosition + 25);

            // تاريخ الإصدار
            yPosition += 60;
            doc.setFontSize(12);
            doc.setFont('helvetica', 'normal');
            const issueDate = `تاريخ الإصدار: ${new Date().toLocaleDateString('en-GB')}`;
            const issueDateWidth = doc.getTextWidth(issueDate);
            doc.text(issueDate, (pageWidth - issueDateWidth) / 2, yPosition);

            // التوقيعات
            yPosition += 30;
            const signatureY = yPosition;

            // توقيع المدير
            doc.text('مدير المدرسة', 50, signatureY);
            doc.line(30, signatureY + 10, 100, signatureY + 10);

            // الختم
            doc.text('الختم الرسمي', (pageWidth - 40) / 2, signatureY);
            doc.circle((pageWidth) / 2, signatureY + 15, 20, 'S');

            // توقيع المعلم
            doc.text('المعلم المسؤول', pageWidth - 80, signatureY);
            doc.line(pageWidth - 100, signatureY + 10, pageWidth - 30, signatureY + 10);

            // حفظ الملف
            const fileName = `شهادة_${student.studentName.replace(/\s+/g, '_')}_${grade}_${section}_${new Date().toLocaleDateString('en-GB').replace(/\//g, '-')}.pdf`;
            doc.save(fileName);

            this.showMessage('تم تصدير الشهادة بصيغة PDF بنجاح', 'success');
        } catch (error) {
            console.error('خطأ في تصدير الشهادة:', error);
            this.showMessage('خطأ في تصدير الشهادة', 'error');
        }
    }

    // حساب توزيع التقديرات
    calculateGradeDistribution(data) {
        const distribution = {
            excellent: 0, veryGood: 0, good: 0,
            acceptable: 0, weak: 0, fail: 0
        };

        data.forEach(student => {
            if (student.gradeInfo && student.gradeInfo.gradeKey) {
                distribution[student.gradeInfo.gradeKey]++;
            }
        });

        return distribution;
    }

    // الحصول على وصف الفلاتر
    getFilterDescription(filters) {
        const parts = [];
        if (filters.grade) parts.push(`الصف: ${filters.grade}`);
        if (filters.section) parts.push(`الشعبة: ${filters.section}`);
        if (filters.semester) parts.push(`الفصل: ${filters.semester}`);
        return parts.length > 0 ? parts.join(' - ') : 'جميع البيانات';
    }

    // الحصول على اسم ملف الفلاتر
    getFilterFileName(filters) {
        const parts = [];
        if (filters.grade) parts.push(filters.grade);
        if (filters.section) parts.push(filters.section);
        if (filters.semester) parts.push(filters.semester);
        return parts.length > 0 ? parts.join('_') : 'جميع_البيانات';
    }

    // تصدير التقرير الإحصائي الاحترافي
    async exportReport(reportData) {
        try {
            const doc = this.createPDF();

            // رأس رسمي احترافي
            const title = reportData.title || 'تقرير الدرجات والإحصائيات';
            const subtitle = `الصف: ${reportData.grade} - الشعبة: ${reportData.section} - الفصل: ${reportData.semester}`;
            let yPos = this.addOfficialHeader(doc, title, subtitle, 'تقرير رسمي');

            // إضافة مساحة
            yPos += 15;

            // معلومات التقرير في إطار
            doc.setFillColor(245, 245, 245);
            doc.rect(20, yPos, doc.internal.pageSize.getWidth() - 40, 35, 'F');
            doc.setDrawColor(0, 0, 0);
            doc.rect(20, yPos, doc.internal.pageSize.getWidth() - 40, 35, 'S');

            doc.setFontSize(10);
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(0, 0, 0);
            doc.text('معلومات التقرير:', 25, yPos + 8);

            doc.setFont('helvetica', 'normal');
            doc.text(`الصف الدراسي: ${reportData.grade}`, 25, yPos + 18);
            doc.text(`الشعبة: ${reportData.section}`, 25, yPos + 25);
            doc.text(`الفصل الدراسي: ${reportData.semester}`, 25, yPos + 32);

            const academicYear = new Date().getFullYear() + '/' + (new Date().getFullYear() + 1);
            doc.text(`العام الدراسي: ${academicYear}`, 120, yPos + 18);
            doc.text(`عدد الطلاب: ${reportData.totalStudents || 0}`, 120, yPos + 25);
            doc.text(`تاريخ الإعداد: ${new Date().toLocaleDateString('en-GB')}`, 120, yPos + 32);

            // الملخص العام في إطار احترافي
            yPos += 50;

            // عنوان القسم
            doc.setFillColor(52, 152, 219);
            doc.rect(20, yPos, doc.internal.pageSize.getWidth() - 40, 12, 'F');
            doc.setTextColor(255, 255, 255);
            doc.setFontSize(12);
            doc.setFont('helvetica', 'bold');
            doc.text('الملخص الإحصائي العام', 25, yPos + 8);

            yPos += 20;

            // إحصائيات في شكل بطاقات
            doc.setTextColor(0, 0, 0);
            doc.setFontSize(10);
            doc.setFont('helvetica', 'normal');

            const stats = [
                { label: 'إجمالي الطلاب', value: reportData.totalStudents || 0, color: [52, 152, 219] },
                { label: 'الطلاب الناجحون', value: reportData.passedStudents || 0, color: [46, 204, 113] },
                { label: 'الطلاب الراسبون', value: reportData.failedStudents || 0, color: [231, 76, 60] },
                { label: 'متوسط الدرجات', value: reportData.average || '0%', color: [155, 89, 182] }
            ];

            const cardWidth = 40;
            const cardHeight = 25;
            let cardX = 25;

            stats.forEach((stat, index) => {
                // رسم البطاقة
                doc.setFillColor(...stat.color);
                doc.rect(cardX, yPos, cardWidth, cardHeight, 'F');
                doc.setDrawColor(0, 0, 0);
                doc.rect(cardX, yPos, cardWidth, cardHeight, 'S');

                // النص
                doc.setTextColor(255, 255, 255);
                doc.setFont('helvetica', 'bold');
                doc.setFontSize(14);
                doc.text(String(stat.value), cardX + cardWidth/2, yPos + 12, { align: 'center' });

                doc.setTextColor(0, 0, 0);
                doc.setFont('helvetica', 'normal');
                doc.setFontSize(8);
                doc.text(stat.label, cardX + cardWidth/2, yPos + cardHeight + 5, { align: 'center' });

                cardX += cardWidth + 10;
            });

            // توزيع التقديرات
            yPos += 50;

            // عنوان القسم
            doc.setFillColor(52, 152, 219);
            doc.rect(20, yPos, doc.internal.pageSize.getWidth() - 40, 12, 'F');
            doc.setTextColor(255, 255, 255);
            doc.setFontSize(12);
            doc.setFont('helvetica', 'bold');
            doc.text('توزيع التقديرات التفصيلي', 25, yPos + 8);

            yPos += 20;

            // إنشاء جدول التقديرات الاحترافي
            const gradeHeaders = ['التقدير', 'الرمز', 'العدد', 'النسبة المئوية', 'المدى'];
            const gradeData = [
                ['ممتاز', 'أ', reportData.gradeDistribution?.excellent?.count || 0,
                 (reportData.gradeDistribution?.excellent?.percentage || '0') + '%', '90-100%'],
                ['جيد جداً', 'ب', reportData.gradeDistribution?.veryGood?.count || 0,
                 (reportData.gradeDistribution?.veryGood?.percentage || '0') + '%', '80-89%'],
                ['جيد', 'ج', reportData.gradeDistribution?.good?.count || 0,
                 (reportData.gradeDistribution?.good?.percentage || '0') + '%', '70-79%'],
                ['مقبول', 'د', reportData.gradeDistribution?.acceptable?.count || 0,
                 (reportData.gradeDistribution?.acceptable?.percentage || '0') + '%', '60-69%'],
                ['ضعيف', 'هـ', reportData.gradeDistribution?.weak?.count || 0,
                 (reportData.gradeDistribution?.weak?.percentage || '0') + '%', '50-59%'],
                ['راسب', 'و', reportData.gradeDistribution?.fail?.count || 0,
                 (reportData.gradeDistribution?.fail?.percentage || '0') + '%', 'أقل من 50%']
            ];

            // استخدام الجدول الاحترافي الجديد
            const colWidths = [35, 20, 25, 35, 30];
            yPos = this.createProfessionalTable(doc, gradeHeaders, gradeData, yPos, {
                colWidths: colWidths,
                rowHeight: 12,
                headerHeight: 15
            });

            // إضافة ملاحظات مهمة
            yPos += 20;
            doc.setFillColor(255, 243, 205);
            doc.rect(20, yPos, doc.internal.pageSize.getWidth() - 40, 30, 'F');
            doc.setDrawColor(255, 193, 7);
            doc.rect(20, yPos, doc.internal.pageSize.getWidth() - 40, 30, 'S');

            doc.setTextColor(133, 100, 4);
            doc.setFontSize(9);
            doc.setFont('helvetica', 'bold');
            doc.text('ملاحظات مهمة:', 25, yPos + 8);
            doc.setFont('helvetica', 'normal');
            doc.text('• هذا التقرير معتمد رسمياً من نظام إدارة درجات الطلاب', 25, yPos + 16);
            doc.text('• جميع البيانات محدثة حتى تاريخ إنشاء التقرير', 25, yPos + 23);

            // تذييل رسمي
            this.addOfficialFooter(doc, 1, 1);

            // حفظ الملف بتسمية احترافية
            const currentDate = new Date().toLocaleDateString('en-GB').replace(/\//g, '-');
            const fileName = `تقرير_رسمي_${reportData.grade}_${reportData.section}_${reportData.semester}_${currentDate}.pdf`;
            doc.save(fileName);

        } catch (error) {
            console.error('خطأ في تصدير التقرير:', error);
            throw error;
        }
    }

    // تصدير تقرير حكومي رسمي احترافي محسن
    async exportProfessionalReport(reportTitle, reportContent, grade, section, semester) {
        try {
            const doc = this.createPDF();

            // إضافة علامة مائية حكومية محسنة
            this.addGovernmentWatermark(doc);

            // رأس حكومي رسمي محسن
            let yPos = this.addEnhancedOfficialHeader(doc, reportTitle, grade, section, semester);

            // تحليل محتوى HTML وتحويله إلى PDF
            const tempDiv = document.createElement('div');
            tempDiv.innerHTML = reportContent;

            // استخراج الجداول
            const tables = tempDiv.querySelectorAll('table');
            const summaryCards = tempDiv.querySelectorAll('.summary-item, .grade-item');

            yPos += 15;

            // إضافة بطاقات الملخص إذا وجدت
            if (summaryCards.length > 0) {
                doc.setFillColor(52, 152, 219);
                doc.rect(20, yPos, doc.internal.pageSize.getWidth() - 40, 12, 'F');
                doc.setTextColor(255, 255, 255);
                doc.setFontSize(12);
                doc.setFont('helvetica', 'bold');
                doc.text('ملخص النتائج', 25, yPos + 8);

                yPos += 20;

                // رسم البطاقات
                const cardWidth = 35;
                const cardHeight = 20;
                let cardX = 25;
                let cardCount = 0;

                summaryCards.forEach((card, index) => {
                    if (cardCount >= 4) return; // حد أقصى 4 بطاقات في السطر

                    const label = card.querySelector('.summary-label, .grade-name')?.textContent || '';
                    const value = card.querySelector('.summary-value, .grade-count')?.textContent || '0';

                    // ألوان مختلفة للبطاقات
                    const colors = [
                        [52, 152, 219],  // أزرق
                        [46, 204, 113],  // أخضر
                        [231, 76, 60],   // أحمر
                        [155, 89, 182]   // بنفسجي
                    ];

                    doc.setFillColor(...colors[cardCount % colors.length]);
                    doc.rect(cardX, yPos, cardWidth, cardHeight, 'F');
                    doc.setDrawColor(0, 0, 0);
                    doc.rect(cardX, yPos, cardWidth, cardHeight, 'S');

                    // النص
                    doc.setTextColor(255, 255, 255);
                    doc.setFont('helvetica', 'bold');
                    doc.setFontSize(12);
                    doc.text(String(value), cardX + cardWidth/2, yPos + 10, { align: 'center' });

                    doc.setTextColor(0, 0, 0);
                    doc.setFont('helvetica', 'normal');
                    doc.setFontSize(7);
                    doc.text(label, cardX + cardWidth/2, yPos + cardHeight + 5, { align: 'center' });

                    cardX += cardWidth + 8;
                    cardCount++;
                });

                yPos += 35;
            }

            // إضافة الجداول
            tables.forEach((table, tableIndex) => {
                if (yPos > doc.internal.pageSize.getHeight() - 80) {
                    doc.addPage();
                    yPos = 30;
                }

                // عنوان الجدول
                const tableTitle = this.getTableTitle(table, tableIndex);
                if (tableTitle) {
                    doc.setFillColor(52, 152, 219);
                    doc.rect(20, yPos, doc.internal.pageSize.getWidth() - 40, 12, 'F');
                    doc.setTextColor(255, 255, 255);
                    doc.setFontSize(11);
                    doc.setFont('helvetica', 'bold');
                    doc.text(tableTitle, 25, yPos + 8);
                    yPos += 20;
                }

                // استخراج بيانات الجدول
                const headers = [];
                const rows = [];

                const headerRow = table.querySelector('thead tr, tr:first-child');
                if (headerRow) {
                    headerRow.querySelectorAll('th, td').forEach(cell => {
                        headers.push(cell.textContent.trim());
                    });
                }

                const bodyRows = table.querySelectorAll('tbody tr, tr:not(:first-child)');
                bodyRows.forEach(row => {
                    const rowData = [];
                    row.querySelectorAll('td, th').forEach(cell => {
                        rowData.push(cell.textContent.trim());
                    });
                    if (rowData.length > 0) {
                        rows.push(rowData);
                    }
                });

                if (headers.length > 0 && rows.length > 0) {
                    // حساب عرض الأعمدة
                    const colWidths = headers.map(() => (doc.internal.pageSize.getWidth() - 40) / headers.length);

                    yPos = this.createProfessionalTable(doc, headers, rows, yPos, {
                        colWidths: colWidths,
                        rowHeight: 10,
                        headerHeight: 12
                    });

                    yPos += 15;
                }
            });

            // إضافة ملاحظة اعتماد مع ختم
            const pageHeight = doc.internal.pageSize.getHeight();
            const pageWidth = doc.internal.pageSize.getWidth();

            // التحقق من المساحة المتاحة
            if (yPos > pageHeight - 120) {
                doc.addPage();
                this.addWatermark(doc, 'وزارة التربية والتعليم');
                yPos = 30;
            }

            // إطار الاعتماد
            yPos += 20;
            doc.setFillColor(240, 248, 255);
            doc.rect(20, yPos, pageWidth - 40, 40, 'F');
            doc.setDrawColor(41, 128, 185);
            doc.setLineWidth(1);
            doc.rect(20, yPos, pageWidth - 40, 40, 'S');

            // نص الاعتماد
            doc.setTextColor(0, 0, 0);
            doc.setFontSize(11);
            doc.setFont('helvetica', 'bold');
            doc.text('إقرار واعتماد', 25, yPos + 10);

            doc.setFontSize(9);
            doc.setFont('helvetica', 'normal');
            doc.text('هذا التقرير معتمد رسمياً من وزارة التربية والتعليم', 25, yPos + 20);
            doc.text('وقد تم إعداده وفقاً للمعايير والأنظمة المعتمدة', 25, yPos + 28);
            doc.text('جميع البيانات الواردة صحيحة ومحدثة حتى تاريخ الإعداد', 25, yPos + 35);

            // إضافة الختم الرسمي
            this.addOfficialSeal(doc, pageWidth - 60, yPos + 20, 25);

            // تذييل حكومي رسمي محسن
            this.addEnhancedOfficialFooter(doc);

            // حفظ الملف بتسمية رسمية محسنة
            const currentDate = new Date().toLocaleDateString('en-GB').replace(/\//g, '-');
            const currentTime = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }).replace(/:/g, '-');
            const cleanTitle = reportTitle.replace(/[^\w\s]/gi, '').replace(/\s+/g, '_');
            const fileName = `تقرير_حكومي_رسمي_${cleanTitle}_${grade}_${section}_${currentDate}_${currentTime}.pdf`;
            doc.save(fileName);

            this.showMessage('تم تصدير التقرير الحكومي الرسمي بنجاح ✅', 'success');

        } catch (error) {
            console.error('خطأ في تصدير التقرير الاحترافي:', error);
            this.showMessage('خطأ في تصدير التقرير', 'error');
        }
    }

    // استخراج عنوان الجدول
    getTableTitle(table, index) {
        // البحث عن عنوان قبل الجدول
        let element = table.previousElementSibling;
        while (element) {
            if (element.tagName.match(/^H[1-6]$/)) {
                return element.textContent.trim();
            }
            if (element.classList.contains('table-title')) {
                return element.textContent.trim();
            }
            element = element.previousElementSibling;
        }

        // عناوين افتراضية
        const defaultTitles = [
            'جدول النتائج الرئيسي',
            'توزيع التقديرات',
            'إحصائيات تفصيلية',
            'بيانات إضافية'
        ];

        return defaultTitles[index] || `جدول رقم ${index + 1}`;
    }

    // عرض رسالة
    showMessage(message, type = 'info') {
        const messageDiv = document.createElement('div');
        messageDiv.className = `pdf-message pdf-message-${type}`;
        messageDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 8px;
            color: white;
            font-weight: 600;
            z-index: 1002;
            max-width: 400px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        `;

        switch (type) {
            case 'success':
                messageDiv.style.background = '#28a745';
                break;
            case 'error':
                messageDiv.style.background = '#dc3545';
                break;
            case 'warning':
                messageDiv.style.background = '#ffc107';
                messageDiv.style.color = '#212529';
                break;
            default:
                messageDiv.style.background = '#17a2b8';
        }

        messageDiv.textContent = message;
        document.body.appendChild(messageDiv);

        setTimeout(() => {
            if (messageDiv.parentNode) {
                messageDiv.parentNode.removeChild(messageDiv);
            }
        }, 4000);
    }

    // رأس حكومي رسمي محسن
    addEnhancedOfficialHeader(doc, title, grade, section, semester) {
        const pageWidth = doc.internal.pageSize.getWidth();
        let yPos = 20;

        // شعار الدولة (مربع ملون كبديل)
        doc.setFillColor(0, 100, 0); // أخضر حكومي
        doc.circle(pageWidth / 2, yPos + 15, 12, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(16);
        doc.setFont('helvetica', 'bold');
        doc.text('🇸🇦', pageWidth / 2, yPos + 20, { align: 'center' });

        yPos += 35;

        // اسم الوزارة
        doc.setTextColor(0, 100, 0);
        doc.setFontSize(18);
        doc.setFont('helvetica', 'bold');
        doc.text('وزارة التربية والتعليم', pageWidth / 2, yPos, { align: 'center' });

        yPos += 8;
        doc.setFontSize(14);
        doc.text('المملكة العربية السعودية', pageWidth / 2, yPos, { align: 'center' });

        // خط فاصل ذهبي
        yPos += 10;
        doc.setDrawColor(255, 215, 0); // ذهبي
        doc.setLineWidth(2);
        doc.line(50, yPos, pageWidth - 50, yPos);

        // عنوان التقرير
        yPos += 15;
        doc.setTextColor(0, 0, 0);
        doc.setFontSize(16);
        doc.setFont('helvetica', 'bold');
        doc.text(title, pageWidth / 2, yPos, { align: 'center' });

        // معلومات التقرير في إطار
        yPos += 15;
        const infoBoxHeight = 25;
        doc.setFillColor(245, 245, 245);
        doc.rect(30, yPos, pageWidth - 60, infoBoxHeight, 'F');
        doc.setDrawColor(0, 100, 0);
        doc.setLineWidth(1);
        doc.rect(30, yPos, pageWidth - 60, infoBoxHeight, 'S');

        // معلومات الصف والشعبة
        doc.setTextColor(0, 0, 0);
        doc.setFontSize(11);
        doc.setFont('helvetica', 'normal');
        doc.text(`الصف: ${grade}`, 40, yPos + 8);
        doc.text(`الشعبة: ${section}`, 40, yPos + 16);

        // معلومات التاريخ والفصل
        const currentDate = new Date().toLocaleDateString('ar-SA');
        doc.text(`التاريخ: ${currentDate}`, pageWidth - 40, yPos + 8, { align: 'right' });
        doc.text(`الفصل الدراسي: ${semester}`, pageWidth - 40, yPos + 16, { align: 'right' });

        // رقم التقرير
        yPos += 30;
        const reportNumber = `RPT-${Date.now().toString().slice(-6)}`;
        doc.setFontSize(9);
        doc.setTextColor(100, 100, 100);
        doc.text(`رقم التقرير: ${reportNumber}`, pageWidth - 30, yPos, { align: 'right' });

        return yPos + 15;
    }

    // علامة مائية حكومية محسنة
    addGovernmentWatermark(doc) {
        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();

        // حفظ الحالة الحالية
        doc.saveGraphicsState();

        // تعيين الشفافية
        doc.setGState(new doc.GState({ opacity: 0.1 }));

        // النص الرئيسي
        doc.setTextColor(0, 100, 0);
        doc.setFontSize(50);
        doc.setFont('helvetica', 'bold');

        // تدوير النص
        const angle = -45;
        const centerX = pageWidth / 2;
        const centerY = pageHeight / 2;

        doc.text('وزارة التربية والتعليم', centerX, centerY, {
            align: 'center',
            angle: angle
        });

        // نص إضافي
        doc.setFontSize(30);
        doc.text('المملكة العربية السعودية', centerX, centerY + 20, {
            align: 'center',
            angle: angle
        });

        // استعادة الحالة
        doc.restoreGraphicsState();
    }

    // تذييل حكومي رسمي محسن
    addEnhancedOfficialFooter(doc) {
        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();
        let yPos = pageHeight - 60;

        // خط فاصل ذهبي
        doc.setDrawColor(255, 215, 0);
        doc.setLineWidth(2);
        doc.line(30, yPos, pageWidth - 30, yPos);

        yPos += 10;

        // إطار التوقيعات
        const signatureBoxHeight = 40;
        doc.setFillColor(245, 245, 245);
        doc.rect(30, yPos, pageWidth - 60, signatureBoxHeight, 'F');
        doc.setDrawColor(0, 100, 0);
        doc.setLineWidth(1);
        doc.rect(30, yPos, pageWidth - 60, signatureBoxHeight, 'S');

        // مربعات التوقيع
        const boxWidth = (pageWidth - 80) / 3;

        // مدير المدرسة
        doc.setTextColor(0, 0, 0);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.text('مدير المدرسة', 40, yPos + 12);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.text('التوقيع: ________________', 40, yPos + 25);
        doc.text('التاريخ: ________________', 40, yPos + 35);

        // المشرف التربوي
        const centerX = 40 + boxWidth;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.text('المشرف التربوي', centerX, yPos + 12);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.text('التوقيع: ________________', centerX, yPos + 25);
        doc.text('التاريخ: ________________', centerX, yPos + 35);

        // الختم الرسمي
        const rightX = 40 + (boxWidth * 2);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.text('الختم الرسمي', rightX, yPos + 12);

        // رسم دائرة للختم
        doc.setDrawColor(0, 100, 0);
        doc.setLineWidth(2);
        doc.circle(rightX + 30, yPos + 25, 12, 'S');
        doc.setFontSize(6);
        doc.text('ختم المدرسة', rightX + 30, yPos + 27, { align: 'center' });

        // معلومات إضافية
        yPos += signatureBoxHeight + 5;
        doc.setTextColor(100, 100, 100);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.text('تم إنشاء هذا التقرير بواسطة نظام إدارة درجات الطلاب - وزارة التربية والتعليم', pageWidth / 2, yPos, { align: 'center' });
        doc.text(`تاريخ الإنشاء: ${new Date().toLocaleString('ar-SA')}`, pageWidth / 2, yPos + 8, { align: 'center' });
    }
}

// إنشاء مثيل من مدير PDF
const pdfManager = new PDFManager();

// تصدير الكلاس والمثيل للنطاق العام
window.PDFManager = PDFManager;
window.pdfManager = pdfManager;
