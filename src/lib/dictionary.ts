import { normalizeForMatch } from './arabic';

export type DictKind = 'connector' | 'formal' | 'jargon';

export type DictEntry = {
  /** الكلمة كما تُكتب عادة. */
  term: string;
  /** شكلها بعد التطبيع للمطابقة. */
  match: string;
  /** البديل المبسّط لو الكلمة بتتحوّل. */
  plain?: string;
  /** شرح قصير بالعربي البسيط. */
  gloss: string;
  /** وزن الصعوبة: ٢ = مصطلح ثقيل. */
  weight?: 1 | 2;
  kind: DictKind;
};

type RawEntry = Omit<DictEntry, 'match'>;

const RAW: RawEntry[] = [
  // ===== روابط وأدوات رسمية =====
  { term: 'حيث', plain: 'لأن', gloss: 'أداة ربط معناها السبب أو التوضيح.', weight: 1, kind: 'connector' },
  { term: 'إذ', plain: 'لأن', gloss: 'أداة ربط معناها السبب أو التوقيت.', weight: 1, kind: 'connector' },
  { term: 'بيد', plain: 'لكن', gloss: 'تأتي في «بيد أن» بمعنى لكن.', weight: 1, kind: 'connector' },
  { term: 'غير', gloss: 'تأتي في «غير أن» بمعنى لكن.', weight: 1, kind: 'connector' },
  { term: 'إلا', gloss: 'تأتي في «إلا أن» بمعنى لكن.', weight: 1, kind: 'connector' },
  { term: 'لاسيما', plain: 'خصوصًا', gloss: 'بمعنى خصوصًا أو بالذات.', weight: 1, kind: 'connector' },
  { term: 'كذلك', plain: 'كمان', gloss: 'بمعنى أيضًا أو كمان.', weight: 1, kind: 'connector' },
  { term: 'ومن ثم', plain: 'وبالتالي', gloss: 'بمعنى بعد كده أو نتيجة لكده.', weight: 1, kind: 'connector' },
  { term: 'ثمة', plain: 'فيه', gloss: 'بمعنى هناك أو فيه.', weight: 1, kind: 'connector' },
  { term: 'إبان', plain: 'أثناء', gloss: 'بمعنى أثناء أو في وقت.', weight: 1, kind: 'connector' },
  { term: 'حيال', plain: 'بخصوص', gloss: 'بمعنى بخصوص أو تجاه.', weight: 1, kind: 'connector' },
  { term: 'بشأن', plain: 'عن', gloss: 'بمعنى عن أو بخصوص.', weight: 1, kind: 'connector' },
  { term: 'سوى', plain: 'غير', gloss: 'بمعنى غير أو إلا.', weight: 1, kind: 'connector' },
  { term: 'لدى', plain: 'عند', gloss: 'بمعنى عند.', weight: 1, kind: 'connector' },
  { term: 'عبر', plain: 'من خلال', gloss: 'بمعنى من خلال أو بوسيلة.', weight: 1, kind: 'connector' },
  { term: 'وفقا', plain: 'حسب', gloss: 'بمعنى حسب أو طبقًا لـ.', weight: 1, kind: 'connector' },
  { term: 'بموجب', plain: 'حسب', gloss: 'بمعنى حسب أو طبقًا لـ.', weight: 1, kind: 'formal' },
  { term: 'استنادا', plain: 'بناءً', gloss: 'بمعنى بناءً على.', weight: 1, kind: 'formal' },
  { term: 'يتعين', plain: 'لازم', gloss: 'بمعنى لازم أو يجب.', weight: 1, kind: 'formal' },
  { term: 'ينبغي', plain: 'لازم', gloss: 'بمعنى لازم أو يجب.', weight: 1, kind: 'formal' },
  { term: 'يتوجب', plain: 'لازم', gloss: 'بمعنى لازم أو يجب.', weight: 1, kind: 'formal' },
  { term: 'يتحتم', plain: 'لازم', gloss: 'بمعنى لازم أو يجب.', weight: 1, kind: 'formal' },
  { term: 'تجدر', plain: 'لازم', gloss: 'تأتي في «تجدر الإشارة» بمعنى لازم نذكر.', weight: 1, kind: 'formal' },
  { term: 'بغية', plain: 'عشان', gloss: 'بمعنى عشان أو بهدف.', weight: 1, kind: 'formal' },
  { term: 'سعيا', plain: 'عشان', gloss: 'بمعنى عشان أو في محاولة لـ.', weight: 1, kind: 'formal' },
  { term: 'حرصا', plain: 'عشان', gloss: 'بمعنى عشان الحفاظ على.', weight: 1, kind: 'formal' },
  { term: 'تفاديا', plain: 'عشان نتجنب', gloss: 'بمعنى عشان نتجنب.', weight: 1, kind: 'formal' },
  { term: 'مما', gloss: 'أداة ربط معناها «اللي بيخلي» أو «وده اللي».', weight: 1, kind: 'connector' },
  { term: 'فيما', gloss: 'أداة ربط معناها «في اللي» أو «بينما».', weight: 1, kind: 'connector' },
  { term: 'عليه', gloss: 'تأتي بمعنى «بناءً عليه» أو «على كده».', weight: 1, kind: 'formal' },
  { term: 'المذكور', plain: 'اللي اتقال', gloss: 'بمعنى اللي اتذكر قبل كده.', weight: 1, kind: 'formal' },
  { term: 'الآنف', plain: 'السابق', gloss: 'تأتي في «الآنف ذكره» بمعنى اللي اتقال قبل كده.', weight: 2, kind: 'formal' },

  // ===== مصطلحات إدارة وسياسات =====
  { term: 'حوكمة', plain: 'إدارة', gloss: 'قواعد ومسؤوليات إدارة مؤسسة أو نظام.', weight: 2, kind: 'jargon' },
  { term: 'استدامة', plain: 'استمرار', gloss: 'إن الحاجة تفضل شغالة على المدى الطويل.', weight: 2, kind: 'jargon' },
  { term: 'مستدام', plain: 'مستمر', gloss: 'بيستمر على المدى الطويل.', weight: 2, kind: 'jargon' },
  { term: 'تنمية', plain: 'تطوير', gloss: 'تحسين تدريجي في مستوى حاجة.', weight: 1, kind: 'jargon' },
  { term: 'تمكين', plain: 'تقوية', gloss: 'إعطاء الشخص قدرة وصلاحية يعمل لوحده.', weight: 1, kind: 'jargon' },
  { term: 'تعزيز', plain: 'تقوية', gloss: 'زيادة قوة أو تأثير حاجة.', weight: 1, kind: 'jargon' },
  { term: 'مأسسة', plain: 'تنظيم', gloss: 'تحويل الفكرة لنظام مؤسسي ثابت.', weight: 2, kind: 'jargon' },
  { term: 'مواءمة', plain: 'توافق', gloss: 'خلي حاجتين متوافقين مع بعض.', weight: 2, kind: 'jargon' },
  { term: 'استراتيجية', plain: 'خطة', gloss: 'خطة طويلة المدى.', weight: 2, kind: 'jargon' },
  { term: 'منهجية', plain: 'طريقة', gloss: 'طريقة منظمة للشغل أو البحث.', weight: 2, kind: 'jargon' },
  { term: 'أولويات', plain: 'الأهم', gloss: 'الحاجات اللي تتقدم على غيرها.', weight: 1, kind: 'jargon' },
  { term: 'شفافية', plain: 'وضوح', gloss: 'إن المعلومات متاحة وواضحة للكل.', weight: 2, kind: 'jargon' },
  { term: 'مساءلة', plain: 'محاسبة', gloss: 'إن حد يتحاسب على قراراته.', weight: 2, kind: 'jargon' },
  { term: 'نزاهة', plain: 'أمانة', gloss: 'الالتزام بالعدل وعدم استغلال المنصب.', weight: 2, kind: 'jargon' },
  { term: 'كفاءة', plain: 'جودة الأداء', gloss: 'إنجاز الشغل بأقل وقت وموارد.', weight: 2, kind: 'jargon' },
  { term: 'فعالية', plain: 'تأثير', gloss: 'قدرة الحاجة إنها توصل للنتيجة المطلوبة.', weight: 2, kind: 'jargon' },
  { term: 'رقمنة', plain: 'تحويل رقمي', gloss: 'تحويل الشغل الورقي لأنظمة رقمية.', weight: 2, kind: 'jargon' },
  { term: 'أتمتة', plain: 'تشغيل آلي', gloss: 'خلي الخطوات تتشغل لوحدها من غير تدخل بشري.', weight: 2, kind: 'jargon' },
  { term: 'بنية', gloss: 'تأتي في «بنية تحتية» بمعنى المرافق الأساسية.', weight: 1, kind: 'jargon' },
  { term: 'تحتية', gloss: 'تأتي في «بنية تحتية» بمعنى المرافق الأساسية.', weight: 1, kind: 'jargon' },
  { term: 'منظومة', plain: 'نظام', gloss: 'مجموعة أجزاء شغالة مع بعض.', weight: 1, kind: 'jargon' },
  { term: 'مؤسسي', plain: 'خاص بالمؤسسة', gloss: 'متعلق بالمؤسسة أو الشركة.', weight: 1, kind: 'jargon' },
  { term: 'تشغيلي', plain: 'تنفيذي', gloss: 'متعلق بالتشغيل اليومي.', weight: 2, kind: 'jargon' },
  { term: 'إجرائي', plain: 'تنفيذي', gloss: 'متعلق بالخطوات التنفيذية.', weight: 1, kind: 'jargon' },
  { term: 'إجراء', plain: 'خطوة', gloss: 'خطوة رسمية في عملية.', weight: 1, kind: 'jargon' },
  { term: 'إجراءات', plain: 'خطوات', gloss: 'مجموعة خطوات رسمية.', weight: 1, kind: 'jargon' },
  { term: 'لائحة', plain: 'قواعد', gloss: 'قواعد مكتوبة لتنظيم حاجة.', weight: 1, kind: 'jargon' },
  { term: 'بند', plain: 'جزء', gloss: 'جزء أو سطر في عقد أو قانون.', weight: 1, kind: 'jargon' },
  { term: 'موجب', gloss: 'تأتي في «بموجب» بمعنى حسب.', weight: 1, kind: 'formal' },
  { term: 'جهة', plain: 'جِهة', gloss: 'مؤسسة أو طرف مسؤول.', weight: 1, kind: 'jargon' },
  { term: 'مختصة', plain: 'مسؤولة', gloss: 'الجهة اللي من حقها تتخذ القرار.', weight: 1, kind: 'jargon' },
  { term: 'الاختصاص', plain: 'المسؤولية', gloss: 'نطاق المسؤولية والصلاحية.', weight: 2, kind: 'jargon' },
  { term: 'صلاحية', plain: 'حق', gloss: 'الحق في عمل حاجة أو السماح بيها.', weight: 1, kind: 'jargon' },
  { term: 'اعتماد', plain: 'موافقة', gloss: 'موافقة رسمية على حاجة.', weight: 1, kind: 'jargon' },
  { term: 'إقرار', plain: 'موافقة', gloss: 'موافقة رسمية على قرار.', weight: 1, kind: 'jargon' },
  { term: 'تعميم', plain: 'نشر للكل', gloss: 'إرسال قرار أو معلومة لكل الجهات.', weight: 1, kind: 'jargon' },
  { term: 'مستند', plain: 'ورقة', gloss: 'ورقة أو ملف رسمي.', weight: 1, kind: 'jargon' },
  { term: 'وثيقة', plain: 'ورقة', gloss: 'ورقة رسمية موثقة.', weight: 1, kind: 'jargon' },
  { term: 'نافذ', plain: 'ساري', gloss: 'تأتي في «نافذ المفعول» بمعنى ساري.', weight: 2, kind: 'jargon' },
  { term: 'مفعول', gloss: 'تأتي في «نافذ المفعول» بمعنى ساري.', weight: 1, kind: 'jargon' },
  { term: 'إلزامي', plain: 'إجباري', gloss: 'لازم يتنفذ وملوش اختيار.', weight: 1, kind: 'jargon' },
  { term: 'جوازي', plain: 'اختياري', gloss: 'مسموح بيه ومش إجباري.', weight: 2, kind: 'jargon' },
  { term: 'الامتثال', plain: 'الالتزام', gloss: 'الالتزام بالقواعد والقوانين.', weight: 2, kind: 'jargon' },
  { term: 'الالتزام', plain: 'الوفاء', gloss: 'إنك تعمل اللي اتفقت عليه.', weight: 1, kind: 'jargon' },
  { term: 'المخالفة', plain: 'الغلط', gloss: 'مخالفة لقاعدة أو قانون.', weight: 1, kind: 'jargon' },
  { term: 'الجزاء', plain: 'العقوبة', gloss: 'العقوبة على مخالفة.', weight: 1, kind: 'jargon' },
  { term: 'التعويض', plain: 'التعويض', gloss: 'فلوس أو قيمة بتتعوّض عن ضرر.', weight: 1, kind: 'jargon' },
  { term: 'الأهلية', plain: 'الأحقية', gloss: 'استحقاق الشخص لحق أو خدمة.', weight: 2, kind: 'jargon' },
  { term: 'الاستحقاق', plain: 'الأحقية', gloss: 'حق ثابت لشخص.', weight: 2, kind: 'jargon' },
  { term: 'المستفيد', plain: 'اللي بياخد الخدمة', gloss: 'الشخص اللي بيستفيد من خدمة.', weight: 1, kind: 'jargon' },
  { term: 'الجهات', plain: 'المؤسسات', gloss: 'جمع جهة، يعني مؤسسات أو أطراف.', weight: 1, kind: 'jargon' },
  { term: 'المعنية', plain: 'المسؤولة', gloss: 'الجهة اللي الكلام بيخصها.', weight: 1, kind: 'jargon' },
  { term: 'الإطار', plain: 'الحدود', gloss: 'تأتي في «في إطار» بمعنى ضمن.', weight: 1, kind: 'jargon' },
  { term: 'الصعيد', plain: 'المستوى', gloss: 'تأتي في «على صعيد» بمعنى في مجال.', weight: 1, kind: 'jargon' },
  { term: 'الشمولية', plain: 'الشمول', gloss: 'إن الحاجة تغطي كل الجوانب.', weight: 2, kind: 'jargon' },
  { term: 'التكامل', plain: 'التكامل', gloss: 'إن الأجزاء تشتغل مع بعض بسلاسة.', weight: 2, kind: 'jargon' },
  { term: 'الاستهداف', plain: 'الاختيار', gloss: 'تحديد الفئة اللي هتستفيد.', weight: 2, kind: 'jargon' },
  { term: 'المؤشرات', plain: 'الأرقام', gloss: 'أرقام بتقيس الأداء.', weight: 1, kind: 'jargon' },
  { term: 'المؤشر', plain: 'الرقم', gloss: 'رقم بيقيس حاجة.', weight: 1, kind: 'jargon' },
  { term: 'المخرجات', plain: 'النتائج', gloss: 'النتائج النهائية للشغل.', weight: 2, kind: 'jargon' },
  { term: 'المدخلات', plain: 'الموارد', gloss: 'اللي بندخله للنظام من موارد.', weight: 2, kind: 'jargon' },
  { term: 'الآليات', plain: 'الطرق', gloss: 'الطرق والأدوات اللي هتتنفذ بيها.', weight: 2, kind: 'jargon' },
  { term: 'الضوابط', plain: 'القواعد', gloss: 'قواعد بتحكم التنفيذ.', weight: 2, kind: 'jargon' },
  { term: 'المعايير', plain: 'المقاييس', gloss: 'مقاييس الحكم على الجودة.', weight: 1, kind: 'jargon' },
  { term: 'المنهج', plain: 'الطريقة', gloss: 'الطريقة المتبعة.', weight: 1, kind: 'jargon' },
  { term: 'الرؤية', plain: 'الهدف البعيد', gloss: 'الصورة المستقبلية اللي بنستهدفها.', weight: 1, kind: 'jargon' },
  { term: 'الرسالة', plain: 'الدور', gloss: 'دور المؤسسة وهدفها.', weight: 1, kind: 'jargon' },

  // ===== أفعال وصيغ رسمية =====
  { term: 'أجرى', plain: 'عمل', gloss: 'بمعنى نفّذ أو عمل.', weight: 1, kind: 'formal' },
  { term: 'استكمال', plain: 'إكمال', gloss: 'بمعنى تكملة الحاجة.', weight: 1, kind: 'formal' },
  { term: 'استدعى', plain: 'احتاج', gloss: 'بمعنى احتاج أو طلب.', weight: 1, kind: 'formal' },
  { term: 'أفاد', plain: 'قال', gloss: 'بمعنى صرّح أو قال.', weight: 1, kind: 'formal' },
  { term: 'أشار', plain: 'ذكر', gloss: 'بمعنى ذكر أو نبّه.', weight: 1, kind: 'formal' },
  { term: 'أوضح', plain: 'بيّن', gloss: 'بمعنى بيّن أو شرح.', weight: 1, kind: 'formal' },
  { term: 'أكد', plain: 'شدّد', gloss: 'بمعنى شدّد على الكلام.', weight: 1, kind: 'formal' },
  { term: 'تضمن', plain: 'شمل', gloss: 'بمعنى شمل أو احتوى.', weight: 1, kind: 'formal' },
  { term: 'يتضمن', plain: 'بيشمل', gloss: 'بمعنى بيحتوي على.', weight: 1, kind: 'formal' },
  { term: 'تطرق', plain: 'تكلم', gloss: 'بمعنى اتكلم عن موضوع.', weight: 1, kind: 'formal' },
  { term: 'انتهى', gloss: 'تأتي في «انتهى إلى» بمعنى وصل لنتيجة.', weight: 1, kind: 'formal' },
  { term: 'ارتأى', plain: 'شاف', gloss: 'بمعنى قرر أو شاف الرأي.', weight: 2, kind: 'formal' },
  { term: 'أبان', plain: 'وضّح', gloss: 'بمعنى أوضح.', weight: 2, kind: 'formal' },
  { term: 'نص', gloss: 'تأتي في «نص على» بمعنى حدد.', weight: 1, kind: 'formal' },
  { term: 'أورد', plain: 'ذكر', gloss: 'بمعنى ذكر في النص.', weight: 2, kind: 'formal' },
  { term: 'قضى', plain: 'حكم', gloss: 'بمعنى حكم أو قرر.', weight: 1, kind: 'formal' },
  { term: 'يحق', plain: 'من حقه', gloss: 'بمعنى مسموح ليه.', weight: 1, kind: 'formal' },
  { term: 'يلتزم', plain: 'لازم يلتزم', gloss: 'بمعنى يتعهد بالتنفيذ.', weight: 1, kind: 'formal' },
  { term: 'الغياب', plain: 'عدم الحضور', gloss: 'عدم الحضور.', weight: 1, kind: 'jargon' },
  { term: 'الطعن', plain: 'الاعتراض', gloss: 'اعتراض رسمي على قرار.', weight: 2, kind: 'jargon' },
  { term: 'التظلم', plain: 'الشكوى', gloss: 'شكوى رسمية ضد قرار.', weight: 2, kind: 'jargon' },
  { term: 'الاختصاصي', plain: 'المتخصص', gloss: 'الشخص المتخصص في مجال.', weight: 1, kind: 'jargon' },
  { term: 'التنسيقية', plain: 'التنسيق', gloss: 'اجتماع أو لجنة تنسيق.', weight: 2, kind: 'jargon' },
  { term: 'الموازنة', plain: 'الميزانية', gloss: 'خطة الإيرادات والمصروفات.', weight: 1, kind: 'jargon' },
  { term: 'المخصصات', plain: 'المبالغ', gloss: 'مبالغ مخصصة لغرض معين.', weight: 2, kind: 'jargon' },
  { term: 'الاعتمادات', plain: 'المبالغ المعتمدة', gloss: 'مبالغ اتوافق عليها رسميًا.', weight: 2, kind: 'jargon' },
];

export const DICTIONARY: DictEntry[] = RAW.map((entry) => ({
  ...entry,
  match: normalizeForMatch(entry.term),
}));

const BY_MATCH = new Map(DICTIONARY.map((entry) => [entry.match, entry]));

export function lookupEntry(bareOrWord: string): DictEntry | undefined {
  const bare = normalizeForMatch(bareOrWord);
  const direct = BY_MATCH.get(bare);
  if (direct) return direct;
  // بدون «ال» التعريف
  if (bare.startsWith('ال') && bare.length > 3) {
    const stripped = BY_MATCH.get(bare.slice(2));
    if (stripped) return stripped;
  }
  // مع واو/فاء/باء/لام/كاف البداية
  if (bare.length > 3 && /^[وفبلك]/.test(bare)) {
    const stripped = BY_MATCH.get(bare.slice(1));
    if (stripped) return stripped;
  }
  return undefined;
}

/** عدد المصطلحات في القاموس (يُعرض في الواجهة). */
export const DICTIONARY_SIZE = DICTIONARY.length;
