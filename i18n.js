/* عربي / English: قاموس + مترجم DOM */
(function(){
var EX={
'تاج الأناقة':'Elegance Crown','الطلبات':'Orders','الزبائن':'Customers','تصاميمي':'My designs','الموظفين':'Staff','خروج':'Log out',
'أمامي':'Front','خلفي':'Back','تطريز يدوي':'Hand embroidery','رفيع':'Thin','وسط':'Medium','سميك':'Thick','تراجع':'Undo','مسح':'Clear','إنهاء':'Done',
'على عارضة':'On mannequin','اعرض على عارضة':'Show on mannequin','على عارضة ✓':'On mannequin ✓',
'موديل الزبونة على المنيكان':'Customer model on mannequin','ارفعي صورة الموديل اللي عاجبها وهتتحط فوق المنيكان. اسحبيها بصباعك لتظبيط المكان.':'Upload the model photo she likes and it is placed over the mannequin. Drag it with your finger to adjust.',
'ارفع صورة موديل الزبونة':'Upload customer model photo','الحجم':'Size','الدوران':'Rotation','الشفافية':'Opacity','تغيير لون القماش على الصورة':'Change fabric color on the photo','اضغطي على الفستان في الصورة':'Tap the dress in the photo','اللون الجديد':'New color','القوة':'Strength','دقة اختيار القماش':'Fabric selection tolerance','رجوع للون الأصلي':'Back to original color','إزالة الخلفية البيضاء':'Remove white background','إعادة الضبط':'Reset','حفظ صورة التركيب':'Save composite image','إزالة':'Remove',
'نوع الفستان':'Dress type','فساتين سهرة':'Evening dresses','فساتين أطفال':'Kids dresses','فساتين محجبات':'Hijabi dresses','عبايات':'Abayas','مكتبة الموديلات الجاهزة':'Ready model library','الكل':'All','سهرة':'Evening','أطفال':'Kids','محجبات':'Hijabi',
'القماش':'Fabric','صوّر أو ارفع صورة القماش الحقيقي':'Take or upload a photo of the real fabric','إزالة الصورة':'Remove photo','لون القماش':'Fabric color','لون مخصص:':'Custom color:','لون مخصص':'Custom color',
'اسم المحل':'Shop name','يظهر على بطاقة التصميم':'shown on the design sheet','(يظهر على بطاقة التصميم)':'(shown on the design sheet)','اسم المحل أو الأتيليه':'Shop or atelier name','رقم واتساب المحل (لزر الطلب)':'Shop WhatsApp number',
'بيانات الزبونة':'Customer details','المصمم':'Designer','الخياط':'Tailor','المرسل':'Sender','اسم الزبونة':'Customer name','رقم جوال الزبونة':'Customer phone','المناسبة':'Occasion','تاريخ التسليم':'Delivery date',
'الصدر (سم)':'Bust (cm)','الخصر (سم)':'Waist (cm)','الأرداف (سم)':'Hips (cm)','الطول (سم)':'Length (cm)','الكتف (سم)':'Shoulder (cm)','طول الذراع (سم)':'Arm length (cm)','محيط الرقبة (سم)':'Neck (cm)',
'وصف الطلب والملاحظات':'Order description and notes','حفظ بيانات الزبونة في السجل':'Save customer to records',
'حساب السعر':'Price calculator','سعر كل إضافة محددة':'Price per selected extra','تكلفة الشغل (خياطة)':'Labor cost (sewing)','تكاليف إضافية (شك/بطانة...)':'Extra costs (beading/lining...)','هامش الربح %':'Profit margin %','العملة':'Currency','ريال':'SAR',
'أدخل بيانات التكلفة ليظهر السعر المقترح':'Enter costs to see the suggested price','أدخل أجرة الشغل والإضافات ليظهر السعر المقترح':'Enter labor and extras to see the suggested price','أدخل أجرة الشغل والإضافات':'Enter labor and extras',
'حفظ التصميم':'Save design','حفظ التعديلات':'Save changes','لينك التصميم (يبعته للزبونة)':'Design link (send to customer)','مشاركة صورة':'Share image','تصدير صورة الفستان':'Export dress image','ورقة التصميم الكاملة (تحميل / طباعة / واتساب)':'Full design sheet (download / print / WhatsApp)',
'تصاميمي المحفوظة':'My saved designs','مشاركة المعرض':'Share gallery','علّم أجمل التصاميم ثم اضغط "مشاركة المعرض" لإرسال لينك معرض أعمالك.':'Star your best designs then tap "Share gallery" to send your portfolio link.',
'سجل الزبائن':'Customer records','متابعة الطلبات':'Order tracking','طلب جديد':'New order','رقم الجوال':'Phone','كود الموديل':'Model code','ربط بتصميم محفوظ':'Link to a saved design','اختار تصميمًا (اختياري)':'Choose a design (optional)','— اختار تصميمًا (اختياري) —':'— Choose a design (optional) —',
'نوع القماش':'Fabric type','نظام المقاس':'Size system','بدون مقاس':'No size','جاهزة (S/M/L/XL أو رقم)':'Ready (S/M/L/XL or number)','مخصصة (تفصيل على مقاس الزبونة)':'Custom (made to her measurements)','المقاس الجاهز':'Ready size','سحب مقاسات الزبونة من ملفها':'Pull customer measurements from her file',
'الصدر':'Bust','الخصر':'Waist','الأرداف':'Hips','الطول':'Length','الكتف':'Shoulder','طول الذراع':'Arm length','الرقبة':'Neck','محيط الرقبة':'Neck','الإجمالي':'Total','المدفوع':'Paid','المتبقي':'Remaining','المتبقي: ٠':'Remaining: 0',
'تاريخ الاستلام المتوقع':'Expected pickup date','مرحلة الشغل':'Work stage','استلام القماش':'Fabric received','قص':'Cutting','خياطة':'Sewing','تطريز / شك':'Embroidery / beading','تجهيز نهائي':'Final finishing','جاهز للتسليم':'Ready for delivery','تم التسليم':'Delivered',
'تم الفحص من المصمم':'Checked by designer','تاريخ الفحص':'Check date','تمت البروفة مع الزبونة':'Fitting done with customer','تاريخ البروفة':'Fitting date','حصل تعديل بعد البروفة':'Alteration after fitting','المخطئ في التعديل':'Who made the mistake','المحل':'Shop','الزبونة':'Customer','رقم فاتورة التعديل':'Alteration invoice no.','ملاحظات':'Notes','حفظ الطلب':'Save order',
'سجّل دخولك للمتابعة':'Sign in to continue','أول استخدام على الجهاز ده — أنشئ حساب':'First use on this device: create account','المدير':'Manager','(صاحب كل الصلاحيات):':'(full access):','إنشاء حساب المدير':'Create manager account','دخول':'Log in','دخول كضيف (تصفح وتصميم فقط)':'Continue as guest (browse and design only)','اسم مستخدم الموظف':'Staff username','كلمة السر':'Password','إضافة موظف':'Add staff','الموظف يشوف الطلبات والزبائن بس. المدير يشوف كل حاجة.':'Staff see orders and customers only. The manager sees everything.',
'اسم المستخدم':'Username','تأكيد كلمة السر':'Confirm password','كلمة سر للموظف':'Staff password','مثال: أم محمد':'e.g. Um Mohammed','مثال: فرح، خطوبة، سهرة':'e.g. wedding, engagement, party','مثال: أتيليه الأناقة':'e.g. Elegance Atelier','اسم المصمم':'Designer name','اسم الخياط':'Tailor name','اسم المرسل / المجهّز':'Sender / preparer name','مثال: ساتان':'e.g. satin',
'مثال: الفستان للخطوبة، عايزة شك خفيف على الصدر والذيل متوسط...':'e.g. dress for the engagement, light beading on the bust, medium train...','أي تفاصيل إضافية عن الطلب...':'Any extra order details...','اختار أو اكتب اسمًا':'Choose or type a name','مثال: 9665XXXXXXXX بدون + أو 00':'e.g. 9665XXXXXXXX, no + or 00',
'ابحث عن موديل...':'Search a model...','🔍 ابحث عن موديل...':'🔍 Search a model...',
'نوع':'Type','النوع':'Type','الياقة':'Neckline','الياقة (شكل الرقبة)':'Neckline','الياقة (الرقبة)':'Neckline','الصدر (الكورساج)':'Bodice','الأكمام':'Sleeves','الاكمام':'Sleeves','الخصر (القصة)':'Waist','التنورة':'Skirt','الظهر':'Back','الذيل':'Train','الإضافات':'Extras','إضافات':'Extras','الاكسسوارات':'Accessories',
'أبيض':'White','أحمر':'Red','أخضر':'Green','أزرق':'Blue','أسود':'Black','أصفر':'Yellow','برتقالي':'Orange','برونزي':'Bronze','بنفسجي':'Purple','بني':'Brown','بوردو':'Burgundy','بيج':'Beige','تركواز':'Turquoise','رمادي':'Gray','زمردي':'Emerald','زيتي':'Olive','سماوي':'Sky blue','عنابي':'Maroon','فضي':'Silver','فوشيا':'Fuchsia','كحلي':'Navy','كريمي':'Cream','لافندر':'Lavender','موف':'Mauve','نحاسي':'Copper','وردي':'Pink','ذهبي':'Gold',
'ساتان':'Satin','مخمل':'Velvet','دانتيل':'Lace','تل':'Tulle','شيفون':'Chiffon','ترتر':'Sequin','حرير':'Silk','كريب':'Crepe','أورجانزا':'Organza','ساتان دوقس':'Duchess satin','ساتان مشجر':'Patterned satin','مخمل (قطيفة)':'Velvet','ترتر/سيكوين':'Sequins',
'بدون':'None','بدون أكمام':'Sleeveless','بدون ذيل':'No train','بدون اسم':'No name','تصميم بدون اسم':'Unnamed design','بدون مقاسات':'No measurements',
'قلب':'Sweetheart','حرف V':'V-neck','مفتوح V':'Deep V','قاربية واسعة':'Wide boat neck','مربعة':'Square','دائرية':'Round','هالتر':'Halter','كتف واحد':'One shoulder','أوف شولدر':'Off-shoulder','ياقة شفافة تل':'Illusion tulle neck','عالية':'High','رقبة مغلقة':'High closed neck',
'ضيق مبطن':'Padded fitted','درابيه':'Draped','كورسيه مربوط':'Lace-up corset','مكشكش':'Ruched','ملفوف':'Wrap','كورسيه دانتيل منفوش':'Puffy lace corset','شفاف دانتيل':'Sheer lace','طبقة تل علوية':'Tulle overlay',
'كم قصير':'Cap sleeve','نص كم':'Half sleeve','كم منفوخ':'Puff sleeve','كم جرس':'Bell sleeve','رفرفة':'Flutter','واسع بكُمّة':'Wide with cuff','واسعة (عباية)':'Wide (abaya)','طويل ضيق':'Long fitted','طويل ملكي':'Royal long',
'خصر طبيعي':'Natural waist','إمباير':'Empire','حزام خصر':'Waist belt','قصّة أميرة':'Princess seam','بلاطي':'Dropped waist','بيبلم':'Peplum',
'A لاين':'A-line','كلوش كبير':'Ballgown','حورية البحر':'Mermaid','ترومبيت':'Trumpet','مستقيمة ضيقة':'Slim sheath','قصيرة':'Short','قصير':'Short','طبقات رومانسية':'Romantic tiers','هاي لو مرح':'Playful high-low','قصيرة مرحة':'Playful short',
'مغلق':'Closed','مفتوح دائري':'Open round','ثقب المفتاح':'Keyhole','أربطة متقاطعة':'Criss-cross ties','ظهر ثقب المفتاح':'Keyhole back','ظهر اربطة متقاطعة':'Criss-cross back','ظهر حرف':'V back','الظهر الشفاف دانتيل':'Sheer lace back','سستة الظهر':'Back zipper','رسم الظهر':'Back drawing',
'متوسط':'Medium','كاتدرائية ملكية':'Royal cathedral','قصيرة':'Short','فيونكة':'Bow','فيونكة الظهر':'Back bow','حزام':'Belt','ترتر لامع':'Shiny sequins','ترتر لامع ✨':'Shiny sequins ✨','ترتر حفلة':'Party sequins','ترتر سهرة':'Evening sequins','طبقة التل العلوية':'Tulle top layer',
'سهرة كلاسيك':'Classic evening','حورية ليلية':'Night mermaid','كوكتيل قصير':'Short cocktail','كلوش دانتيل محتشم':'Modest lace ballgown','أميرة تل':'Tulle princess','أميرة صغيرة':'Little princess','أميرة محتشمة تل':'Modest tulle princess','أوف شولدر ساتان':'Satin off-shoulder','إمباير تل':'Tulle empire','إمباير شيفون':'Chiffon empire','إمباير محتشم':'Modest empire','انسيابي كتف واحد':'Flowing one-shoulder','انسيابي محتشم بحزام':'Modest flowing with belt','بيبلم عصري':'Modern peplum','ترومبيت ترتر':'Sequin trumpet','ترومبيت دانتيل':'Lace trumpet','ترومبيت محتشم':'Modest trumpet','حورية أوف شولدر':'Off-shoulder mermaid','حورية محتشمة مخمل':'Modest velvet mermaid','سهرة محتشمة':'Modest evening','شفافة تل':'Sheer tulle','شيفون انسيابي':'Flowing chiffon','طبقات محتشمة':'Modest tiers','عباية تطريز فاخر':'Luxury embroidered abaya','عباية شيفون خفيفة':'Light chiffon abaya','عباية كلاسيك':'Classic abaya','عباية كلوش':'Flared abaya','عباية مخمل شتوية':'Winter velvet abaya','عباية مغلقة':'Closed abaya','عباية مفتوحة':'Open abaya','عباية مفتوحة كلوش':'Open flared abaya','عباية ملفوفة':'Wrap abaya','عباية':'Abaya','فرح أطفال':'Kids party','فوال فراشة':'Butterfly voile','كشكشة طبقات':'Ruffled tiers','كلوش محتشم':'Modest ballgown','كلوش هادي':'Soft ballgown','مخمل شتوي':'Winter velvet','مخمل كورسيه كلوش':'Velvet corset ballgown','مخمل مجروح':'Crushed velvet','سهرة/كوكتيل':'Evening/cocktail',
'تصميم':'Design','تصميم جديد':'New design','تصميم فستان':'Dress design','فستان':'Dress','فتح':'Open','فتح وتعديل':'Open and edit','✏️ فتح وتعديل':'✏️ Open and edit','حذف':'Delete','تعديل':'Edit','حفظ':'Save','تحميل':'Download','تحميل صورة':'Download image','تحميل PDF':'Download PDF','طباعة':'Print','مشاركة واتساب':'Share on WhatsApp','إغلاق':'Close','ضيف':'Guest','مدير':'Manager','موظف':'Staff',
'ورقة تصميم فستان':'Dress design sheet','الموديل والزبونة':'Model and customer','الاسم':'Name','الفريق':'Team','المقاسات':'Measurements','تفاصيل التصميم':'Design details','المبلغ':'Amount','التكلفة':'Cost','المبلغ المطلوب':'Amount due','السعر المقترح':'Suggested price','توقيع المصمم':'Designer signature','توقيع الزبونة':'Customer signature','التاريخ':'Date','التاريخ: ____ / ____ / ________':'Date: ____ / ____ / ________','الاسم: ..........................':'Name: ..........................','سم':'cm','—':'—',
'لا توجد تصاميم محفوظة بعد':'No saved designs yet','لا توجد طلبات بعد':'No orders yet','لا توجد زبائن محفوظات بعد':'No saved customers yet','لا توجد موديلات مطابقة للبحث':'No models match your search','احفظ أي تصميم باسم الزبونة وستُضاف تلقائيًا':'Save any design with a customer name and she is added automatically',
'الزبونة دي مش متسجلة في سجل الزبائن':'This customer is not in the customer records','احفظ مقاساتها الأول من شاشة التصميم':'Save her measurements first from the design screen',
'بتعدّلي التصميم':'You are editing design','اضغطي «حفظ التعديلات» لتحديثه':'tap "Save changes" to update it','تصميم جديد':'New design','＋ تصميم جديد':'＋ New design',
'عربي':'عربي','English':'English'
};
var PH=[
['🧷 فتح التصميم','🧷 Open design'],['📲 ابعتي المقاسات للمحل (واتساب)','📲 Send measurements to the shop (WhatsApp)'],
['مواعيد القياس','Fitting appointments'],['حجز موعد قياس','Book a measurement appointment'],['حجز موعد','Book appointment'],['لا توجد مواعيد بعد','No appointments yet'],['تأكيد','Confirm'],['التاريخ','Date'],['الساعة','Time'],['رقم الجوال','Phone'],['اسم الزبونة','Customer name'],['ملاحظة','Note'],['🔗 لينك الحجز للزبونة (بتختار الوقت وتبعتهولك واتساب)','🔗 Booking link for the customer (she picks a time and sends it via WhatsApp)'],['قيد التنفيذ','In progress'],['جاهز','Ready'],['اتسلّم','Delivered'],['اختيار الموديل','Choose model'],['تبديل','Swap'],['بتشوفي: صورة الموديل المختار','Showing: chosen model photo'],['بتشوفي: المنيكان','Showing: mannequin'],
['امسحي الكود لفتح التصميم','Scan to open the design'],
['فنية القياس','Measurement technician'],['توقيع فنية القياس','Measurement technician signature'],['اسم فنية القياس','Measurement technician name'],
['الياقة (شكل الرقبة)','Collar (neckline)'],['عميقة أو معتدلة','Deep or moderate'],['كتف مكشوف','Off-shoulder'],['حول الرقبة','Halter'],['الكورساج','Bodice'],['كلاسيكي','Classic'],['للمرفق','Elbow length'],['قصّة الخصر','Waistline'],['فصل تحت الصدر','Empire (under bust)'],['لينك التصميم','Design link'],['يبعته للزبونة','send to the customer'],['ورقة التصميم الكاملة','Full design sheet'],['تحميل / طباعة / واتساب','download / print / WhatsApp'],['علّم أجمل التصاميم ثم اضغط','Mark your best designs then tap'],['مشاركة المعرض','Share gallery'],['لإرسال لينك معرض أعمالك.','to send your portfolio link.'],['دخول كضيف','Enter as guest'],['تصفح وتصميم فقط','browse and design only'],['مثال:','e.g.'],

['تم فتح التصميم للتعديل. غيّري أي جزء ثم احفظي التعديلات','Design opened for editing. Change any part then save changes'],
['بدأت تصميم جديد، التعديلات القادمة بتتحفظ كتصميم جديد','Started a new design. Next saves create a new design'],
['تم تحديث التصميم','Design updated'],['اللينك والورقة بقوا بالتعديل','link and sheet now include the edit'],
['تم حفظ التصميم — كود الموديل','Design saved. Model code'],['تم حفظ بيانات الزبونة في السجل','Customer saved to records'],['تم حفظ الطلب','Order saved'],
['تم نسخ لينك التصميم ✅ ابعته للزبونة','Design link copied ✅ send it to the customer'],['تم نسخ لينك التصميم','Design link copied'],['تم نسخ لينك المعرض','Gallery link copied'],
['اتحمّل الملف. ابعتيه في واتساب كمرفق','File downloaded. Attach it in WhatsApp'],['جاري تجهيز الورقة…','Preparing the sheet…'],['تعذّر تجهيز الورقة','Could not prepare the sheet'],
['تم تصدير صورة الفستان','Dress image exported'],['تم تصدير بطاقة التصميم','Design card exported'],['تم تطبيق صورة القماش على الفستان','Fabric photo applied to the dress'],
['تم وضع الموديل على المنيكان. اسحبيه لضبط المكان','Model placed on the mannequin. Drag it to adjust'],['اضغطي على الفستان في الصورة اللي فوق','Tap the dress in the photo above'],['اضغطي على جزء من الفستان','Tap a part of the dress'],['تم اختيار قماش الفستان، غيّري اللون من المنتقي','Dress fabric selected. Change the color with the picker'],
['تم الحفظ','Saved'],['اختار ملف صورة','Choose an image file'],['اكتب اسم الزبونة أولًا','Enter the customer name first'],['اكتب اسم الزبونة أو كود الموديل','Enter customer name or model code'],['اكتب اسم المستخدم وكلمة السر','Enter username and password'],['بيانات الدخول غلط','Wrong login details'],
['المشاركة غير مدعومة هنا','Sharing is not supported here'],['صورة العارضة لسه بتحمّل — جرّب بعد ثواني','Mannequin photo is still loading. Try again in a few seconds'],['عرض على عارضة واقعية — بدّل أي قصّة أو لون وشوفها عليها','Realistic mannequin view. Change any cut or color and see it on her'],['وضع «على عارضة» غير متاح لقسم الأطفال حاليًا','Mannequin mode is not available for kids yet'],
['المعرض كبير — اتبعت بدون صور الأقمشة عشان اللينك يفتح','Gallery is large. Sent without fabric photos so the link opens'],['المعرض كبير — اللينك طويل وقد لا يفتح في بعض التطبيقات','Gallery is large. The link is long and may not open in some apps'],['علّم تصميم واحد على الأقل بـ ⭐ أولًا','Star at least one design first'],
['تنبيه: المدفوع أكبر من الإجمالي','Warning: paid is more than the total'],['جاري تجهيز ورقة الشغل، اختار «حفظ كـ PDF»','Preparing the sheet, choose "Save as PDF"'],['ارسم بالصبع على الفستان','Draw on the dress with your finger'],['تم فتح تصميم مُرسل إليك','A design sent to you was opened'],
['سحبنا مقاسات','Pulled measurements for'],['فتحنا موديل «','Opened model «'],['الاستلام: ','Pickup: '],['أكواد: ','Codes: '],
['فستان سهرة','Evening dress'],['فستان أطفال','Kids dress'],['فستان محجبات','Hijabi dress'],['فستان عباية','Abaya'],
['الاسم: ','Name: '],['المناسبة: ','Occasion: '],['التسليم: ','Delivery: '],['المصمم: ','Designer: '],['الخياط: ','Tailor: '],['المرسل: ','Sender: '],['المقاسات: ','Measurements: '],['السعر المقترح: ','Suggested price: '],['ملاحظات: ','Notes: '],['افتح التصميم: ','Open the design: '],['طلب فستان','Dress order'],
['الياقة: ','Neckline: '],['الصدر: ','Bodice: '],['الأكمام: ','Sleeves: '],['الخصر: ','Waist: '],['التنورة: ','Skirt: '],['الظهر: ','Back: '],['الذيل: ','Train: '],['إضافات: ','Extras: '],['القماش: ','Fabric: '],
['إضافات محددة (','Selected extras ('],['الإجمالي: ','Total: '],['كود: ','Code: '],['الصدر ','Bust '],['الخصر ','Waist '],['الأرداف ','Hips '],
['صدر ','Bust '],['خصر ','Waist '],['أرداف ','Hips '],['طول ','Length ']
];
PH.sort(function(a,b){return b[0].length-a[0].length});
var AR=/[\u0600-\u06FF]/;
function tr(s){
  if(!s||!AR.test(s)) return s;
  var m=s.match(/^([^\u0600-\u06FF]*)([\s\S]*?)([^\u0600-\u06FF]*)$/);
  var pre=m[1],core=m[2],post=m[3];
  // قاعدة: لو النص بعد القطع فيه لاتيني زي (S/M) نترجمه كله
  var key=core.trim();
  if(Object.prototype.hasOwnProperty.call(EX,key)) return pre+EX[key]+post;
  if(Object.prototype.hasOwnProperty.call(EX,s.trim())) return EX[s.trim()];
  // قائمة مفصولة بفاصلة عربية
  if(key.indexOf('،')>0){ var parts=key.split('،').map(function(p){p=p.trim();return Object.prototype.hasOwnProperty.call(EX,p)?EX[p]:p}); if(!parts.some(function(p){return AR.test(p)})) return pre+parts.join(', ')+post; }
  var out=s;
  for(var i=0;i<PH.length;i++){ if(out.indexOf(PH[i][0])>-1) out=out.split(PH[i][0]).join(PH[i][1]); }
  // أجزاء مفصولة بـ | أو : داخل رسالة
  if(AR.test(out)){ out=out.split(/(\s\|\s|\n)/).map(function(seg){ if(!AR.test(seg)) return seg; var k=seg.trim(); return Object.prototype.hasOwnProperty.call(EX,k)?EX[k]:seg; }).join(''); }
  return out;
}
var lang=localStorage.getItem('dress-lang')||'ar';
var store=new WeakMap(), astore=new WeakMap(), busy=false;
function doText(n){ var v=n.nodeValue; if(!v||!AR.test(v)) return; var t=tr(v); if(t!==v){ if(!store.has(n)) store.set(n,v); busy=true; n.nodeValue=t; busy=false; } }
var ATTRS=['placeholder','title','aria-label'];
function doEl(e){ ATTRS.forEach(function(a){ var v=e.getAttribute&&e.getAttribute(a); if(v&&AR.test(v)){ var t=tr(v); if(t!==v){ var m=astore.get(e)||{}; if(!m[a]) m[a]=v; astore.set(e,m); busy=true; e.setAttribute(a,t); busy=false; } } }); }
function walk(root){
  if(root.nodeType===3){ doText(root); return; }
  if(root.nodeType!==1) return;
  if(root.tagName==='SCRIPT'||root.tagName==='STYLE') return;
  doEl(root);
  var w=document.createTreeWalker(root,NodeFilter.SHOW_ALL,null);
  var n; while((n=w.nextNode())){ if(n.nodeType===3) doText(n); else if(n.nodeType===1) doEl(n); }
}
function restore(root){
  var w=document.createTreeWalker(root,NodeFilter.SHOW_ALL,null),n;
  while((n=w.nextNode())){ if(n.nodeType===3&&store.has(n)){ n.nodeValue=store.get(n); store.delete(n);} else if(n.nodeType===1&&astore.has(n)){ var m=astore.get(n); for(var a in m) n.setAttribute(a,m[a]); astore.delete(n);} }
}
var mo=new MutationObserver(function(ms){ if(lang!=='en'||busy) return; ms.forEach(function(m){ if(m.type==='characterData') doText(m.target); else if(m.type==='attributes') doEl(m.target); else m.addedNodes.forEach(function(x){ walk(x); }); }); });
function apply(){
  document.documentElement.lang=lang; document.documentElement.dir=lang==='en'?'ltr':'rtl';
  document.title=lang==='en'?'Elegance Crown':'تاج الأناقة';
  if(lang==='en'){ walk(document.body); } else { restore(document.body); }
  var b=document.getElementById('langBtn'); if(b) b.textContent=lang==='en'?'عربي':'English';
  document.body.classList.toggle('en',lang==='en');
}
window.I18N={ get lang(){return lang}, tr:function(s){return lang==='en'?tr(s):s}, set:function(l){ lang=l; localStorage.setItem('dress-lang',l); apply(); window.dispatchEvent(new Event('langchange')); }, toggle:function(){ this.set(lang==='en'?'ar':'en'); } };
function init(){
  var tb=document.querySelector('#topbar .hbtns');
  if(tb&&!document.getElementById('langBtn')){ var b=document.createElement('button'); b.id='langBtn'; b.className='hbtn'; b.type='button'; b.style.fontWeight='700'; b.onclick=function(){ I18N.toggle(); }; tb.insertBefore(b,tb.firstChild); }
  mo.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTRS});
  apply();
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
})();
