// Rollz Europe: Hotspots Database Configuration

export const PRODUCTS = {
    svapo: {
        id: 'prod_svapo_thca',
        name: 'Svapo THCA Premium Rollz',
        price: 39.99,
        category: 'Svapo',
        description: 'Vaporizzatore monouso premium caricato con THCA puro al 95%. Estratto naturale ad ampio spettro, terpeni biologici gusto Kush urbana. Ricarica Type-C e design ultra-discreto nero opaco.'
    },
    papers: {
        id: 'prod_papers_custom',
        name: 'Cartine Personalizzate Rollz King Size',
        price: 2.49,
        category: 'Cartine',
        description: 'Cartine ultra-sottili in canapa biologica non sbiancata. Combustione ultra-lenta, gomma arabica naturale al 100%. Il pacchetto include 32 cartine + 32 filtri in cartoncino con grafiche anime custom.'
    },
    grinder: {
        id: 'prod_grinder_metal',
        name: 'Grinder Metallico Rollz CNC 4 Parti',
        price: 19.99,
        category: 'Accessori',
        description: 'Grinder in alluminio aeronautico anodizzato lavorato a CNC. Denti a scure affilati come rasoi, retina per il polline a maglia finissima e paletta inclusa. Chiusura magnetica al neodimio super potente.'
    },
    skateboard: {
        id: 'prod_skateboard_merch',
        name: 'Skateboard Rollz Deck "Tokyo Drift"',
        price: 59.99,
        category: 'Accessori',
        description: 'Tavola da skateboard professionale in 7 strati di acero canadese. Grafica custom esclusiva ispirata ai graffiti di Harajuku e alla cultura underground Rollz. Grip tape incluso.'
    },
    gummies: {
        id: 'prod_gummies_thc',
        name: 'Gummies THC Rollz Fruit Burst',
        price: 24.99,
        category: 'Edibles',
        description: 'Deliziose gelatine gommose infuse con THC premium distillato. Gusto mix frutti di bosco e mango tropicale. 10 caramelle per confezione, 10mg di principio attivo per gummy. Formula ad assorbimento rapido.'
    },
    cookies: {
        id: 'prod_cookies_thc',
        name: 'Space Cookies Rollz Double Chocolate',
        price: 14.99,
        category: 'Edibles',
        description: 'Tradizionali biscotti olandesi ripieni di gocce di cioccolato fondente belga, infusi con 25mg di estratto attivo premium. Perfetti per le sessioni serali lofi.'
    },
    flower: {
        id: 'prod_flower_light',
        name: 'Cannabis Light Flower "Neon Kush"',
        price: 29.99,
        category: 'Flower',
        description: 'Infiorescenze femminili di Cannabis Light di altissima qualità, coltivate indoor in idroponica. CBD al 18%, aroma intenso di pino selvatico, lime e gasolio. Cime compatte e ricoperte di resina.'
    },
    hash: {
        id: 'prod_hash_premium',
        name: 'Hash Premium Rollz "Dry Sift"',
        price: 22.49,
        category: 'Hash',
        description: 'Resina estratta a secco (Dry Sift) battuta a 90 micron. Consistenza morbida e sabbiosa, aroma fruttato e pungente, colore dorato all\'interno. CBD al 25%.'
    },
    joint: {
        id: 'prod_pre_roll_joint',
        name: 'Pre-Roll Joint Rollz Classic (3 Pack)',
        price: 12.99,
        category: 'Pre-Roll',
        description: 'Confezione sigillata ermeticamente da 3 spinelli pre-rollati pronti all\'uso. Miscela calibrata di fiori Neon Kush tritati finemente con filtri in cartoncino personalizzati.'
    }
};

export const RANDOM_DISCOVERIES = {
    common: [
        { name: 'Accendino Standard', type: 'common', points: 10 },
        { name: 'Filtri Grezzi', type: 'common', points: 10 },
        { name: 'Adesivo Rollz Holographic', type: 'common', points: 10 },
        { name: 'Spilla di metallo Rollz', type: 'common', points: 10 }
    ],
    rare: [
        { name: 'Grinder Rollz V2 CNC', type: 'rare', points: 25 },
        { name: 'Vassoio in legno Rollz', type: 'rare', points: 25 },
        { name: 'Felpa Oversize Rollz Lofi', type: 'rare', points: 25 },
        { name: 'Bicchiere da collezione Rollz', type: 'rare', points: 25 }
    ],
    coupon: [
        { name: 'Sconto 10% Extra (ROLLZ_TEN)', type: 'coupon', points: 50, code: 'ROLLZ_TEN' },
        { name: 'Spedizione Gratuita (FREESHIP)', type: 'coupon', points: 50, code: 'FREESHIP' }
    ],
    easter_egg: [
        { name: 'Foto autografata di Snoop Pigeon', type: 'easter_egg', points: 75 },
        { name: 'Cartuccia d\'oro Rollz 16-Bit', type: 'easter_egg', points: 75 },
        { name: 'Videocassetta VHS segreta', type: 'easter_egg', points: 75 }
    ],
    empty: [
        { name: 'Tasche vuote.', type: 'empty', points: 0 },
        { name: 'Qui non c\'è niente.', type: 'empty', points: 0 },
        { name: 'Qualcuno è arrivato prima di te.', type: 'empty', points: 0 },
        { name: 'Solo polvere e lanugine.', type: 'empty', points: 0 },
        { name: 'Vuoto cosmico.', type: 'empty', points: 0 }
    ]
};

export const HOTSPOTS = {
    bedroom: [
        {
            id: 'backpack',
            name: 'Zaino Streetwear',
            x: 370, y: 780, width: 180, height: 160,
            walkX: 460, walkY: 860,
            type: 'fixed_backpack',
            message: 'Hai aperto lo zaino... Dentro trovi una selezione premium: Filtri e Cartine personalizzate Rollz King Size, un Accendino, un Cappello e una T-Shirt Rollz! (+10% sconto sbloccato su tutto il merchandising e cartine: ROLLZ_PAPERS).'
        },
        {
            id: 'pants',
            name: 'Pantaloni cargo',
            x: 180, y: 480, width: 140, height: 90,
            walkX: 250, walkY: 575,
            type: 'fixed_pants',
            message: 'Controlli la tasca destra dei pantaloni cargo... Trovato uno Svapo THCA Premium Rollz! Apertura della categoria shop Svapo THCA.'
        },
        {
            id: 'laptop',
            name: 'Laptop acceso',
            x: 100, y: 560, width: 220, height: 160,
            walkX: 210, walkY: 720,
            type: 'reward',
            message: 'Il laptop sta riproducendo una playlist lo-fi chill hop. Sullo schermo c\'è un file segreto aperto con un coupon globale! Codice sconto: LOFI_ROLLZ (15% su tutto il negozio!).',
            payload: {
                rewardCode: 'LOFI_ROLLZ'
            }
        },
        {
            id: 'crayon_holder',
            name: 'Portapastelli',
            x: 160, y: 540, width: 60, height: 60,
            walkX: 190, walkY: 620,
            type: 'product',
            message: 'Un portapastelli pieno di matite e pennarelli... E delle bellissime Cartine personalizzate Rollz King Size!',
            payload: {
                product: PRODUCTS.papers
            }
        },
        {
            id: 'fanny_pack',
            name: 'Marsupio Rollz',
            x: 580, y: 780, width: 130, height: 100,
            walkX: 645, walkY: 835,
            type: 'discovery',
            subtype: 'rare'
        },
        {
            id: 'hoodie',
            name: 'Felpa scura',
            x: 700, y: 340, width: 130, height: 90,
            walkX: 765, walkY: 450,
            type: 'discovery',
            subtype: 'coupon'
        },
        {
            id: 'shoes',
            name: 'Sneakers consumate',
            x: 460, y: 570, width: 150, height: 120,
            walkX: 535, walkY: 690,
            type: 'discovery',
            subtype: 'empty'
        },
        {
            id: 'cigarettes',
            name: 'Pacchetto sigarette',
            x: 420, y: 650, width: 60, height: 80,
            walkX: 450, walkY: 740,
            type: 'discovery',
            subtype: 'empty'
        },
        {
            id: 'drawers',
            name: 'Cassetti scrivania',
            x: 250, y: 780, width: 120, height: 120,
            walkX: 310, walkY: 880,
            type: 'discovery'
        },
        {
            id: 'desk',
            name: 'Scrivania in legno',
            x: 0, y: 500, width: 500, height: 420,
            walkX: 250, walkY: 800,
            type: 'discovery'
        },
        {
            id: 'action_figure',
            name: 'Action Figure Custom',
            x: 740, y: 620, width: 70, height: 80,
            walkX: 775, walkY: 710,
            type: 'discovery',
            subtype: 'easter_egg'
        },
        {
            id: 'sneaker_boxes',
            name: 'Pila Scatole Sneaker',
            x: 80, y: 820, width: 100, height: 120,
            walkX: 180, walkY: 900,
            type: 'discovery',
            subtype: 'rare'
        },
        {
            id: 'door_exit',
            name: 'Porta di uscita',
            x: 900, y: 200, width: 100, height: 350,
            walkX: 860, walkY: 480,
            type: 'room_change',
            message: 'Esci nel corridoio centrale...',
            payload: {
                targetRoom: 'corridor'
            }
        }
    ],
    
    corridor: [
        {
            id: 'door_bedroom',
            name: 'Porta Camera',
            x: 110, y: 440, width: 120, height: 260,
            walkX: 170, walkY: 720,
            type: 'room_change',
            message: 'Stai entrando nella Camera da Letto...',
            payload: {
                targetRoom: 'bedroom'
            }
        },
        {
            id: 'door_livingroom',
            name: 'Porta Soggiorno',
            x: 275, y: 360, width: 120, height: 260,
            walkX: 335, walkY: 640,
            type: 'room_change',
            message: 'Stai entrando in Soggiorno...',
            payload: {
                targetRoom: 'livingroom'
            }
        },
        {
            id: 'door_kitchen',
            name: 'Porta Cucina',
            x: 440, y: 300, width: 110, height: 250,
            walkX: 495, walkY: 570,
            type: 'room_change',
            message: 'Stai entrando in Cucina...',
            payload: {
                targetRoom: 'kitchen'
            }
        },
        {
            id: 'door_plantroom',
            name: 'Porta Plant Room',
            x: 590, y: 240, width: 110, height: 240,
            walkX: 645, walkY: 500,
            type: 'room_change',
            message: 'Stai entrando nella Plant Room...',
            payload: {
                targetRoom: 'plantroom'
            }
        },
        {
            id: 'door_bathroom',
            name: 'Porta Bagno',
            x: 710, y: 220, width: 100, height: 220,
            walkX: 760, walkY: 460,
            type: 'room_change',
            message: 'Stai entrando in Bagno...',
            payload: {
                targetRoom: 'bathroom'
            }
        }
    ],
    
    livingroom: [
        {
            id: 'sofa',
            name: 'Divano in velluto',
            x: 500, y: 370, width: 400, height: 350,
            walkX: 700, walkY: 720,
            type: 'discovery'
        },
        {
            id: 'skateboard',
            name: 'Skateboard Deck',
            x: 15, y: 540, width: 90, height: 200,
            walkX: 100, walkY: 650,
            type: 'product',
            message: 'Uno splendido Skateboard professionale con grafica Tokyo Drift targato Rollz Europe!',
            payload: {
                product: PRODUCTS.skateboard
            }
        },
        {
            id: 'bags',
            name: 'Borsa da palestra',
            x: 670, y: 780, width: 120, height: 90,
            walkX: 730, walkY: 870,
            type: 'product',
            message: 'Nella borsa trovi dell\'attrezzatura sportiva e... un Grinder Metallico Rollz CNC ultra-professionale!',
            payload: {
                product: PRODUCTS.grinder
            }
        },
        {
            id: 'tv',
            name: 'Televisione CRT',
            x: 210, y: 390, width: 210, height: 200,
            walkX: 315, walkY: 590,
            type: 'discovery',
            subtype: 'easter_egg'
        },
        {
            id: 'console',
            name: 'Console 16-Bit',
            x: 300, y: 570, width: 120, height: 80,
            walkX: 360, walkY: 650,
            type: 'discovery',
            subtype: 'easter_egg'
        },
        {
            id: 'bookcase',
            name: 'Libreria manga',
            x: 440, y: 280, width: 170, height: 260,
            walkX: 525, walkY: 540,
            type: 'discovery'
        },
        {
            id: 'jackets',
            name: 'Giacche appese',
            x: 80, y: 360, width: 140, height: 340,
            walkX: 150, walkY: 700,
            type: 'discovery'
        },
        {
            id: 'table',
            name: 'Tavolino da fumo',
            x: 400, y: 600, width: 320, height: 220,
            walkX: 560, walkY: 820,
            type: 'discovery'
        },
        {
            id: 'poster',
            name: 'Poster Anime',
            x: 630, y: 110, width: 330, height: 280,
            walkX: 800, walkY: 450,
            type: 'discovery'
        },
        {
            id: 'sticker_wall',
            name: 'Muro di Sticker custom',
            x: 720, y: 120, width: 150, height: 150,
            walkX: 795, walkY: 420,
            type: 'discovery',
            subtype: 'common'
        },
        {
            id: 'console_table',
            name: 'Tavolino della Console',
            x: 280, y: 550, width: 150, height: 110,
            walkX: 350, walkY: 670,
            type: 'discovery',
            subtype: 'rare'
        },
        {
            id: 'door_bedroom',
            name: 'Porta per Camera',
            x: 15, y: 200, width: 80, height: 180,
            walkX: 100, walkY: 380,
            type: 'room_change',
            message: 'Torni nel corridoio...',
            payload: {
                targetRoom: 'corridor'
            }
        },
        {
            id: 'door_kitchen',
            name: 'Porta per Cucina',
            x: 930, y: 400, width: 70, height: 180,
            walkX: 900, walkY: 580,
            type: 'room_change',
            message: 'Torni nel corridoio...',
            payload: {
                targetRoom: 'corridor'
            }
        },
        {
            id: 'door_plantroom',
            name: 'Porta Serrata',
            x: 420, y: 750, width: 120, height: 100,
            walkX: 480, walkY: 800,
            type: 'room_change',
            message: 'Torni nel corridoio...',
            payload: {
                targetRoom: 'corridor'
            }
        },
        {
            id: 'door_bathroom',
            name: 'Porta del Bagno',
            x: 930, y: 150, width: 70, height: 180,
            walkX: 900, walkY: 330,
            type: 'room_change',
            message: 'Torni nel corridoio...',
            payload: {
                targetRoom: 'corridor'
            }
        }
    ],
    
    kitchen: [
        {
            id: 'fridge',
            name: 'Frigorifero neon',
            x: 610, y: 310, width: 350, height: 490,
            walkX: 620, walkY: 800,
            type: 'fixed_fridge',
            message: 'Apri il frigo... una luce verde neon ti acceca! Puoi accedere agli Edibles, tra cui Gummies THC e Space Cookies!'
        },
        {
            id: 'pantry',
            name: 'Dispensa snack',
            x: 640, y: 30, width: 250, height: 300,
            walkX: 680, walkY: 350,
            type: 'product',
            message: 'Rovistando in dispensa trovi una scatola di Space Cookies THC Rollz Double Chocolate golosissimi!',
            payload: {
                product: PRODUCTS.cookies
            }
        },
        {
            id: 'snack_boxes',
            name: 'Scatole di cereali',
            x: 20, y: 320, width: 250, height: 220,
            walkX: 145, walkY: 540,
            type: 'discovery'
        },
        {
            id: 'table',
            name: 'Tavolo cucina',
            x: 10, y: 320, width: 440, height: 420,
            walkX: 230, walkY: 740,
            type: 'discovery'
        },
        {
            id: 'drawers',
            name: 'Cassetti posate',
            x: 125, y: 510, width: 120, height: 200,
            walkX: 185, walkY: 710,
            type: 'discovery'
        },
        {
            id: 'shopping_bags',
            name: 'Buste della spesa',
            x: 280, y: 550, width: 170, height: 220,
            walkX: 365, walkY: 770,
            type: 'discovery'
        },
        {
            id: 'door_living',
            name: 'Porta del Soggiorno',
            x: 10, y: 100, width: 80, height: 180,
            walkX: 90, walkY: 280,
            type: 'room_change',
            message: 'Torni nel corridoio...',
            payload: {
                targetRoom: 'corridor'
            }
        }
    ],
    
    plantroom: [
        {
            id: 'plants',
            name: 'Piante coltivate',
            x: 10, y: 100, width: 340, height: 680,
            walkX: 350, walkY: 650,
            type: 'fixed_plants',
            message: 'Che profumo! Sotto le lampade UV viola crescono rigogliose cime di Cannabis Light Flower "Neon Kush". Sblocchi l\'accesso al barattolo di Flower.'
        },
        {
            id: 'jars',
            name: 'Barattoli di resina',
            x: 350, y: 260, width: 220, height: 300,
            walkX: 460, walkY: 560,
            type: 'product',
            message: 'Barattoli ermetici in vetro contenenti panetti di Hashish Premium Rollz Dry Sift profumati.',
            payload: {
                product: PRODUCTS.hash
            }
        },
        {
            id: 'boxes',
            name: 'Scatole Pre-Roll',
            x: 580, y: 220, width: 180, height: 350,
            walkX: 670, walkY: 570,
            type: 'product',
            message: 'Scatole di metallo Rollz contenenti comodi e sigillati Pre-Roll Joint da 3 pezzi ciascuna.',
            payload: {
                product: PRODUCTS.joint
            }
        },
        {
            id: 'cabinets',
            name: 'Armadi fertilizzanti',
            x: 770, y: 250, width: 210, height: 480,
            walkX: 780, walkY: 730,
            type: 'discovery'
        },
        {
            id: 'drawers',
            name: 'Tavolo da laboratorio',
            x: 330, y: 620, width: 470, height: 360,
            walkX: 565, walkY: 850,
            type: 'discovery'
        },
        {
            id: 'door_living',
            name: 'Scala di risalita',
            x: 920, y: 250, width: 80, height: 350,
            walkX: 900, walkY: 600,
            type: 'room_change',
            message: 'Torni nel corridoio...',
            payload: {
                targetRoom: 'corridor'
            }
        }
    ],
    
    bathroom: [
        {
            id: 'toilet',
            name: 'Il Water',
            x: 250, y: 400, width: 200, height: 300,
            walkX: 350, walkY: 700,
            type: 'checkout_trigger',
            message: ''
        },
        {
            id: 'mirror',
            name: 'Specchio',
            x: 680, y: 150, width: 140, height: 250,
            walkX: 750, walkY: 450,
            type: 'discovery'
        },
        {
            id: 'sink',
            name: 'Lavandino',
            x: 650, y: 450, width: 200, height: 250,
            walkX: 750, walkY: 700,
            type: 'discovery'
        },
        {
            id: 'cabinet',
            name: 'Armadietto farmaci',
            x: 880, y: 250, width: 100, height: 250,
            walkX: 870, walkY: 500,
            type: 'discovery'
        },
        {
            id: 'window',
            name: 'Finestra bagnata',
            x: 100, y: 100, width: 200, height: 200,
            walkX: 200, walkY: 400,
            type: 'discovery'
        },
        {
            id: 'door_living',
            name: 'Porta di uscita',
            x: 450, y: 850, width: 100, height: 100,
            walkX: 500, walkY: 820,
            type: 'room_change',
            message: 'Torni nel corridoio...',
            payload: {
                targetRoom: 'corridor'
            }
        }
    ]
};
