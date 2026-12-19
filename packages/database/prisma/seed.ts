import { prisma } from "../src/index";

function daysFromNow(days: number, hour = 19, minute = 0): Date {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, minute, 0, 0);
  return d;
}

async function main() {
  console.log("🌱 Очистка и наполнение базы данных CoolPlacesGIS (Алматы)...");

  await prisma.routeStop.deleteMany();
  await prisma.route.deleteMany();
  await prisma.adPlacement.deleteMany();
  await prisma.offer.deleteMany();
  await prisma.eventDetail.deleteMany();
  await prisma.savedPlace.deleteMany();
  await prisma.place.deleteMany();

  const placesData = [
    // ======================= ИСТОРИЯ И АРХИТЕКТУРА (LANDMARK) =======================
    {
      slug: "voznesensky-cathedral",
      title: "Вознесенский кафедральный собор",
      category: "LANDMARK",
      district: "Медеуский район",
      shortDescription: "Уникальный деревянный собор 1907 года постройки инженера Андрея Зенкова в сердце парка 28 гвардейцев-панфиловцев.",
      fullDescription:
        "Один из самых высоких деревянных храмов мира, возведённый из тянь-шаньской ели с применением новаторских сейсмостойких решений инженера А. П. Зенкова. Собор пережил разрушительное Кеминское землетрясение 1911 года и остаётся главным архитектурным символом старого Верного и современного Алматы.",
      lat: 43.2588,
      lng: 76.9533,
      address: "ул. Гоголя, 40В (Парк 28 гвардейцев-панфиловцев)",
      coverImage: "https://images.unsplash.com/photo-1580655653885-65763b2597d0?auto=format&fit=crop&w=1200&q=80",
      rating: 4.9,
      priceTier: "FREE",
      openingHours: "Ежедневно 07:00 – 19:00",
      tags: ["Архитектура Зенкова", "История", "Парк", "1907 год"],
      isPromoted: false,
      promoLabel: null,
      isPremiumOnly: false,
      offers: [
        {
          type: "AUDIOGUIDE",
          title: "Аудиогид: Тайны инженера Зенкова и старого Верного",
          description: "45 минут исторических фактов и архивных историй в наушниках",
          priceKzt: 1900,
          badgeText: "Мгновенный доступ",
        },
      ],
    },
    {
      slug: "hotel-kazakhstan",
      title: "Гостиница «Казахстан»",
      category: "LANDMARK",
      district: "Медеуский район",
      shortDescription: "Легендарный 26-этажный небоскрёб советского модернизма с золотой короной на фоне снежных пиков Алатау.",
      fullDescription:
        "Построенная в 1977 году, гостиница «Казахстан» стала первым сейсмостойким высотным зданием Алматы и долгие годы оставалась самым высоким сооружением города. Монументальная корона наверху и панорамный вид на проспект Достык делают её обязательной точкой архитектурного маршрута.",
      lat: 43.2442,
      lng: 76.9574,
      address: "пр. Достык, 52/2",
      coverImage: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1200&q=80",
      rating: 4.8,
      priceTier: "MID",
      openingHours: "Круглосуточно",
      tags: ["Советский модернизм", "1977 год", "Символ города", "Панорама"],
      isPromoted: false,
      promoLabel: null,
      isPremiumOnly: false,
      offers: [
        {
          type: "TOUR",
          title: "Пешая архитектурная экскурсия «Алматинский модернизм»",
          description: "Прогулка с историком архитектуры по проспекту Достык (2 часа)",
          priceKzt: 6500,
          badgeText: "Мини-группа",
        },
      ],
    },
    {
      slug: "abay-opera-house",
      title: "Казахский театр оперы и балета им. Абая",
      category: "LANDMARK",
      district: "Алмалинский район",
      shortDescription: "Жемчужина Золотого квадрата 1941 года, сочетающая неоклассицизм и традиционный казахский орнамент.",
      fullDescription:
        "Величественное здание ГАТОБ им. Абая окружено уютными скверами с фонтанами — любимым местом вечерних прогулок алматинцев. Фасад украшен изящной резьбой и национальными мотивами, а внутри проходят классические оперные и балетные постановки мирового уровня.",
      lat: 43.2486,
      lng: 76.9458,
      address: "ул. Кабанбай батыра, 110",
      coverImage: "https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?auto=format&fit=crop&w=1200&q=80",
      rating: 4.9,
      priceTier: "BUDGET",
      openingHours: "Кассы: 10:00 – 19:00",
      tags: ["Золотой квадрат", "Театр", "1941 год", "Скверы и фонтаны"],
      isPromoted: false,
      promoLabel: null,
      isPremiumOnly: false,
      offers: [
        {
          type: "TICKET",
          title: "Билет на вечерний балетный спектакль (партер)",
          description: "Электронный билет в главный зал театра",
          priceKzt: 5500,
          badgeText: "Хит сезона",
        },
      ],
    },

    // ======================= КРАСИВЫЕ ЛОКАЦИИ (SCENIC) =======================
    {
      slug: "medeu-skating-rink",
      title: "Высокогорный каток «Медеу» и плотина",
      category: "SCENIC",
      district: "Медеуский район",
      shortDescription: "Крупнейший в мире высокогорный ледовый комплекс на высоте 1691 м и лестница из 842 ступеней с видом на ущелье.",
      fullDescription:
        "Знаменитое урочище Медеу окружено хвойными склонами Заилийского Алатау. Поднимитесь по знаменитой «Лестнице здоровья» (842 ступени) на селезащитную плотину — оттуда открывается захватывающая панорама ледовой арены и дороги к горнолыжному курорту Шымбулак.",
      lat: 43.1575,
      lng: 77.0588,
      address: "ул. Керей-Жанибек хандар, 465",
      coverImage: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80",
      rating: 5.0,
      priceTier: "BUDGET",
      openingHours: "Ежедневно 09:00 – 23:00",
      tags: ["Горы", "1691 м", "842 ступени", "Панорама"],
      isPromoted: false,
      promoLabel: null,
      isPremiumOnly: false,
      offers: [
        {
          type: "TICKET",
          title: "Входной билет на массовые катания + прокат коньков",
          description: "Сеанс 3 часа на легендарном льду Медеу",
          priceKzt: 4800,
          badgeText: "Без очереди",
        },
      ],
    },
    {
      slug: "kok-tobe-viewpoint",
      title: "Смотровая площадка горы Кок-Тобе",
      category: "SCENIC",
      district: "Медеуский район",
      shortDescription: "Лучший закатный вид на весь Алматы с высоты 1100 метров и поездка по канатной дороге над яблоневыми садами.",
      fullDescription:
        "Канатная дорога стартует прямо от Дворца Республики и за 6 минут поднимает вас на вершину Кок-Тобе. На закате отсюда видно одновременно бескрайнюю сетку огней вечернего мегаполиса и заснеженную гряду пиков Тянь-Шаня.",
      lat: 43.2333,
      lng: 76.9761,
      address: "пр. Достык, 104Б (нижняя станция канатной дороги)",
      coverImage: "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80",
      rating: 4.8,
      priceTier: "MID",
      openingHours: "Ежедневно 10:00 – 00:00",
      tags: ["Закат", "Канатная дорога", "Смотровая", "Фото-локация"],
      isPromoted: false,
      promoLabel: null,
      isPremiumOnly: false,
      offers: [
        {
          type: "TICKET",
          title: "Канатная дорога Кок-Тобе (туда и обратно)",
          description: "Fast-track посадка от станции у Дворца Республики",
          priceKzt: 6000,
          badgeText: "Fast Track",
        },
      ],
    },
    {
      slug: "terrenkur-almaty",
      title: "Алматинский Терренкур (Тропа здоровья)",
      category: "SCENIC",
      district: "Медеуский район",
      shortDescription: "Живописная зелёная набережная вдоль шумной горной реки Малая Алматинка с прудом и деревянными настилами.",
      fullDescription:
        "Протяжённый пешеходный маршрут длиной 4,5 км плавно набирает высоту параллельно проспекту Достык. Идеальное место для утренней прогулки со стаканчиком кофе под шум горной воды, в тени вековых ив и берёз.",
      lat: 43.2255,
      lng: 76.9652,
      address: "Набережная р. Малая Алматинка (от ул. Сатпаева вверх до пр. Аль-Фараби)",
      coverImage: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1200&q=80",
      rating: 4.9,
      priceTier: "FREE",
      openingHours: "Круглосуточно",
      tags: ["Прогулка", "Горная река", "Природа в городе", "Бесплатно"],
      isPromoted: false,
      promoLabel: null,
      isPremiumOnly: false,
      offers: [],
    },
    {
      slug: "main-botanical-garden",
      title: "Главный Ботанический сад Алматы",
      category: "SCENIC",
      district: "Бостандыкский район",
      shortDescription: "103 гектара реликтового леса, пруды с кувшинками и лебедями, кленовые аллеи и вид на вершины с южного партера.",
      fullDescription:
        "Основанный в 1932 году сад после реконструкции стал одним из самых эстетичных парковых пространств Центральной Азии: сухие фонтаны, деревянные перголы, японский сад, тропическая оранжерея и тысячи редких растений.",
      lat: 43.2194,
      lng: 76.9136,
      address: "ул. Тимирязева, 36Д",
      coverImage: "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=1200&q=80",
      rating: 4.9,
      priceTier: "BUDGET",
      openingHours: "Ежедневно 09:00 – 21:00",
      tags: ["Ботанический сад", "Пруды", "Фотосессия", "Оранжерея"],
      isPromoted: false,
      promoLabel: null,
      isPremiumOnly: false,
      offers: [
        {
          type: "TICKET",
          title: "Электронный входной билет в Ботанический сад",
          description: "Вход через Северный, Западный или Южный павильон по QR",
          priceKzt: 900,
          badgeText: "QR-вход",
        },
      ],
    },
    {
      slug: "kamenskoe-plateau-observatory",
      title: "Секретная панорама у Обсерватории Каменское плато",
      category: "SCENIC",
      district: "Медеуский район",
      shortDescription: "Уединённый астрофизический холм с белыми куполами телескопов 1940-х годов и видом на город без толп туристов.",
      fullDescription:
        "Эксклюзивная точка для подписчиков CoolPlaces Plus: тихая яблоневая тропа на гребне Каменского плато рядом с Астрофизическим институтом им. В. Г. Фесенкова. Лучшее время — за 40 минут до заката и вечерние ночные экскурсии к телескопу.",
      lat: 43.1769,
      lng: 76.9665,
      address: "Каменское плато, ул. Обсерватория, 23",
      coverImage: "https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?auto=format&fit=crop&w=1200&q=80",
      rating: 5.0,
      priceTier: "BUDGET",
      openingHours: "По записи 18:00 – 23:00",
      tags: ["Секретное место", "Телескопы", "Звёздное небо", "Plus"],
      isPromoted: false,
      promoLabel: null,
      isPremiumOnly: true,
      offers: [
        {
          type: "TOUR",
          title: "Ночное наблюдение в исторический телескоп с астрономом",
          description: "Вечерняя лекция и наблюдение планет на высоте 1450 м",
          priceKzt: 4500,
          badgeText: "Для подписчиков Plus",
        },
      ],
    },

    // ======================= ИНТЕРЕСНЫЕ ЗАВЕДЕНИЯ (VENUE) =======================
    {
      slug: "panfilov-specialty-roastery",
      title: "Almaty Roastery & Courtyard на Панфилова",
      category: "VENUE",
      district: "Алмалинский район",
      shortDescription: "Атмосферная обжарочная и спешелти-кофейня с зелёным летним двориком в самом центре пешеходной улицы Панфилова.",
      fullDescription:
        "Собственная обжарка зерна из Эфиопии и Колумбии, авторский раф с горным тимьяном и круассаны утренней выпечки. Днём — идеальное место для ноутбука и встреч, вечером — виниловые сеты на террасе под платанами.",
      lat: 43.2528,
      lng: 76.9441,
      address: "ул. Панфилова, 108",
      coverImage: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1200&q=80",
      rating: 4.9,
      priceTier: "BUDGET",
      openingHours: "Ежедневно 08:00 – 22:00",
      tags: ["Спешелти кофе", "Терраса", "Пешеходная зона", "Завтраки"],
      isPromoted: true,
      promoLabel: "Партнёр гида",
      isPremiumOnly: false,
      offers: [
        {
          type: "VOUCHER",
          title: "Кофейный сет на двоих (2 авторских напитка + 2 десерта)",
          description: "Выгода 20% при покупке ваучера внутри CoolPlacesGIS",
          priceKzt: 4200,
          badgeText: "Выгода −20%",
        },
      ],
    },
    {
      slug: "qazaq-neo-bistro-dostyk",
      title: "Гастробистро современной степной кухни «Тенгри & Сад»",
      category: "VENUE",
      district: "Медеуский район",
      shortDescription: "Авторское переосмысление рецептов Великого Шёлкового пути, локальные фермерские продукты и дегустационные сеты.",
      fullDescription:
        "Шеф-повар объединяет кочевые традиции с современными техниками: томлёное мясо на арче, копчёный курт, ремесленный хлеб из дровяной печи и вина локальных виноградников долины Ассы.",
      lat: 43.2418,
      lng: 76.9542,
      address: "ул. Курмангазы, 29",
      coverImage: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80",
      rating: 4.9,
      priceTier: "HIGH",
      openingHours: "Ежедневно 12:00 – 00:00",
      tags: ["Авторская кухня", "Локальные продукты", "Ужин", "Винная карта"],
      isPromoted: true,
      promoLabel: "Выбор редакции",
      isPremiumOnly: false,
      offers: [
        {
          type: "VOUCHER",
          title: "Дегустационный сет «Вкусы Семиречья» (5 подач)",
          description: "Гарантированная бронь столика у окна + приветственный бокал",
          priceKzt: 18500,
          badgeText: "Столик гарантирован",
        },
      ],
    },
    {
      slug: "dom-36-baribayeva",
      title: "Культурное пространство «Дом на Барибаева, 36»",
      category: "VENUE",
      district: "Медеуский район",
      shortDescription: "Творческий кластер Алматы: независимая галерея, книжный корнер, чайная, кофейня и уютный двор с огоньками.",
      fullDescription:
        "Точка притяжения алматинских художников, архитекторов, музыкантов и режиссёров. Каждую неделю во внутреннем дворике проходят кинопоказы, маркеты керамики, акустические вечера и поп-ап выставки.",
      lat: 43.2535,
      lng: 76.9648,
      address: "ул. Барибаева, 36",
      coverImage: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1200&q=80",
      rating: 4.8,
      priceTier: "BUDGET",
      openingHours: "Ежедневно 10:00 – 23:00",
      tags: ["Арт-кластер", "Дворик", "Галерея", "Комьюнити"],
      isPromoted: false,
      promoLabel: null,
      isPremiumOnly: false,
      offers: [],
    },
    {
      slug: "green-bazaar-gastro-hall",
      title: "Зелёный базар — исторические гастрономические ряды",
      category: "VENUE",
      district: "Медеуский район",
      shortDescription: "Колоритный рынок с вековой историей, конструктивистским павильоном 1975 года, яблоками апорт и восточными специями.",
      fullDescription:
        "Крытый павильон Зелёного базара — шедевр позднего модернизма и живое гастрономическое сердце города. Здесь дегустируют свежий курт, баурсаки, орехи, сухофрукты и знаменитый алматинский апорт.",
      lat: 43.2633,
      lng: 76.9539,
      address: "пр. Жибек Жолы, 53",
      coverImage: "https://images.unsplash.com/photo-1533900298318-6b8da08a523e?auto=format&fit=crop&w=1200&q=80",
      rating: 4.7,
      priceTier: "BUDGET",
      openingHours: "Вт–Вс 08:00 – 19:00",
      tags: ["Рынок", "Гастротур", "Алматинский апорт", "Модернизм 1975"],
      isPromoted: false,
      promoLabel: null,
      isPremiumOnly: false,
      offers: [
        {
          type: "TOUR",
          title: "Гастро-экскурсия по Зелёному базару с дегустациями",
          description: "1,5 часа с локальным гидом + 7 дегустаций",
          priceKzt: 7500,
          badgeText: "Дегустация включена",
        },
      ],
    },

    // ======================= ИВЕНТЫ И СОБЫТИЯ (EVENT) =======================
    {
      slug: "alatau-jazz-sunset-fest",
      title: "Open-Air фестиваль «Джаз у подножия Алатау»",
      category: "EVENT",
      district: "Медеуский район",
      shortDescription: "Большой вечерний концерт джазовых и этно-фьюжн коллективов под открытым небом на площади Абая перед Дворцом Республики.",
      fullDescription:
        "На главной открытой сцене у подножия канатной дороги Кок-Тобе выступят ведущие джазовые квартеты Алматы и приглашённые музыканты. На площадке работают гастро-корнеры локальных бистро и арт-маркет.",
      lat: 43.2427,
      lng: 76.9592,
      address: "пр. Достык, 56 (Площадь Абая у Дворца Республики)",
      coverImage: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80",
      rating: 4.9,
      priceTier: "MID",
      openingHours: "Начало сбора гостей в 18:00",
      tags: ["Open-Air", "Живая музыка", "Джаз", "Фестиваль"],
      isPromoted: true,
      promoLabel: "Главный ивент недели",
      isPremiumOnly: false,
      eventDetail: {
        startsAt: daysFromNow(1, 18, 30),
        endsAt: daysFromNow(1, 22, 30),
        organizer: "Almaty Live Events",
        minTicketPriceKzt: 6500,
      },
      offers: [
        {
          type: "TICKET",
          title: "Стандартный входной билет (Фан-зона)",
          description: "Доступ ко всем сценам и гастро-зоне фестиваля",
          priceKzt: 6500,
          badgeText: "Осталось мало",
        },
        {
          type: "TICKET",
          title: "VIP Lounge с видом на сцену и Кок-Тобе",
          description: "Посадочное место на подиуме + welcome-напиток",
          priceKzt: 15000,
          badgeText: "VIP",
        },
      ],
    },
    {
      slug: "kasteev-steppe-modernism-expo",
      title: "Выставка «Свет и форма: искусство Центральной Азии»",
      category: "EVENT",
      district: "Бостандыкский район",
      shortDescription: "Специальная кураторская экспозиция живописи, скульптуры и мультимедийных инсталляций в Музее искусств им. А. Кастеева.",
      fullDescription:
        "Более 90 редких полотен из фондов музея и частных коллекций в диалоге с цифровыми световыми инсталляциями молодых казахстанских медиа-художников. По вечерам проходят кураторские медиации.",
      lat: 43.2361,
      lng: 76.9189,
      address: "мкр. Коктем-3, 22/1 (Музей искусств им. А. Кастеева)",
      coverImage: "https://images.unsplash.com/photo-1536924940846-227afb31e2a5?auto=format&fit=crop&w=1200&q=80",
      rating: 4.9,
      priceTier: "BUDGET",
      openingHours: "Вт–Вс 10:00 – 19:00",
      tags: ["Выставка", "Музей Кастеева", "Современное искусство", "Культура"],
      isPromoted: false,
      promoLabel: null,
      isPremiumOnly: false,
      eventDetail: {
        startsAt: daysFromNow(0, 11, 0),
        endsAt: daysFromNow(14, 19, 0),
        organizer: "ГМИ РК им. А. Кастеева",
        minTicketPriceKzt: 2500,
      },
      offers: [
        {
          type: "TICKET",
          title: "Входной билет на выставку",
          description: "Посещение основной экспозиции и спецпроекта в любой день",
          priceKzt: 2500,
          badgeText: "Сегодня открыто",
        },
        {
          type: "TOUR",
          title: "Вечерняя медиация с куратором выставки",
          description: "Камерная группа до 12 человек, длительность 75 минут",
          priceKzt: 5000,
          badgeText: "Кураторский тур",
        },
      ],
    },
    {
      slug: "candlelight-symphony-philharmonic",
      title: "Симфонический концерт при 1000 свечах в Филармонии",
      category: "EVENT",
      district: "Медеуский район",
      shortDescription: "Камерный оркестр исполняет шедевры неоклассики и киномузыки в историческом зале Казахской государственной филармонии им. Жамбыла.",
      fullDescription:
        "Магическая атмосфера полумрака, живая акустика исторического зала 1930-х годов и программа от Людовико Эйнауди и Ханса Циммера до симфонических обработок казахских кюев.",
      lat: 43.2539,
      lng: 76.9598,
      address: "ул. Калдаякова, 35",
      coverImage: "https://images.unsplash.com/photo-1465847899084-d164df4dedc6?auto=format&fit=crop&w=1200&q=80",
      rating: 5.0,
      priceTier: "MID",
      openingHours: "Начало концерта в 19:30",
      tags: ["При свечах", "Неоклассика", "Концерт", "Вечер в городе"],
      isPromoted: false,
      promoLabel: null,
      isPremiumOnly: false,
      eventDetail: {
        startsAt: daysFromNow(3, 19, 30),
        endsAt: daysFromNow(3, 21, 15),
        organizer: "Lumiere Strings Almaty",
        minTicketPriceKzt: 8000,
      },
      offers: [
        {
          type: "TICKET",
          title: "Билет в партер (ряды 5–12)",
          description: "Идеальный обзор сцены и акустический баланс",
          priceKzt: 8000,
          badgeText: "Электронный билет",
        },
      ],
    },
    {
      slug: "arbat-craft-gastro-weekend",
      title: "Уикенд локальных брендов и стрит-фуда на Арбате",
      category: "EVENT",
      district: "Алмалинский район",
      shortDescription: "Городской фестиваль керамистов, дизайнеров, винила и уличной гастрономии на пешеходном проспекте Жибек Жолы.",
      fullDescription:
        "Более 60 локальных мастеров Алматы представляют авторскую керамику, украшения с национальными мотивами, виниловые пластинки и крафтовый кофе. Вход на маркет свободный для всех жителей и гостей города.",
      lat: 43.2618,
      lng: 76.9432,
      address: "пр. Жибек Жолы (Алматинский Арбат, пересечение с ул. Панфилова)",
      coverImage: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80",
      rating: 4.8,
      priceTier: "FREE",
      openingHours: "12:00 – 21:00",
      tags: ["Бесплатно", "Маркет", "Арбат", "Локальные бренды"],
      isPromoted: false,
      promoLabel: null,
      isPremiumOnly: false,
      eventDetail: {
        startsAt: daysFromNow(2, 12, 0),
        endsAt: daysFromNow(3, 21, 0),
        organizer: "Almaty Craft Community",
        minTicketPriceKzt: 0,
      },
      offers: [],
    },
  ];

  const createdBySlug: Record<string, string> = {};

  for (const item of placesData) {
    const created = await prisma.place.create({
      data: {
        slug: item.slug,
        title: item.title,
        category: item.category,
        district: item.district,
        shortDescription: item.shortDescription,
        fullDescription: item.fullDescription,
        lat: item.lat,
        lng: item.lng,
        address: item.address,
        coverImage: item.coverImage,
        rating: item.rating,
        priceTier: item.priceTier,
        openingHours: item.openingHours,
        tagsJson: JSON.stringify(item.tags),
        isPublished: true,
        isPromoted: item.isPromoted,
        promoLabel: item.promoLabel,
        isPremiumOnly: item.isPremiumOnly,
        eventDetail: item.eventDetail
          ? {
              create: {
                startsAt: item.eventDetail.startsAt,
                endsAt: item.eventDetail.endsAt,
                organizer: item.eventDetail.organizer,
                minTicketPriceKzt: item.eventDetail.minTicketPriceKzt,
              },
            }
          : undefined,
        offers:
          item.offers && item.offers.length > 0
            ? {
                create: item.offers.map((o) => ({
                  type: o.type,
                  title: o.title,
                  description: o.description,
                  priceKzt: o.priceKzt,
                  badgeText: o.badgeText,
                  isActive: true,
                })),
              }
            : undefined,
        adPlacements: item.isPromoted
          ? {
              create: [
                {
                  slotType: "MAP_PIN",
                  ctaText: item.promoLabel ?? "Промо",
                },
              ],
            }
          : undefined,
      },
    });
    createdBySlug[item.slug] = created.id;
  }

  // ======================= АВТОРСКИЕ ПРОГУЛОЧНЫЕ МАРШРУТЫ =======================
  await prisma.route.create({
    data: {
      slug: "golden-square-heritage",
      title: "Золотой квадрат: от деревянного зодчества к модернизму",
      description:
        "Классический пеший маршрут по историческому центру Алматы с кофе-паузой на улице Панфилова.",
      durationMinutes: 130,
      distanceKm: 4.2,
      isPremium: false,
      stops: {
        create: [
          {
            orderIndex: 1,
            placeId: createdBySlug["green-bazaar-gastro-hall"],
            curatorNote: "Начните утро со свежих фруктов и колорита Зелёного базара.",
          },
          {
            orderIndex: 2,
            placeId: createdBySlug["voznesensky-cathedral"],
            curatorNote: "Пройдите через тенистые аллеи парка к деревянному собору Зенкова.",
          },
          {
            orderIndex: 3,
            placeId: createdBySlug["panfilov-specialty-roastery"],
            curatorNote: "Возьмите фильтр-кофе на зелёной пешеходной улице Панфилова.",
          },
          {
            orderIndex: 4,
            placeId: createdBySlug["abay-opera-house"],
            curatorNote: "Остановитесь у фонтанов сквера ГАТОБ им. Абая.",
          },
          {
            orderIndex: 5,
            placeId: createdBySlug["hotel-kazakhstan"],
            curatorNote: "Финал маршрута у главной модернистской высотки города.",
          },
        ],
      },
    },
  });

  await prisma.route.create({
    data: {
      slug: "river-and-sunset-cablecar",
      title: "Горная река, ужин и закат на Кок-Тобе",
      description:
        "Лёгкая прогулка вдоль Малой Алматинки с гастрономической остановкой и подъёмом по канатке на закате.",
      durationMinutes: 180,
      distanceKm: 5.6,
      isPremium: false,
      stops: {
        create: [
          {
            orderIndex: 1,
            placeId: createdBySlug["qazaq-neo-bistro-dostyk"],
            curatorNote: "Ранний ужин современной локальной кухни перед прогулкой.",
          },
          {
            orderIndex: 2,
            placeId: createdBySlug["alatau-jazz-sunset-fest"],
            curatorNote: "Загляните на площадь Абая к нижней станции канатной дороги.",
          },
          {
            orderIndex: 3,
            placeId: createdBySlug["terrenkur-almaty"],
            curatorNote: "Прогуляйтесь вдоль прохладной горной реки Малая Алматинка.",
          },
          {
            orderIndex: 4,
            placeId: createdBySlug["kok-tobe-viewpoint"],
            curatorNote: "Поднимитесь на вершину Кок-Тобе к золотому часу.",
          },
        ],
      },
    },
  });

  await prisma.route.create({
    data: {
      slug: "secret-foothills-plus-route",
      title: "Plus-гид: Арт-дворы, тайная обсерватория и Медеу",
      description:
        "Авторский маршрут по подписке CoolPlaces Plus: нетуристические арт-локации, купола телескопов на плато и высокогорье.",
      durationMinutes: 240,
      distanceKm: 18.5,
      isPremium: true,
      stops: {
        create: [
          {
            orderIndex: 1,
            placeId: createdBySlug["dom-36-baribayeva"],
            curatorNote: "Утренний чай и современное искусство в дворике на Барибаева.",
          },
          {
            orderIndex: 2,
            placeId: createdBySlug["kamenskoe-plateau-observatory"],
            curatorNote: "Секретная видовая точка у исторической обсерватории на Каменском плато.",
          },
          {
            orderIndex: 3,
            placeId: createdBySlug["medeu-skating-rink"],
            curatorNote: "Подъём на плотину Медеу и панорама ущелья на высоте 1691 м.",
          },
        ],
      },
    },
  });

  console.log(`✅ Готово! Добавлено локаций и ивентов: ${placesData.length}, маршрутов: 3.`);
}

main()
  .catch((err) => {
    console.error("Ошибка сидирования БД:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
