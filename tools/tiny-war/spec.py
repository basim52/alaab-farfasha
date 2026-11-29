# -*- coding: utf-8 -*-
"""مواصفات تعريب صور النصوص في «القائد الصغير».
كل عنصر: (المسار داخل assets، النمط، الأسطر، خيارات).
الأقواس {..} تلوّن الكلمة بلون التمييز (hl)."""
R = 'assets/resources/native/'
M = 'assets/main/native/'
D = 'assets/d1prefab/native/'

# الأنماط: font, fill, stroke, sw (نسبة سماكة الإطار من حجم الخط), shadow (لون الظل السفلي), grad (تدرج)
STYLES = {
  'big':    dict(font='Lalezar', fill='#ffffff', stroke='#141414', sw=0.20),
  'bigs':   dict(font='Lalezar', fill='#ffffff', stroke='#4a2410', sw=0.18, shadow='#4a2410'),
  'gold':   dict(font='Lalezar', grad=['#fff27a', '#ffb000', '#ff7a00'], stroke='#3b1600', sw=0.20),
  'plain':  dict(font='Cairo', weight=900, fill='#ffffff', stroke='rgba(0,0,0,0.55)', sw=0.10),
  'plainb': dict(font='Cairo', weight=900, fill='#ffffff', stroke='#1c1c1c', sw=0.16),
  'rank':   dict(font='Lalezar', fill='#ffffff', stroke=None, sw=0),
  'floor':  dict(font='Lalezar', fill='#ffffff', stroke=None, sw=0),
  'dark':   dict(font='Cairo', weight=900, fill='#3d3d3d', stroke=None, sw=0),
  'red':    dict(font='Cairo', weight=900, fill='#ee3a2c', stroke=None, sw=0),
  'heal':   dict(font='Lalezar', fill='#ffffff', stroke='#123d12', sw=0.14, shadow='#123d12'),
  'btn':    dict(font='Lalezar', fill='#ffffff', stroke='#7a3a00', sw=0.16),
  'btnred': dict(font='Lalezar', fill='#ffffff', stroke='#6b0d0d', sw=0.18),
  'logo1':  dict(font='Lalezar', grad=['#fff36b', '#ffc21a', '#ff8c00'], stroke='#1d2a6b', sw=0.16, shadow='#1d2a6b'),
  'logo2':  dict(font='Lalezar', grad=['#bff4ff', '#45b8ff', '#1b6fe0'], stroke='#1d2a6b', sw=0.16, shadow='#1d2a6b'),
}

SUPER = 'الصاروخ العملاق'   # بدل «القنبلة الذرية»: اسم كرتوني مناسب للعائلة

# mode: auto = يمسح الصورة كلها ويكتب داخل حدود النص الأصلي
#       box  = يكتب داخل مستطيل محدد (x,y,w,h) بعد مسحه (clear) أو ترميمه (inpaint)
#       gap  = سطر فيه فراغ لرقم: نص يمين الفراغ ونص يساره
JOBS = [
  # رتب الجنود
  dict(p=M+'f6/f6317248-7c88-43d0-a851-60aed7c36604.png', st='rank', t=['جندي']),
  dict(p=M+'87/878716d3-b173-4318-9d6e-02dfaa8e9429.png', st='rank', t=['عريف']),
  dict(p=M+'6c/6c427e47-039e-4111-b0d3-e1408069caba.png', st='rank', t=['رقيب']),
  dict(p=M+'89/899dc08d-fd3c-409f-a6ce-94635cc62b18.png', st='rank', t=['مساعد']),
  dict(p=M+'92/92ef9db4-57c4-4cc3-93aa-623a410bdcc3.png', st='rank', t=['رائد']),
  dict(p=M+'2c/2c9a037c-eb2c-4bff-845b-d21ad4e721c4.png', st='rank', t=['فريق']),
  # كتابات على أرض الملعب
  dict(p=M+'6f/6f2f2302-6d90-4e38-8759-fac9ef85779f.png', st='floor', t=['الثكنة']),
  dict(p=M+'74/7489fef8-5f07-4014-a0a7-e97264e37baa.png', st='floor', t=['أعلى مستوى']),
  dict(p=M+'7a/7a047805-c1fb-4bcc-acbc-9be11bdd7371.png', st='floor', t=['مصنع الدبابات']),
  dict(p=M+'a2/a25b7b32-4ed1-4b48-8fdf-3408ae93cff2.png', st='floor', t=['تجمّع وانطلق']),
  dict(p=M+'a0/a0843cbc-af58-4e15-bb72-f50ba18f8e81.png', st='plainb', t=['صندوق مؤن']),
  dict(p=M+'24/2441af46-eee6-421d-b418-de49ca3990a9.png', st='gold', t=['مجانًا']),
  # الشرح
  dict(p=M+'a6/a6ccb981-cd2c-4e51-9267-5278c0f46678.png', st='big', t=['اضغط واسحب'], mode='box', box=[20,160,352,57]),
  dict(p=R+'43/43dcf9ee-52d7-4e73-9b9c-14c5e6c8c5fc.png', st='big', t=['أرسل جنودك يهاجمون الخصم']),
  dict(p=R+'47/477993a4-76ba-4a94-a307-76d6657b4e6c.png', st='big', t=['اركب الدبابة واضرب الخصم']),
  dict(p=R+'4f/4f1d0a8f-8c68-48d1-bb73-3831d460566a.png', st='big', t=['خذ علم الخصم']),
  dict(p=R+'75/756338a2-fa1f-4754-a762-85b5813a1c44.png', st='big', t=['اهزم كل الأعداء']),
  dict(p=R+'a5/a54c71d2-df3c-4437-8fdf-9b48545ffcaa.png', st='big', t=['اجمع شاراتك']),
  dict(p=R+'b0/b0b47416-cf5e-4241-9e77-6e7f5b0089d4.png', st='big', t=['قرّب من جنودك عشان تقوى ضربتهم']),
  dict(p=R+'d9/d96cd245-7679-455b-b347-630bd4d7c496.png', st='big', t=['ابنِ ثكنتك']),
  dict(p=R+'0d/0ddb0700-4820-4948-8858-64febeb76bab.png', st='big', t=['اسحب وحرّك الطائرة فوق الأعداء']),
  dict(p='assets/img/native/72/723be706-e811-4f06-834f-0d9d1d7de998.png', st='big', t=['اضغط بسرعة عشان ترمي أسرع']),
  dict(p=R+'1a/1aaecf43-c523-4faf-9a23-770e193e5f46.png', st='big', t=['طوّر رتبتك','عشان تكمّل الهجوم']),
  # الأسلحة الخارقة
  dict(p=R+'18/1868ef51-2fd2-44a5-9f69-393d125fdd75.png', st='big', t=['السلاح الخارق: الطائرة الخارقة']),
  dict(p=R+'8b/8bfffd4d-84fa-4205-9bbe-ecd3389ab21e.png', st='big', t=['السلاح الخارق: راجمة الصواريخ']),
  dict(p=R+'a6/a6a277e9-d591-4e19-a83e-23014b942e83.png', st='big', t=['السلاح الخارق: '+SUPER]),
  dict(p=R+'cb/cbbb738c-f241-46b0-ac0a-ea66ec3064b5.png', st='big', t=['السلاح الخارق: الرشاش الكبير']),
  # جمل صغيرة (شريط الأخبار)
  dict(p=R+'26/2642bb9c-0015-4fff-873f-7e2c05d4f325.png', st='plain', t=['الدبابة تتصلّح، والقذائف جاهزة.']),
  dict(p=R+'32/3219e14a-ae33-4699-9142-bf0898edeec1.png', st='plain', t=['السلاح الخارق جاهز للإطلاق.']),
  dict(p=R+'65/65904635-2dba-4cef-be89-fc733aba098a.png', st='plain', t=['الكشّاف شاف أعداء يقرّبون بهدوء!']),
  dict(p=R+'75/7500e682-eddd-493a-8d4b-726efd641aaa.png', st='plain', t=['الرشاش الكبير يتصلّح من التعليق.']),
  dict(p=R+'8d/8dbeb481-11e3-4273-b114-05fc5cedeaf1.png', st='plain', t=['الجنود جاهزين وينتظرون أمرك يا قائد.']),
  dict(p=R+'dc/dca60025-e0b8-4291-a6b7-e43aab0b7c18.png', st='plain', t=['المهندس يفحص ذيل الطائرة.']),
  # نوافذ وأسئلة
  dict(p=R+'0a/0aef8ffc-cbe5-4b2f-a84a-0ae379091861.png', st='plain', t=['يا قائد، شاراتك ما تكفي','تبي تاخذ شارات الحين؟']),
  dict(p=R+'52/52cd8565-9ad3-41d5-839b-7bef2e988bcc.png', st='plain', hl='#ff6a4d', t=['يا قائد، تقدر تاخذ','{ضعف} المؤن مجانًا','تبيها الحين؟']),
  dict(p=R+'f4/f42a3822-b8ab-4688-b3e3-d237c7243c25.png', st='plain', hl='#ff6a4d', t=['يا قائد، جيشنا لقى','{رشاش سريع} وقوي','تبي تستخدمه الحين؟']),
  dict(p=R+'bf/bf49b83a-779b-435b-bd64-b4cf14d2d531.png', st='plain', t=['يا قائد، واجهنا فرقة قوية','وتعب جنودنا كثير','نرتاح ونستعد ونرجع لهم!']),
  dict(p=R+'5b/5bec1ada-f3fd-4f8b-a6f0-7852110e87e5.png', st='plain', t=['نرتّب ساحة المعركة بسرعة'], mode='box', box=[0,0,310,36]),
  dict(p=R+'c5/c5590426-3f32-4d4c-955a-ceac48a212b3.png', st='plain', t=['كمّل للنهاية عشان تاخذ الجائزة!']),
  dict(p=R+'df/df8774d1-cd5c-4c61-8e5c-6cd088ccab7a.png', st='plain', t=['نصيحة للعب الصحي','العب باعتدال، وانتبه لنفسك، ولا تعطي معلوماتك لأحد.','اللعب المعتدل ينشّط العقل، رتّب وقتك وعش بصحة.']),
  dict(p=R+'b1/b12e9583-2391-4273-bbce-ce2998450237.png', st='big', t=['جاري التحميل...']),
  # أزرار وعناوين
  dict(p=R+'56/56f6146c-7b66-4a17-8136-d038ad85760f.png', st='plainb', t=['استلم بكرة']),
  dict(p=R+'58/58b79d58-7f2e-419a-818e-386b051ff360.png', st='plainb', t=['هدية اليوم']),
  dict(p='assets/d1prefab/native/42/421d46de-4363-403c-bc0c-34659befb8e0.png', st='big', t=['استلم بكرة']),
  dict(p='assets/d1prefab/native/42/42ab41c4-b828-4c02-9f9f-34420e43b144.png', st='big', t=['هدية اليوم']),
  dict(p='assets/d1prefab/native/4d/4d124c90-53a2-4e48-b42b-51e93bb6b580.png', st='big', t=['استلمتها']),
  dict(p=R+'8c/8cb707c2-b20f-41b4-a436-cf46dbc399b4.png', st='heal', t=['عبّي صحتك']),
  dict(p=R+'8f/8f7f0344-d97b-47d3-b501-503ba8e50737.png', st='big', t=['لا، شكرًا']),
  dict(p=R+'a0/a0577393-ed4d-4aab-8ad6-8c659cd90e7d.png', st='big', t=['ألعاب حلوة']),
  dict(p=R+'b8/b83a088a-ff83-4cc8-b94f-f26c1c55df15.png', st='big', t=['يلعبونها الحين']),
  dict(p=R+'b2/b2be0bc6-ec1e-4254-95a8-8907a446dffc.png', st='bigs', t=['مجانًا']),
  dict(p=R+'c4/c43e3ab9-eb36-421f-a4c8-4e542d5ab6f1.png', st='bigs', t=['انسحاب']),
  dict(p=R+'cc/ccf6bdf1-9d4a-4483-860f-bd89e0abfc7f.png', st='bigs', t=['خذها مجانًا']),
  dict(p=R+'f1/f19ae07e-f58e-4793-aa2a-63a0745083a9.png', st='bigs', t=['خذ الضعف']),
  dict(p='assets/img/native/24/24594a4f-6992-424a-a023-22502657bfba.png', st='rank', t=['كمّل اللعب'], mode='box', box=[0,0,161,38]),
  dict(p='assets/prefab/native/24/24594a4f-6992-424a-a023-22502657bfba.png', st='rank', t=['كمّل اللعب'], mode='box', box=[0,0,161,38]),
  dict(p='assets/img/native/45/458f3498-6667-42b2-bb62-ee383ee02cbc.png', st='plainb', t=['اضغط للبدء'], mode='box', box=[150,8,274,64], base='inpaint'),
  dict(p='assets/d1prefab/native/96/96879136-024c-4f14-8210-7896c8682723.png', st='btn', t=['استلم'], mode='box', box=[18,10,81,38], base='inpaint'),
  dict(p='assets/d1prefab/native/b9/b9d058f0-72f1-4325-b9c5-879c87526638.png', st='btnred', t=['خذها'], mode='box', box=[38,0,55,28]),
  dict(p='assets/d1prefab/native/d5/d50a0885-424b-465c-868b-046bd50400e6.png', st='dark', t=['استلمها بعد ما يخلص العدّاد']),
  dict(p='assets/d1prefab/native/dc/dc679b60-b012-41d1-a376-8e0217ed3555.png', st='red', t=['تم الحجز!']),
  dict(p=R+'51/518a3ee8-b9ce-49d8-9ad4-eee84b5762d2.png', st='big', t=['الإعدادات'], mode='box', box=[150,24,212,64], base='inpaint'),
  # عروض «الهدايا» (كانت إعلانات فيديو في النسخة الصينية؛ في الويب تنعطى مباشرة)
  dict(p='assets/d1prefab/native/17/17438372-369e-4eac-9f3f-db07f3bb1aaa.png', st='dark', hl='#ff8a00', t=['ارجع بكرة وافتح {الرشاش الكبير} للأبد','(كل مرحلة تبدأ معك {رشاش مجاني})']),
  dict(p='assets/d1prefab/native/3d/3d143161-b356-447c-a3ec-70a436abbbc2.png', st='plain', hl='#ffd23a', mode='gap', gap=[89,134], line1=['اجمع','هدايا'], t=['اجمع','والعب اليوم بـ{الديناصور الآلي}']),
  dict(p='assets/d1prefab/native/6c/6c335cab-72f2-4a7a-8560-1e2c7b8e4092.png', st='plain', hl='#ffd23a', mode='gap', gap=[65,110], line1=['كل','هدايا'], t=['كل','تعطيك {'+SUPER+'} مرة']),
  dict(p='assets/d1prefab/native/b6/b6930c47-3ec2-4979-a62b-f038d2edbb10.png', st='plain', hl='#ffd23a', mode='gap', gap=[65,110], line1=['كل','هدايا'], t=['كل','تعطيك {الطائرة الخارقة} مرة']),
  # زر «ألعاب أكثر» (إعلانات): نخفيه
  dict(p=R+'d8/d8c117ac-e0a0-4c54-8a75-9f866f56a218.png', st='plainb', t=['ألعاب أكثر']),
]

# إطارات داخل أطلس Cocos مدوّرة 90° (resources/native/18/1877f99d5.png)
ATLAS_FRAMES = dict(
  p=R+'18/1877f99d5.png', meta='assets/resources/import/08/0877f99d5.json',
  frames={
    '1_lb': dict(st='plainb', t=['جندي']),
    '2_xs': dict(st='plainb', t=['عريف']),
    '3_sg': dict(st='plainb', t=['رقيب']),
    '4_zw': dict(st='plainb', t=['مساعد']),
    '5_sx': dict(st='plainb', t=['رائد']),
    '6_sj': dict(st='plainb', t=['فريق']),
    'gxsj': dict(st='logo2', t=['مبروك الترقية!']),
    'kc':   dict(st='plainb', mode='gap', line1=['انضم','جندي للجيش'], t=['x']),
  })

# مناطق داخل أطلس سباين (jiesuan.png: شاشة الفوز والخسارة)
SPINE = [
  dict(p='assets/img/native/d4/d45a8bd4-88c7-4938-96b9-f366438f4b73.png'),
  dict(p='assets/prefab/native/d4/d45a8bd4-88c7-4938-96b9-f366438f4b73.png'),
]
SPINE_REGIONS = [
  # x,y,w,h (غير مدوّر), rotate, style, text
  dict(xy=[253,25], size=[244,130], rot=False, st='logo1', t=['فوز!']),
  dict(xy=[2,20], size=[249,135], rot=False, st='logo2', t=['خسارة']),
  dict(xy=[1745,220], size=[207,59], rot=True, st='logo1', t=['انتصرنا!']),
  dict(xy=[1393,19], size=[216,63], rot=True, st='logo2', t=['حظ أوفر']),
]
LOGO = dict(p=R+'22/225ebb19-fa3b-47ac-91bc-2f72ad90f2c5.png', cover=[70,118,500,150], t1='القائد', t2='الصغير')
