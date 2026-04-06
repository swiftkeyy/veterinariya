import bcrypt from 'bcryptjs';
import { PrismaClient, Role } from '@prisma/client';
import { authenticator } from 'otplib';
import crypto from 'node:crypto';

const prisma = new PrismaClient();

const encryptionKey = Buffer.from(
  (process.env.DATA_ENCRYPTION_KEY || '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef').slice(0, 64),
  'hex'
);

function encrypt(text: string) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', encryptionKey, iv);
  const encrypted = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString('hex')}:${tag.toString('hex')}:${encrypted.toString('hex')}`;
}

async function main() {
  const superAdminPassword = await bcrypt.hash('ChangeMe!Secure2026', 12);
  const managerPassword = await bcrypt.hash('ChangeMe!Manager2026', 12);
  const superAdminTotp = authenticator.generateSecret();

  await prisma.user.upsert({
    where: { email: 'owner@vet-premium.ru' },
    update: {},
    create: {
      email: 'owner@vet-premium.ru',
      name: 'Екатерина Смирнова',
      role: Role.SUPER_ADMIN,
      passwordHash: superAdminPassword,
      totpEnabled: true,
      totpSecretEncrypted: encrypt(superAdminTotp),
      isActive: true,
      failedLoginCount: 0,
      lockedUntil: null
    }
  });

  await prisma.user.upsert({
    where: { email: 'manager@vet-premium.ru' },
    update: {},
    create: {
      email: 'manager@vet-premium.ru',
      name: 'Анна Петрова',
      role: Role.MANAGER,
      passwordHash: managerPassword,
      totpEnabled: false,
      totpSecretEncrypted: null,
      isActive: true,
      failedLoginCount: 0,
      lockedUntil: null
    }
  });

  const services = [
    ['kastraciya', 'Кастрация', 'Плановая операция дома с предоперационным осмотром и бережным восстановлением.', 'Включает консультацию, анестезиологический контроль и рекомендации после процедуры.', 4900, 'Scissors', 1],
    ['sterilizaciya', 'Стерилизация', 'Деликатная операция с контролем состояния питомца и прозрачным планом ухода.', 'Подходит для кошек и собак. Врач приезжает с оборудованием и расходными материалами.', 6900, 'HeartPulse', 2],
    ['lechenie', 'Лечение', 'Осмотр, назначения, симптоматическая помощь и корректировка терапии на дому.', 'Когда питомцу плохо, а перевозка создаёт стресс или ухудшает состояние.', 2500, 'Stethoscope', 3],
    ['diagnostika', 'Диагностика', 'Первичная диагностика, анализ симптомов и маршрут лечения без очередей.', 'При необходимости врач организует дообследование и дальнейшее наблюдение.', 2800, 'Activity', 4],
    ['stomatologiya', 'Стоматология', 'Оценка состояния зубов и дёсен, удаление зубного камня, рекомендации по уходу.', 'Помогаем снять боль, неприятный запах и вернуть питомцу комфорт.', 3200, 'ShieldPlus', 5],
    ['chipirovanie', 'Чипирование', 'Быстрая процедура идентификации с оформлением документов.', 'Подходит для поездок, выставок и дополнительной безопасности питомца.', 2200, 'ScanLine', 6],
    ['evtanaziya', 'Эвтаназия', 'Очень деликатная помощь в тяжёлой ситуации с уважением к животному и семье.', 'Подаётся только при медицинских показаниях, с бережной консультацией и спокойным сопровождением.', 4500, 'Flower2', 7]
  ];

  for (const [slug, title, excerpt, description, priceFrom, icon, sortOrder] of services) {
    await prisma.service.upsert({
      where: { slug: String(slug) },
      update: {},
      create: { slug: String(slug), title: String(title), excerpt: String(excerpt), description: String(description), priceFrom: Number(priceFrom), icon: String(icon), sortOrder: Number(sortOrder), isActive: true }
    });
  }

  const doctors = [
    ['olga-volkova', 'Ольга Волкова', 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=900&q=80', 11, 'Хирургия, терапия, неотложные состояния', 'Бережный хирург с опытом выездной помощи и чётким объяснением каждого этапа владельцу.', 1],
    ['dmitriy-ershov', 'Дмитрий Ершов', 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=900&q=80', 9, 'Терапия, диагностика, стоматология', 'Специализируется на домашних визитах, где важны спокойствие питомца и аккуратная диагностика.', 2]
  ];

  for (const [slug, name, photoUrl, experienceYears, specialization, bio, sortOrder] of doctors) {
    await prisma.doctor.upsert({
      where: { slug: String(slug) },
      update: {},
      create: { slug: String(slug), name: String(name), photoUrl: String(photoUrl), experienceYears: Number(experienceYears), specialization: String(specialization), bio: String(bio), sortOrder: Number(sortOrder), isActive: true }
    });
  }

  const existingReviewsCount = await prisma.review.count();
  const existingFaqCount = await prisma.faq.count();

  const reviews = [
    ['Марина, корги Ричи', 'Собака', 5, 'Собаке резко стало плохо ночью. Врач приехал за 50 минут, спокойно всё объяснил, снял острую боль и оставил чёткий план лечения. Было ощущение частной клиники у нас дома.', 'Лечение', 1],
    ['Ирина, кошка Нюша', 'Кошка', 5, 'Очень аккуратно провели стерилизацию дома. Никакой суеты, всё стерильно, подробно рассказали про восстановление. Нюша быстро пришла в себя.', 'Стерилизация', 2],
    ['Павел, шпиц Боня', 'Собака', 5, 'Вызывали на чипирование перед поездкой. Всё заняло минимум времени, документы подготовили сразу, врач был очень вежливым и собранным.', 'Чипирование', 3]
  ];

  if (existingReviewsCount === 0) {
    for (const [authorName, petType, rating, text, serviceName, sortOrder] of reviews) {
      await prisma.review.create({
        data: { authorName: String(authorName), petType: String(petType), rating: Number(rating), text: String(text), serviceName: String(serviceName), sortOrder: Number(sortOrder), isPublished: true }
      }).catch(() => null);
    }
  }

  const faqs = [
    ['Сколько ждать врача?', 'По Москве и до 15 км от МКАД — обычно 45–60 минут, в часы пик можем сразу назвать более точный интервал.'],
    ['Можно ли сделать операцию дома безопасно?', 'Да, для типовых домашних операций врач привозит стерильные расходники, проводит осмотр и оценивает, подходит ли случай для выезда.'],
    ['Работаете ли вы ночью?', 'Да, служба работает 24/7, включая выходные и праздники.'],
    ['Какие животные обслуживаются?', 'Только кошки и собаки.'],
    ['Как оплачиваются услуги?', 'После визита: наличными или переводом. Стоимость и объём работ согласовываются до начала процедуры.']
  ];

  if (existingFaqCount === 0) {
    for (const [question, answer] of faqs) {
      await prisma.faq.create({ data: { question, answer, isPublished: true } }).catch(() => null);
    }
  }

  await prisma.siteSetting.upsert({
    where: { key: 'homepage' },
    update: {},
    create: {
      key: 'homepage',
      value: {
        heroTitle: 'Ветеринар на дом в Москве — спокойно, быстро, профессионально',
        heroSubtitle: 'Круглосуточная помощь кошкам и собакам. Выезд по Москве и до 15 км от МКАД, в срочных случаях — в течение 60 минут.',
        primaryCta: 'Вызвать врача',
        secondaryCta: 'Получить консультацию',
        badge: '24/7 · Выезд до 60 минут',
        trustBadges: ['Стерильные расходники', 'Опытные врачи', 'Без очередей и стресса'],
        heroAdvantages: [
          { title: 'Быстрый выезд', text: 'Врач приедет настолько быстро, насколько это возможно — обычно в течение часа.' },
          { title: 'Безопасно дома', text: 'Меньше стресса, контактов с другими животными и риска заражения.' },
          { title: 'Понятный план лечения', text: 'Объясняем состояние питомца простым языком и не навязываем лишнее.' },
          { title: 'Работаем 24/7', text: 'Доступны ночью, в выходные и в праздничные дни.' }
        ],
        urgentCases: [
          'Резкая вялость, отказ от воды или еды',
          'Рвота, диарея, судороги, сильная боль',
          'Травма, кровотечение, подозрение на перелом',
          'Послеоперационные осложнения',
          'Подозрение на отравление',
          'Острая проблема с дыханием или мочеиспусканием'
        ],
        advantages: [
          { title: 'Медицинская аккуратность', text: 'Протоколы осмотра, стерильные материалы, бережная коммуникация.' },
          { title: 'Премиальный сервис', text: 'Уважительное отношение к семье и спокойная организация визита.' },
          { title: 'Честные цены', text: 'До начала работ вы понимаете стоимость и объём помощи.' },
          { title: 'Деликатный подход', text: 'Особенно в стрессовых и тяжёлых ситуациях.' },
          { title: 'Опыт с кошками и собаками', text: 'Работаем только с теми видами, где обеспечиваем высокий стандарт помощи.' },
          { title: 'Поддержка после визита', text: 'Даём рекомендации и помогаем понять дальнейшие шаги.' }
        ],
        steps: [
          { title: 'Вы оставляете заявку', text: 'По телефону, через сайт, WhatsApp или Telegram.' },
          { title: 'Менеджер уточняет детали', text: 'Симптомы, адрес, удобное время и срочность.' },
          { title: 'Врач приезжает на дом', text: 'Осматривает питомца, проводит процедуру или назначает лечение.' },
          { title: 'Вы получаете рекомендации', text: 'Понимаете, что делать дальше и как контролировать состояние питомца.' }
        ],
        caseStudies: [
          {
            title: 'Кошка после резкого отказа от еды',
            problem: 'Хозяйка заметила вялость и отказ от воды поздно вечером.',
            solution: 'Врач приехал ночью, провёл осмотр, снял острое состояние и скорректировал домашнюю терапию.',
            result: 'Состояние стабилизировалось, на следующий день кошка начала пить и есть.'
          },
          {
            title: 'Стерилизация без поездки в клинику',
            problem: 'Собака сильно стрессует в переноске и машине.',
            solution: 'Провели предоперационный осмотр, операцию и оставили подробные рекомендации по восстановлению.',
            result: 'Мягкое пробуждение в знакомой обстановке и спокойная реабилитация дома.'
          },
          {
            title: 'Деликатное сопровождение в тяжёлой ситуации',
            problem: 'Пожилой питомец с тяжёлым диагнозом и выраженным болевым синдромом.',
            solution: 'Врач тактично объяснил варианты, помог семье принять решение и провёл процедуру максимально уважительно.',
            result: 'Без спешки, без боли, с поддержкой владельцев на каждом этапе.'
          }
        ],
        finalCtaTitle: 'Нужна помощь ветеринара сегодня?',
        finalCtaText: 'Оставьте заявку — перезвоним в течение 5 минут, уточним состояние питомца и организуем выезд.',
        contacts: {
          phone: '+7 (495) 555-24-77',
          email: 'help@vet-premium.ru',
          address: 'Москва, обслуживание на выезде',
          hours: '24/7 без выходных',
          whatsapp: 'https://wa.me/74955552477',
          telegram: 'https://t.me/vetpremium'
        }
      }
    }
  });

  await prisma.seoPage.upsert({
    where: { path: '/' },
    update: {},
    create: {
      path: '/',
      title: 'Ветеринар на дом в Москве 24/7 — выезд за 60 минут',
      description: 'Круглосуточные ветеринарные услуги на дому: кастрация, стерилизация, лечение, диагностика, стоматология, чипирование. Москва и до 15 км от МКАД.',
      keywords: 'ветеринар на дом Москва, ветврач на дом, стерилизация кошки дома, кастрация собаки дома',
      ogTitle: 'Премиальная ветеринарная служба на дому в Москве',
      ogDescription: 'Заботливо, быстро и безопасно. Выезд врача 24/7.'
    }
  });

  console.log('Seed complete (non-destructive mode).');
  console.log('SUPER_ADMIN login: owner@vet-premium.ru / ChangeMe!Secure2026');
  console.log('SUPER_ADMIN TOTP secret:', superAdminTotp);
  console.log('MANAGER login: manager@vet-premium.ru / ChangeMe!Manager2026');
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
