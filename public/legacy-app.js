const games=[{"id": "BG001", "name": "28 DAYS", "players": "2 - 6", "lo": 2, "hi": 6}, {"id": "BG002", "name": "7 WONDER 7 สิ่งมหัศจรรย์", "players": "2 - 7", "lo": 2, "hi": 7}, {"id": "BG003", "name": "7 WONDER DUAL 7 สิ่งมหัศจรรย์ ดวล", "players": "2", "lo": 2, "hi": 2}, {"id": "BG004", "name": "เกมเศรษฐี DORAEMON", "players": "3 - 6", "lo": 3, "hi": 6}, {"id": "BG005", "name": "คำต้องห้าม", "players": "2 - 6", "lo": 2, "hi": 6}, {"id": "BG006", "name": "คำต้องห้ามหมวดปาร์ตี้ 18+", "players": "2 - 6", "lo": 2, "hi": 6}, {"id": "BG007", "name": "ผีถ้วยแก้ว", "players": "5 - 9", "lo": 5, "hi": 9}, {"id": "BG008", "name": "มอนเตอร์อีทเตอร์", "players": "2 - 5", "lo": 2, "hi": 5}, {"id": "BG009", "name": "วัตถุปิ้งย่าง BARBECUBES", "players": "2 - 6", "lo": 2, "hi": 6}, {"id": "BG010", "name": "วัตถุไวไฟ TINDERBLOX", "players": "2 - 6", "lo": 2, "hi": 6}, {"id": "BG011", "name": "วัตถุไวไฟ TINDERBLOX (กลางคืน)", "players": "2 - 6", "lo": 2, "hi": 6}, {"id": "BG012", "name": "สปิริต แด๊ก!", "players": "4 - 8", "lo": 4, "hi": 8}, {"id": "BG013", "name": "ABRACA...WHAT? คาถา...อะไรนะ?", "players": "2 - 5", "lo": 2, "hi": 5}, {"id": "BG014", "name": "AI SPACE PUZZLE AI ไขปริศนา อวกาศ", "players": "2 - 5", "lo": 2, "hi": 5}, {"id": "BG015", "name": "AMON AMARTH : the great heathen army", "players": "2 - 4", "lo": 2, "hi": 4}, {"id": "BG016", "name": "ARKHAM HORROR the card game อาถรรพ์แห่งอาร์คัม เดอะ การ์ดเกม", "players": "1 - 4", "lo": 1, "hi": 4}, {"id": "BG017", "name": "ARK NOVA นาวาสรรพสัตว์", "players": "1 - 4", "lo": 1, "hi": 4, "type": "กลยุทธ์", "level": "ยาก", "desc": "วางแผนสร้างสวนสัตว์ จัดการทรัพยากรและสนับสนุนการอนุรักษ์", "cover": "data:image/webp;base64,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", "minutes": 150, "time": "90–150"}, {"id": "BG018", "name": "ARK NOVA: MARINE WORLD นาวาสรรพสัตว์ อาณาจักรใต้สมุทร", "players": "1 - 4", "lo": 1, "hi": 4}, {"id": "BG019", "name": "AVALON", "players": "5 - 10", "lo": 5, "hi": 10, "type": "จับโกหก", "level": "กลาง", "desc": "แบ่งฝ่ายลับ เลือกทีมออกภารกิจ และสังเกตว่าใครกำลังบ่อนทำลายภารกิจ", "cover": "data:image/webp;base64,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", "minutes": 30, "time": "30"}, {"id": "BG020", "name": "AZUL อาซูล", "players": "2 - 4", "lo": 2, "hi": 4, "type": "กลยุทธ์", "level": "ง่าย", "desc": "เลือกกระเบื้องสีมาจัดลวดลายบนกระดานเพื่อสะสมคะแนน", "cover": "data:image/webp;base64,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", "minutes": 45, "time": "30–45"}, {"id": "BG021", "name": "BANG! THE DICE GAME", "players": "3 - 8", "lo": 3, "hi": 8}, {"id": "BG022", "name": "BEE GATHERING PEARLS", "players": "2+", "lo": 2, "hi": 999}, {"id": "BG023", "name": "Betakkuma's FART & FURIUOS ตดทะลุนรก", "players": "2 - 8", "lo": 2, "hi": 8}, {"id": "BG024", "name": "BIG GAME BINGO", "players": "2+", "lo": 2, "hi": 999}, {"id": "BG025", "name": "BLACK STORIES เรื่องสยองสองบรรทัด ปฐมบท", "players": "2+", "lo": 2, "hi": 999}, {"id": "BG026", "name": "BLACK STORIES EPIC FAIL เรื่องสยองสองบรรทัด ภาค สุดพัง", "players": "2+", "lo": 2, "hi": 999}, {"id": "BG027", "name": "BOMB BUSTER บอมบ์ บัสเตอร์", "players": "2 - 5", "lo": 2, "hi": 5}, {"id": "BG028", "name": "BRASS: BERMINGHAM", "players": "2 - 4", "lo": 2, "hi": 4}, {"id": "BG029", "name": "BREAD & BEER ขนมปัง & ถังเบียร์", "players": "2", "lo": 2, "hi": 2}, {"id": "BG030", "name": "BRICK LIKE THIS! บริค ไลก์ ดิส", "players": "2 - 8", "lo": 2, "hi": 8}, {"id": "BG031", "name": "Bristol 1350", "players": "1 - 9", "lo": 1, "hi": 9}, {"id": "BG032", "name": "BUILDER OF BABEL", "players": "2 - 5", "lo": 2, "hi": 5}, {"id": "BG033", "name": "CALICO คาลิโก้", "players": "1 - 4", "lo": 1, "hi": 4, "type": "กลยุทธ์", "level": "กลาง", "desc": "จัดชิ้นผ้าตามสีและลวดลายเพื่อทำเงื่อนไขคะแนน"}, {"id": "BG034", "name": "CAMEL UP คาเมลอัพ", "players": "3 - 8", "lo": 3, "hi": 8, "type": "ปาร์ตี้", "level": "ง่าย", "desc": "ทายผลการแข่งขันอูฐและเลือกจังหวะเดิมพันเพื่อสะสมเงิน"}, {"id": "BG035", "name": "CANVAS แคนวาส", "players": "1 - 5", "lo": 1, "hi": 5}, {"id": "BG036", "name": "CAPTAIN FLIP พลิกชะตาล่าสมบัติ", "players": "2 - 5", "lo": 2, "hi": 5}, {"id": "BG037", "name": "CARTOGRAPHERS นักเขียนแผนที่แห่งนาลอส", "players": "1 - 100", "lo": 1, "hi": 100}, {"id": "BG038", "name": "CASCADIA คาสคาเดีย", "players": "1 - 4", "lo": 1, "hi": 4, "type": "กลยุทธ์", "level": "ง่าย", "desc": "จัดแผ่นภูมิประเทศและสัตว์ให้ตรงรูปแบบการให้คะแนน"}, {"id": "BG039", "name": "CASH 'n GUNS อย่าซ่ากับปืน", "players": "4 - 8", "lo": 4, "hi": 8}, {"id": "BG040", "name": "CATAN คาทาน", "players": "3 - 4", "lo": 3, "hi": 4, "type": "กลยุทธ์", "level": "กลาง", "desc": "สะสมและแลกเปลี่ยนทรัพยากรเพื่อสร้างถนนและเมือง แข่งขันสะสมคะแนนชัยชนะ", "cover": "data:image/webp;base64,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", "banner": "data:image/webp;base64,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", "minutes": 120, "time": "60–120", "setup": "จัดกระดานตามคู่มือ วางหมู่บ้านและถนนเริ่มต้นของผู้เล่น", "rules": "ทอยลูกเต๋าเพื่อรับทรัพยากร แลกเปลี่ยนและสร้างถนน หมู่บ้าน หรือเมือง", "win": "สะสม 10 คะแนนชัยชนะในตาของตนเอง"}, {"id": "BG041", "name": "CATAN EXTENSION คาทาน ส่วนเสริม", "players": "5 - 6", "lo": 5, "hi": 6}, {"id": "BG042", "name": "CATAN JUNIOR คาทาน จูเนียร์", "players": "2 - 4", "lo": 2, "hi": 4}, {"id": "BG043", "name": "CAT IN THE BOX เหมียวอินเดอะบ๊อกซ์", "players": "2 - 5", "lo": 2, "hi": 5}, {"id": "BG044", "name": "CAT LADY คุณนายแมวเหมียว", "players": "2 - 4", "lo": 2, "hi": 4}, {"id": "BG045", "name": "CATLOSSEUM ศึกประชันพลังเหมียวง่าว", "players": "3 - 5", "lo": 3, "hi": 5}, {"id": "BG046", "name": "Cats Catch Mice", "players": "2 - 4", "lo": 2, "hi": 4}, {"id": "BG047", "name": "CELESTIA เซเลสเทีย", "players": "2 - 6", "lo": 2, "hi": 6}, {"id": "BG048", "name": "CHEESE THIEF ชีสหนูอยู่ไหน", "players": "4 - 8", "lo": 4, "hi": 8}, {"id": "BG049", "name": "CHOMP ไดโนงั่ม", "players": "1 - 4", "lo": 1, "hi": 4}, {"id": "BG050", "name": "CODENAMES โค้ดเนมส์ THAILAND EDITION", "players": "2 - 8+", "lo": 2, "hi": 8}, {"id": "BG051", "name": "COFFEE RUSH กาแฟด่วน ป่วนคาเฟ่", "players": "2 - 4", "lo": 2, "hi": 4}, {"id": "BG052", "name": "COFFEE RUSH: PIECE OF CAKE กาแฟด่วน ป่วนคาเฟ่ รับเค้กสักชิ้นไหมคะ", "players": "2 - 4", "lo": 2, "hi": 4}, {"id": "BG053", "name": "COUP คูป", "players": "2 - 10", "lo": 2, "hi": 10}, {"id": "BG054", "name": "COUP โค่นอำนาจ THAILAND EDITION", "players": "2 - 6", "lo": 2, "hi": 6, "type": "จับโกหก", "level": "กลาง", "desc": "ใช้หรือแอบอ้างความสามารถตัวละครเพื่อกำจัดอิทธิพลของคู่แข่ง"}, {"id": "BG055", "name": "COURTISANS สภาฐานันดร", "players": "2 - 5", "lo": 2, "hi": 5}, {"id": "BG056", "name": "Crazy Flip Card Game", "players": "1 - 4", "lo": 1, "hi": 4}, {"id": "BG057", "name": "CRITTER KITCHEN ครับป่วนก๊วนสรรพสัตว์", "players": "1 - 5", "lo": 1, "hi": 5}, {"id": "BG058", "name": "CROAK! อ๊บอ๊บ", "players": "2 - 4", "lo": 2, "hi": 4}, {"id": "BG059", "name": "CROSSING ครอสซิ่ง", "players": "2 - 6", "lo": 2, "hi": 6}, {"id": "BG060", "name": "CS FILES แฟ้มคดีปริศนา", "players": "4 - 12", "lo": 4, "hi": 12}, {"id": "BG061", "name": "CU BIRDS คิวเบิร์ด", "players": "2 - 5", "lo": 2, "hi": 5}, {"id": "BG062", "name": "DAVINCI", "players": "2 - 4", "lo": 2, "hi": 4}, {"id": "BG063", "name": "DEAD BY DAYLIGHT", "players": "3 - 5", "lo": 3, "hi": 5}, {"id": "BG064", "name": "DEAD LAST", "players": "6 - 12", "lo": 6, "hi": 12}, {"id": "BG065", "name": "DEEP DIVE เพนกวินจอม ดำดิ่ง", "players": "1 - 6", "lo": 1, "hi": 6}, {"id": "BG066", "name": "de ja vu?! เดจาวู", "players": "2 - 6", "lo": 2, "hi": 6}, {"id": "BG067", "name": "DEKALKO ดีคาลโก้", "players": "3 - 6", "lo": 3, "hi": 6}, {"id": "BG068", "name": "Detective Party", "players": "2 - 4", "lo": 2, "hi": 4}, {"id": "BG069", "name": "DICE AGE: THE HUNT นักล่ายุคหิน", "players": "2 - 4", "lo": 2, "hi": 4}, {"id": "BG070", "name": "DiXit", "players": "3 - 6", "lo": 3, "hi": 6, "type": "ปาร์ตี้", "level": "ง่าย", "desc": "ใบ้ภาพด้วยคำหรือเรื่องราว แล้วทายว่าภาพใดเป็นของผู้เล่า"}, {"id": "BG071", "name": "DiXit Quest", "players": "3 - 6", "lo": 3, "hi": 6}, {"id": "BG072", "name": "DUMB WAYS to DIE CARD GAME", "players": "2 - 5", "lo": 2, "hi": 5}, {"id": "BG073", "name": "DUNGEON AND DRAGONS: ESSENTIALS KIT", "players": "2 - 6", "lo": 2, "hi": 6}, {"id": "BG074", "name": "DYING MESSAGE เบาะแสมรณะ", "players": "4 - 30", "lo": 4, "hi": 30}, {"id": "BG075", "name": "Emerge", "players": "2 - 4", "lo": 2, "hi": 4}, {"id": "BG076", "name": "ESCAPE ROOM THE GAME", "players": "3 - 5", "lo": 3, "hi": 5}, {"id": "BG077", "name": "EXPLODING KITTENS เหมียวระเบิด", "players": "2 - 5", "lo": 2, "hi": 5, "type": "ปาร์ตี้", "level": "ง่าย", "desc": "จั่วการ์ดและใช้ความสามารถเพื่อหลีกเลี่ยงแมวระเบิดและอยู่รอดเป็นคนสุดท้าย"}, {"id": "BG078", "name": "EXPLODING KITTENS NSFW EDITION เหมียวระเบิด", "players": "2 - 5", "lo": 2, "hi": 5}, {"id": "BG079", "name": "EXPLODING KITTENS PARTY PACK เหมียวระเบิด", "players": "2 - 10", "lo": 2, "hi": 10}, {"id": "BG080", "name": "FAIRY TILE", "players": "2 - 4", "lo": 2, "hi": 4}, {"id": "BG081", "name": "FLAMECRAFT เฟลมคราฟต์", "players": "1 - 5", "lo": 1, "hi": 5}, {"id": "BG082", "name": "FLIP 7 พลิก 7 การ์ดไม่ซ้ำทำให้ได้", "players": "3+", "lo": 3, "hi": 999}, {"id": "BG083", "name": "FOR SALE บ้านนี้ขาย!", "players": "3 - 6", "lo": 3, "hi": 6}, {"id": "BG084", "name": "GARDENER", "players": "2 - 4", "lo": 2, "hi": 4}, {"id": "BG085", "name": "GENCHARI BANCHO", "players": "2 - 4", "lo": 2, "hi": 4}, {"id": "BG086", "name": "GIZMOS มหัศจรรย์แห่งกลไก", "players": "2 - 4", "lo": 2, "hi": 4}, {"id": "BG087", "name": "GLUTTONOUS TURTLES", "players": "4", "lo": 4, "hi": 4}, {"id": "BG088", "name": "HANABI ฮานาบิ", "players": "2 - 5", "lo": 2, "hi": 5, "type": "ร่วมมือ", "level": "กลาง", "desc": "ให้คำใบ้เพื่อนเพื่อร่วมกันเรียงการ์ดดอกไม้ไฟ โดยมองไม่เห็นการ์ดของตัวเอง"}, {"id": "BG089", "name": "HEAVEN & ALE เฮฟเว่น & เอล", "players": "2 - 4", "lo": 2, "hi": 4}, {"id": "BG090", "name": "HEAVEN & ALE Kegs & Move เฮฟเว่น & เอล ภาคเสริม", "players": "2 - 4", "lo": 2, "hi": 4}, {"id": "BG091", "name": "HERE TO SLAY มอนส์ข้าใครอย่าแตะ", "players": "2 - 6", "lo": 2, "hi": 6}, {"id": "BG092", "name": "HERE TO SLAY expansion WARRIORS & DRUIDS มอนส์ข้าใครอย่าแตะ ส่วนเสริม นักรบและฤาษี", "players": "2 - 6", "lo": 2, "hi": 6}, {"id": "BG093", "name": "HeY, That's my FisH!", "players": "2 - 4", "lo": 2, "hi": 4}, {"id": "BG094", "name": "HOLLYWOODS 1947", "players": "1 - 9", "lo": 1, "hi": 9}, {"id": "BG095", "name": "HUES AND CUES สีสันบันเทิง", "players": "3 - 10", "lo": 3, "hi": 10}, {"id": "BG096", "name": "I'M NOT A ROBOT", "players": "3 - 8", "lo": 3, "hi": 8}, {"id": "BG097", "name": "IMPERIAL MINERS สมาพันธ์สำรวจใต้พิภพ", "players": "1 - 5", "lo": 1, "hi": 5}, {"id": "BG098", "name": "I'M THE BOSS! อย่าซ่ากับบอส", "players": "3 - 6", "lo": 3, "hi": 6}, {"id": "BG099", "name": "INCAN GOLD ล่าสมบัติอินคา ตะลุยวิหารโบราณมรณะ", "players": "3 - 8", "lo": 3, "hi": 8}, {"id": "BG100", "name": "INSIDER ดำ", "players": "4 - 8", "lo": 4, "hi": 8}, {"id": "BG101", "name": "INSIDER แดง", "players": "4 - 8", "lo": 4, "hi": 8}, {"id": "BG102", "name": "IN THE FOOTSTEPS OF DARWIN ตามรอยดาร์วิน", "players": "2 - 5", "lo": 2, "hi": 5}, {"id": "BG103", "name": "ITO อิโตะ", "players": "2 - 10", "lo": 2, "hi": 10}, {"id": "BG104", "name": "JOKING HAZARD มุกตลก ฮาศาสตร์", "players": "3 - 10", "lo": 3, "hi": 10}, {"id": "BG105", "name": "KAKER LAKEN POKER แมลงสาบหน้าตาย", "players": "2 - 6", "lo": 2, "hi": 6}, {"id": "BG106", "name": "KONGKANG คองแคง", "players": "3 - 6", "lo": 3, "hi": 6}, {"id": "BG107", "name": "KYOTO NO NEKO น้องเหมียวเที่ยวเกียวโต", "players": "2 - 4", "lo": 2, "hi": 4}, {"id": "BG108", "name": "LAS VEGAS", "players": "2 - 5", "lo": 2, "hi": 5}, {"id": "BG109", "name": "LET'S HIT EACH OTHER WITH FAKE SWORDS", "players": "3 - 6", "lo": 3, "hi": 6}, {"id": "BG110", "name": "Looterz", "players": "2 - 6", "lo": 2, "hi": 6}, {"id": "BG111", "name": "LOTTO ล้อตโต้", "players": "3 - 6", "lo": 3, "hi": 6}, {"id": "BG112", "name": "LUNA CAPITAL จันทรามหานคร", "players": "1 - 4", "lo": 1, "hi": 4}, {"id": "BG113", "name": "MANSION OF MADNESS คฤหาสน์วิปลาส", "players": "1 - 5", "lo": 1, "hi": 5}, {"id": "BG114", "name": "MANSION OF MADNESS BEYOND the THRESHOLD คฤหาสน์วิปลาส ภาคเสริม ไขประตูสู่วิวรณ์", "players": "1 -5", "lo": 1, "hi": 5}, {"id": "BG115", "name": "MANSION OF MADNESS SANCTUM of TWILIGHT คฤหาสน์วิปลาส ภาคเสริม วิหารแห่งสนธยา", "players": "1 - 5", "lo": 1, "hi": 5}, {"id": "BG116", "name": "MANSION OF MADNESS STREETS of ARKHAM คฤหาสน์วิปลาส ภาคเสริม ถนนลี้ลับแห่งอาร์คัม", "players": "1 - 5", "lo": 1, "hi": 5}, {"id": "BG117", "name": "MARIPOSAS ผีเสื้อจักรพรรดิ", "players": "2 - 5", "lo": 2, "hi": 5}, {"id": "BG118", "name": "MARRAKECH มาร์ราเกช", "players": "2 - 4", "lo": 2, "hi": 4}, {"id": "BG119", "name": "MARVEL UNITED มาร์เวล ยูไนเต็ด", "players": "1 - 4", "lo": 1, "hi": 4}, {"id": "BG120", "name": "MAUI เมาวี", "players": "2 - 4", "lo": 2, "hi": 4}, {"id": "BG121", "name": "MONKEY PALACE วิหารแห่งวานร", "players": "2 - 4", "lo": 2, "hi": 4}, {"id": "BG122", "name": "MONOLYTH ศิลาพยากรณ์", "players": "1 - 4", "lo": 1, "hi": 4}, {"id": "BG123", "name": "MOUTAIN GOATS เขาม้วนป่วนภูภา", "players": "2 - 4", "lo": 2, "hi": 4}, {"id": "BG124", "name": "MURDLE เกมใครฆ่า", "players": "2+", "lo": 2, "hi": 999}, {"id": "BG125", "name": "MY CELIA เกมกลยุทธ์ เพาะเห็ด", "players": "1 - 4", "lo": 1, "hi": 4}, {"id": "BG126", "name": "NEKOJIMA เนโกะชิม่า", "players": "1 - 5", "lo": 1, "hi": 5}, {"id": "BG127", "name": "NEMESIS เนเมซิส", "players": "1 - 5", "lo": 1, "hi": 5}, {"id": "BG128", "name": "NOCTURNE ราตรีต้องมนตร์", "players": "1 - 4", "lo": 1, "hi": 4}, {"id": "BG129", "name": "NUCLEUM นิวเคลียม", "players": "1 - 4", "lo": 1, "hi": 4}, {"id": "BG130", "name": "NYAKUZA เหมียวซ่า ค้าซีฟูด", "players": "2 - 4", "lo": 2, "hi": 4}, {"id": "BG131", "name": "ORDER", "players": "3 - 8", "lo": 3, "hi": 8}, {"id": "BG132", "name": "ORIFLAMME ออริเฟลม", "players": "3 - 5", "lo": 3, "hi": 5}, {"id": "BG133", "name": "PANDEMIC โรคระบาด", "players": "2 - 4", "lo": 2, "hi": 4, "type": "ร่วมมือ", "level": "กลาง", "desc": "ร่วมมือกันควบคุมโรคระบาดและค้นหาวิธีรักษาก่อนสถานการณ์เกินควบคุม"}, {"id": "BG134", "name": "PARANORMAL DETECTIVES นักสืบวิญญาณ", "players": "2 - 6", "lo": 2, "hi": 6}, {"id": "BG135", "name": "PATCHWORK เย็บปักถักร้อย", "players": "2", "lo": 2, "hi": 2, "type": "กลยุทธ์", "level": "ง่าย", "desc": "ผู้เล่นสองคนเลือกชิ้นผ้ามาต่อบนกระดานและบริหารเวลาและกระดุม"}, {"id": "BG136", "name": "PENGUIN PARTY", "players": "2 - 6", "lo": 2, "hi": 6}, {"id": "BG137", "name": "Pick-a-Dog", "players": "1 - 5", "lo": 1, "hi": 5}, {"id": "BG138", "name": "POLICE & THIEF", "players": "1", "lo": 1, "hi": 1}, {"id": "BG139", "name": "PRIVATEER", "players": "2 - 6", "lo": 2, "hi": 6}, {"id": "BG140", "name": "PUBG BATTLEGROUNDS THE BOARD GAME", "players": "1 - 8", "lo": 1, "hi": 8}, {"id": "BG141", "name": "QUEST MASTER", "players": "2 - 6", "lo": 2, "hi": 6}, {"id": "BG142", "name": "QUEST MASTER ภาคเสริมกล่องแดง", "players": "2 - 6", "lo": 2, "hi": 6}, {"id": "BG143", "name": "REEF", "players": "2 - 4", "lo": 2, "hi": 4}, {"id": "BG144", "name": "RICH GAME", "players": "2 - 6", "lo": 2, "hi": 6}, {"id": "BG145", "name": "Room 25: Ultimate 25 ห้อง อัลติเมท", "players": "1 - 8", "lo": 1, "hi": 8}, {"id": "BG146", "name": "Room 25: VIP 25 ห้อง VIP", "players": "1 - 8", "lo": 1, "hi": 8}, {"id": "BG147", "name": "ROOT เกมชิงอธิปไตย สู่อำนาจและความชอบธรรม", "players": "2 - 4", "lo": 2, "hi": 4}, {"id": "BG148", "name": "Rumble Nation", "players": "2 - 4", "lo": 2, "hi": 4}, {"id": "BG149", "name": "Rummikub", "players": "2 - 4", "lo": 2, "hi": 4}, {"id": "BG150", "name": "SALEM 1692 ซาเลม 1692 ล่าแม่มด", "players": "4 - 12", "lo": 4, "hi": 12}, {"id": "BG151", "name": "SECRET HITLER", "players": "5 - 10", "lo": 5, "hi": 10, "type": "จับโกหก", "level": "กลาง", "desc": "ผู้เล่นมีฝ่ายลับและลงคะแนนเลือกผู้นำเพื่อผ่านนโยบายตามเป้าหมายของฝ่าย"}, {"id": "BG152", "name": "SHADOW HOUSE MASQUERADE ใครฆ่า เคานต์? คฤหาสน์เงา", "players": "3 - 8", "lo": 3, "hi": 8}, {"id": "BG153", "name": "SHERIFF OF NOTHINGHAM ผู้ตรวจการแห่งน็อตติงแฮม", "players": "3 - 6", "lo": 3, "hi": 6}, {"id": "BG154", "name": "SIDE EFFECTS", "players": "2 - 8", "lo": 2, "hi": 8}, {"id": "BG155", "name": "SKULL COWBOYS", "players": "3 - 6", "lo": 3, "hi": 6}, {"id": "BG156", "name": "SKULLS OF SEDLEC กะโหลกแห่งเซ็ดเล็คซ์ TH", "players": "2 - 3", "lo": 2, "hi": 3}, {"id": "BG157", "name": "SLOT MACHINE", "players": "2 - 5", "lo": 2, "hi": 5}, {"id": "BG158", "name": "SORCERER", "players": "2 - 4", "lo": 2, "hi": 4}, {"id": "BG159", "name": "SOUNDS FISHY เรื่องนี้กลิ่นตุๆ", "players": "4 - 10", "lo": 4, "hi": 10}, {"id": "BG160", "name": "SPICY", "players": "2 - 6", "lo": 2, "hi": 6}, {"id": "BG161", "name": "Splendor เกมค้าเพชร", "players": "2 - 4", "lo": 2, "hi": 4, "type": "กลยุทธ์", "level": "ง่าย", "desc": "เก็บอัญมณีเพื่อซื้อการ์ดพัฒนา สร้างส่วนลดและสะสมคะแนน"}, {"id": "BG162", "name": "SPLENDOR: CITIES of SPLENDOR Expansion เกมค้าเพชรมหานคร", "players": "2 - 4", "lo": 2, "hi": 4}, {"id": "BG163", "name": "SPYFALL 2", "players": "3 - 12", "lo": 3, "hi": 12}, {"id": "BG164", "name": "S.T.A.L.K.E.R", "players": "1 - 4", "lo": 1, "hi": 4}, {"id": "BG165", "name": "STEW สตูว์", "players": "2 - 4", "lo": 2, "hi": 4}, {"id": "BG166", "name": "SURVIVE ภาค โอ้ มาย!", "players": "2 - 6", "lo": 2, "hi": 6}, {"id": "BG167", "name": "SURVIVE THE ISLAND หลบหนีข้ามมหาสมุทร", "players": "2 - 4", "lo": 2, "hi": 4}, {"id": "BG168", "name": "SUSHI GO PARTY!", "players": "2 - 8", "lo": 2, "hi": 8, "type": "ปาร์ตี้", "level": "ง่าย", "desc": "เลือกการ์ดอาหารและส่งต่อมือการ์ดเพื่อสร้างชุดที่ให้คะแนนสูง"}, {"id": "BG169", "name": "Tanpan นักสืบกางเกงใน", "players": "3 - 6", "lo": 3, "hi": 6}, {"id": "BG170", "name": "TEAM 3", "players": "3 - 6", "lo": 3, "hi": 6}, {"id": "BG171", "name": "TEXAS HOLD IT", "players": "2 - 6", "lo": 2, "hi": 6}, {"id": "BG172", "name": "THE BLOODY INN", "players": "1 - 4", "lo": 1, "hi": 4}, {"id": "BG173", "name": "THE MIND", "players": "2 - 4", "lo": 2, "hi": 4, "type": "ร่วมมือ", "level": "ง่าย", "desc": "ร่วมกันลงการ์ดตัวเลขจากน้อยไปมากโดยไม่บอกตัวเลขในมือ"}, {"id": "BG174", "name": "THE NIGHT CAGE ฝ่าวงกตมรณะ", "players": "1 - 5", "lo": 1, "hi": 5}, {"id": "BG175", "name": "The strategy game for the whole family", "players": "2 - 4", "lo": 2, "hi": 4}, {"id": "BG176", "name": "THE VALE OF ETERNITY", "players": "2 - 4", "lo": 2, "hi": 4}, {"id": "BG177", "name": "TICKET to RIDE alan r. moon", "players": "2 - 5", "lo": 2, "hi": 5}, {"id": "BG178", "name": "TICKET to RIDE Europe", "players": "2 - 5", "lo": 2, "hi": 5, "type": "กลยุทธ์", "level": "กลาง", "desc": "สะสมการ์ดรถไฟและสร้างเส้นทางเชื่อมเมืองตามตั๋วภารกิจ"}, {"id": "BG179", "name": "TICKET TO RIDE NEWYORK ต่อรถตะลุย New York", "players": "2 - 4", "lo": 2, "hi": 4}, {"id": "BG180", "name": "TIKAL ตีกัล", "players": "2 - 4", "lo": 2, "hi": 4}, {"id": "BG181", "name": "TOWN 77", "players": "1 - 5", "lo": 1, "hi": 5}, {"id": "BG182", "name": "TRAITORS ABORD เรือลำนี้มีคนทรยศ!", "players": "3 - 8", "lo": 3, "hi": 8}, {"id": "BG183", "name": "TRIO", "players": "3 - 6", "lo": 3, "hi": 6}, {"id": "BG184", "name": "TZOLK'IN THE MAYAN CALENDAR", "players": "2 - 4", "lo": 2, "hi": 4}, {"id": "BG185", "name": "TZOLK'IN TRIBES & PROPHECIES", "players": "2 - 5", "lo": 2, "hi": 5}, {"id": "BG186", "name": "UNMATCHED BATTLE OF LEGEND Vol.1 สมรภูมิแห่งตำนานชุดที่หนึ่ง", "players": "2 - 4", "lo": 2, "hi": 4}, {"id": "BG187", "name": "UNO", "players": "2 - 10", "lo": 2, "hi": 10, "type": "ปาร์ตี้", "level": "ง่าย", "desc": "ลงการ์ดให้ตรงสีหรือตัวเลข ใช้การ์ดพิเศษขัดขวางคู่แข่ง และพยายามลงการ์ดให้หมดมือ", "minutes": 30, "time": "15–30", "setup": "แจกการ์ดคนละ 7 ใบ", "rules": "ลงการ์ดให้ตรงสี ตัวเลข หรือสัญลักษณ์ เมื่อเหลือใบเดียวให้พูด UNO", "win": "ลงการ์ดหมดมือก่อนเพื่อชนะรอบ"}, {"id": "BG188", "name": "UNO FLIP!", "players": "2 - 10", "lo": 2, "hi": 10}, {"id": "BG189", "name": "UNO SHOW'EM NO MERCY", "players": "2 - 6", "lo": 2, "hi": 6}, {"id": "BG190", "name": "UNO WILD", "players": "2 - 10", "lo": 2, "hi": 10}, {"id": "BG191", "name": "UNSTABLE UNICORNS", "players": "2 - 8", "lo": 2, "hi": 8}, {"id": "BG192", "name": "Usagyuuun!!! COUP", "players": "2 - 10", "lo": 2, "hi": 10}, {"id": "BG193", "name": "VERDANT สวนเนรมิต", "players": "1 - 5", "lo": 1, "hi": 5}, {"id": "BG194", "name": "War of The Three Kingdoms", "players": "2 - 10", "lo": 2, "hi": 10}, {"id": "BG195", "name": "WEREWOLF ล่าปริศนามนุษย์หมาป่า", "players": "5 - 7", "lo": 5, "hi": 7}, {"id": "BG196", "name": "Whale to Look", "players": "2 - 5", "lo": 2, "hi": 5}, {"id": "BG197", "name": "WHO DID IT? อึนี้ของใคร?", "players": "3 - 6", "lo": 3, "hi": 6}, {"id": "BG198", "name": "WINGSPAN ปีกปักษา", "players": "1 - 5", "lo": 1, "hi": 5, "type": "กลยุทธ์", "level": "กลาง", "desc": "สร้างถิ่นอาศัยให้นกและใช้ความสามารถของนกเพื่อสะสมคะแนน"}, {"id": "BG199", "name": "YANKEE", "players": "2 - 4", "lo": 2, "hi": 4}, {"id": "BG200", "name": "YOGI ตลกโยคะ", "players": "3 - 10", "lo": 3, "hi": 10}, {"id": "BG201", "name": "YOGI โยคี", "players": "3 - 10", "lo": 3, "hi": 10}, {"id": "BG202", "name": "ZOMBICIDE 2nd edition ซอมบี้ไซด์", "players": "1 - 6", "lo": 1, "hi": 6}, {"id": "BG203", "name": "ZOMBICIDE: FORT HENDRIX", "players": "1 - 6", "lo": 1, "hi": 6}, {"id": "BG204", "name": "ZOMBIE KITTENS", "players": "2- 5", "lo": 2, "hi": 5}]; const app=document.querySelector('#app');let page='home',query='',num='',type='',level='',step=0,answers=[],fav=new Set(JSON.parse(localStorage.getItem('warox-fav')||'[]'));const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const types=['ปาร์ตี้','กลยุทธ์','ร่วมมือ','จับโกหก'];const questions=[['มากันกี่คน?',Array.from({length:12},(_,i)=>[String(i+1),`${i+1} คน`]).concat([['13','13 คนขึ้นไป']])],['เคยเล่นบอร์ดเกมไหม?',[['ง่าย','มือใหม่'],['กลาง','เคยเล่นบ้าง'],['','เล่นประจำ / ทุกระดับ']]],['มีเวลาเล่นเท่าไร?',[['15','15 นาที'],['30','30 นาที'],['60','60 นาที'],['120','120 นาที'],['','ไม่จำกัด']]],['อยากเล่นแนวไหน?',types.map(t=>[t,t]).concat([['','อะไรก็ได้']])],['อยากเล่นแบบไหน?',[['แข่งขัน','แข่งขัน'],['ร่วมมือ','ร่วมมือ'],['','อะไรก็ได้']]]];function nav(){document.querySelector('#nav').innerHTML=[['home','⌂','หน้าแรก'],['library','▧','เกมทั้งหมด'],['quiz','✧','แนะนำเกม'],['search','⌕','ค้นหา']].map(([p,i,t])=>`<button class="${page===p?'active':''}" onclick="go('${p}')"><b>${i}</b>${t}</button>`).join('')}function go(p){page=p;if(p==='quiz'){step=0;answers=[]}if(p==='library'||p==='search'){query='';num='';type='';level=''}clearRoute();render();scrollTo(0,0);if(p==='search')document.querySelector('#search').focus()}function head(t){return `<header><button onclick="go('home')">‹</button><strong>${t}</strong><span></span></header>`}function card(g){return `<div class="game" role="group"><button style="display:flex;align-items:center;gap:10px;flex:1;text-align:left;background:none;border:0;padding:0;color:inherit;min-width:0" onclick="detail('${g.id}')">${g.cover?`<img class="cover" src="${g.cover}" alt="">`:'<span class="cover">⚄</span>'}<span class="grow"><strong>${esc(g.name)}</strong><br><small>♟ ${esc(g.players)} คน ${g.time?' · ◷ '+g.time+' นาที':''}</small><br>${g.type?`<span class="tag">${g.type}</span>`:''}</span></button><button class="heart" aria-label="บันทึกเกม" onclick="toggle('${g.id}',this)">${fav.has(g.id)?'♥':'♡'}</button></div>`}function toggle(id,b){fav.has(id)?fav.delete(id):fav.add(id);localStorage.setItem('warox-fav',JSON.stringify([...fav]));b.textContent=fav.has(id)?'♥':'♡'}function filter(){let n=Number(num);let list=games.filter(g=>g.name.toLowerCase().includes(query.toLowerCase())&&(!n||(g.lo<=n&&g.hi>=n))&&(!type||g.type===type)&&(!level||g.level===level));document.querySelector('#count').textContent=`พบ ${list.length} รายการ`;document.querySelector('#cards').innerHTML=list.map(card).join('')||'<p>ไม่พบเกม ลองเปลี่ยนตัวกรอง</p>'}function setType(t){go('library');type=t;document.querySelector('#type').value=t;filter()}function render(){nav();if(page==='home'){app.innerHTML=`<header><b>⚄ WAROX<small style="display:block;font-size:10px">BOARD GAME GUIDE</small></b><button aria-label="เครื่องมือ QR สำหรับพนักงาน" onclick="qrPage()">☰</button></header><div class="hero"><h1>ค้นหา • เลือก • เล่น</h1><p>คู่มือบอร์ดเกมของร้าน WAROX</p></div><div class="actions"><button class="gold" onclick="go('library')">⌕　ดูบอร์ดเกมทั้งหมด</button><button class="gold" onclick="go('quiz')">✧　แนะนำเกมให้ฉัน</button><button class="gold" onclick="detail(games[Math.floor(Math.random()*games.length)].id)">⚄　สุ่มเกมเล่น</button><button class="gold" onclick="featured()">♛　เกมแนะนำ</button></div><h2>หมวดหมู่เกม</h2><div class="categories">${types.map((t,i)=>`<button onclick="setType('${t}')">${['♟','♞','♧','◉'][i]}<br>${t}</button>`).join('')}</div>`}else if(page==='library'||page==='search'){app.innerHTML=head('คลังบอร์ดเกม ('+games.length+' เกม)')+`<div class="search"><input id="search" placeholder="ค้นหาชื่อเกม..." value="${esc(query)}" oninput="query=this.value;filter()"><button onclick="document.querySelector('#extra').hidden=!document.querySelector('#extra').hidden">☷</button></div><div class="chips">${[['','ทั้งหมด'],['2','2 คน'],['3','3 คน'],['4','4 คน'],['5','5 คน'],['6','6 คน']].map(([v,t])=>`<button onclick="num='${v}';document.querySelector('#num').value=num;this.parentNode.querySelectorAll('button').forEach(b=>b.classList.remove('active'));this.classList.add('active');filter()" class="${num===v?'active':''}">${t}</button>`).join('')}</div><p><select id="type" onchange="type=this.value;filter()"><option value="">ทุกแนว</option>${types.map(t=>`<option>${t}</option>`).join('')}</select></p><div id="extra" hidden><select id="num" onchange="num=this.value;filter()"><option value="">ทุกจำนวนคน</option>${Array.from({length:100},(_,i)=>`<option value="${i+1}">${i+1} คน</option>`).join('')}</select> <select onchange="level=this.value;filter()"><option value="">ทุกระดับ</option><option>ง่าย</option><option>กลาง</option><option>ยาก</option></select></div><small id="count"></small><div class="cards" id="cards"></div>`;filter()}else if(page==='quiz'){let [q,opts]=questions[step];app.innerHTML=head('')+`<div class="quiz"><h1>✧ แนะนำเกมให้ฉัน</h1><p>ตอบคำถามง่าย ๆ<br>เพื่อหาเกมที่เหมาะกับคุณ</p><div class="progress">${questions.map((_,i)=>`<i class="${i<=step?'on':''}"></i>`).join('')}</div><small>${step+1}/5</small><div class="quizbox"><h2>${q}</h2><div class="choices">${opts.map(([v,t])=>`<button class="${answers[step]===v?'active':''}" onclick="answers[step]=${esc(JSON.stringify(v))};render()">${t}</button>`).join('')}</div></div><button class="gold wide" onclick="next()">${step===4?'ดูผลลัพธ์':'ถัดไป →'}</button>${step?'<button class="wide" onclick="step--;render()">ย้อนกลับ</button>':''}</div>`}}function next(){if(answers[step]===undefined)return;if(step<4){step++;render();scrollTo(0,0)}else results()}function results(){page='result';nav();let [n,l,m,t,mode]=answers;let list=games.filter(g=>g.lo<=+n&&g.hi>=+n&&(!l||g.level===l)&&(!m||(g.minutes&&g.minutes<=+m))&&(!t||g.type===t)&&(!mode||(mode==='ร่วมมือ'?g.type==='ร่วมมือ':g.type&&g.type!=='ร่วมมือ')));app.innerHTML=head('')+`<div class="quiz"><h1>✦ เกมที่เหมาะกับคุณ</h1><p>จากคำตอบของคุณ</p></div><div class="cards result">${list.map(card).join('')||'<p>ยังไม่มีเกมที่ข้อมูลครบและตรงทุกเงื่อนไข ลองปรับคำตอบ</p>'}</div><button class="wide" onclick="go('quiz')">ตอบใหม่</button><button class="wide" onclick="go('library')">ดูเกมทั้งหมด →</button>`;scrollTo(0,0)}function featured(){page='result';nav();app.innerHTML=head('เกมแนะนำ')+'<p class="muted">เกมตัวอย่างที่มีข้อมูลเบื้องต้น ไม่ใช่สถิติยอดนิยมของร้าน</p><div class="cards result">'+games.filter(g=>g.desc).map(card).join('')+'</div>'}function detail(id){let g=games.find(x=>x.id===id);if(!g)return;page='detail';nav();setRoute(id);app.innerHTML=`<header><button onclick="go('library')">‹</button><button onclick="toggle('${id}',this)">${fav.has(id)?'♥':'♡'}</button></header>${g.banner||g.cover?`<img class="detailhero" src="${g.banner||g.cover}" alt="${esc(g.name)}">`:''}<h1>${esc(g.name)}</h1>${g.type?`<span class="tag">${g.type}</span>`:''}<div class="stats"><div><b>♟</b>${esc(g.players)} คน</div><div><b>◷</b>${g.time?g.time+' นาที':'ยังไม่ระบุ'}</div><div><b>▥</b>${g.level||'ยังไม่ระบุ'}</div></div><h2>ภาพรวมเกม</h2><p>${esc(g.desc||'รอเพิ่มรายละเอียดเกม กรุณาสอบถามพนักงาน')}</p>${[['วิธีเล่นโดยย่อ',g.rules],['การเตรียมเกม',g.setup],['เงื่อนไขการชนะ',g.win]].map(([t,v])=>`<details><summary>${t}</summary><p>${esc(v||'รอเพิ่มข้อมูลที่ตรวจสอบแล้ว')}</p></details>`).join('')}<button class="gold wide" disabled style="opacity:.65">▶ คลิปสอนเล่น (เร็ว ๆ นี้)</button><p class="muted">ข้อมูลต้นแบบ โปรดตรวจสอบกับกล่องเกมจริง</p>`;scrollTo(0,0)}const QRLocal=(()=>{const modules={"./QR8bitByte":function(module,exports,require){
var QRMode = require('./QRMode');

function QR8bitByte(data) {
	this.mode = QRMode.MODE_8BIT_BYTE;
	this.data = data;
}

QR8bitByte.prototype = {

	getLength : function() {
		return this.data.length;
	},
	
	write : function(buffer) {
		for (var i = 0; i < this.data.length; i++) {
			// not JIS ...
			buffer.put(this.data.charCodeAt(i), 8);
		}
	}
};

module.exports = QR8bitByte;

},"./QRBitBuffer":function(module,exports,require){
function QRBitBuffer() {
	this.buffer = [];
	this.length = 0;
}

QRBitBuffer.prototype = {

	get : function(index) {
		var bufIndex = Math.floor(index / 8);
		return ( (this.buffer[bufIndex] >>> (7 - index % 8) ) & 1) == 1;
	},
	
	put : function(num, length) {
		for (var i = 0; i < length; i++) {
			this.putBit( ( (num >>> (length - i - 1) ) & 1) == 1);
		}
	},
	
	getLengthInBits : function() {
		return this.length;
	},
	
	putBit : function(bit) {
	
		var bufIndex = Math.floor(this.length / 8);
		if (this.buffer.length <= bufIndex) {
			this.buffer.push(0);
		}
	
		if (bit) {
			this.buffer[bufIndex] |= (0x80 >>> (this.length % 8) );
		}
	
		this.length++;
	}
};

module.exports = QRBitBuffer;

},"./QRErrorCorrectLevel":function(module,exports,require){
module.exports = {
	L : 1,
	M : 0,
	Q : 3,
	H : 2
};


},"./QRMaskPattern":function(module,exports,require){
module.exports = {
	PATTERN000 : 0,
	PATTERN001 : 1,
	PATTERN010 : 2,
	PATTERN011 : 3,
	PATTERN100 : 4,
	PATTERN101 : 5,
	PATTERN110 : 6,
	PATTERN111 : 7
};

},"./QRMath":function(module,exports,require){
var QRMath = {

	glog : function(n) {
	
		if (n < 1) {
			throw new Error("glog(" + n + ")");
		}
		
		return QRMath.LOG_TABLE[n];
	},
	
	gexp : function(n) {
	
		while (n < 0) {
			n += 255;
		}
	
		while (n >= 256) {
			n -= 255;
		}
	
		return QRMath.EXP_TABLE[n];
	},
	
	EXP_TABLE : new Array(256),
	
	LOG_TABLE : new Array(256)

};
	
for (var i = 0; i < 8; i++) {
	QRMath.EXP_TABLE[i] = 1 << i;
}
for (var i = 8; i < 256; i++) {
	QRMath.EXP_TABLE[i] = QRMath.EXP_TABLE[i - 4]
		^ QRMath.EXP_TABLE[i - 5]
		^ QRMath.EXP_TABLE[i - 6]
		^ QRMath.EXP_TABLE[i - 8];
}
for (var i = 0; i < 255; i++) {
	QRMath.LOG_TABLE[QRMath.EXP_TABLE[i] ] = i;
}

module.exports = QRMath;

},"./QRMode":function(module,exports,require){
module.exports = {
    MODE_NUMBER :       1 << 0,
    MODE_ALPHA_NUM :    1 << 1,
    MODE_8BIT_BYTE :    1 << 2,
    MODE_KANJI :        1 << 3
};

},"./QRPolynomial":function(module,exports,require){
var QRMath = require('./QRMath');

function QRPolynomial(num, shift) {
	if (num.length === undefined) {
		throw new Error(num.length + "/" + shift);
	}

	var offset = 0;

	while (offset < num.length && num[offset] === 0) {
		offset++;
	}

	this.num = new Array(num.length - offset + shift);
	for (var i = 0; i < num.length - offset; i++) {
		this.num[i] = num[i + offset];
	}
}

QRPolynomial.prototype = {

	get : function(index) {
		return this.num[index];
	},
	
	getLength : function() {
		return this.num.length;
	},
	
	multiply : function(e) {
	
		var num = new Array(this.getLength() + e.getLength() - 1);
	
		for (var i = 0; i < this.getLength(); i++) {
			for (var j = 0; j < e.getLength(); j++) {
				num[i + j] ^= QRMath.gexp(QRMath.glog(this.get(i) ) + QRMath.glog(e.get(j) ) );
			}
		}
	
		return new QRPolynomial(num, 0);
	},
	
	mod : function(e) {
	
		if (this.getLength() - e.getLength() < 0) {
			return this;
		}
	
		var ratio = QRMath.glog(this.get(0) ) - QRMath.glog(e.get(0) );
	
		var num = new Array(this.getLength() );
		
		for (var i = 0; i < this.getLength(); i++) {
			num[i] = this.get(i);
		}
		
		for (var x = 0; x < e.getLength(); x++) {
			num[x] ^= QRMath.gexp(QRMath.glog(e.get(x) ) + ratio);
		}
	
		// recursive call
		return new QRPolynomial(num, 0).mod(e);
	}
};

module.exports = QRPolynomial;

},"./QRRSBlock":function(module,exports,require){
var QRErrorCorrectLevel = require('./QRErrorCorrectLevel');

function QRRSBlock(totalCount, dataCount) {
	this.totalCount = totalCount;
	this.dataCount  = dataCount;
}

QRRSBlock.RS_BLOCK_TABLE = [

	// L
	// M
	// Q
	// H

	// 1
	[1, 26, 19],
	[1, 26, 16],
	[1, 26, 13],
	[1, 26, 9],
	
	// 2
	[1, 44, 34],
	[1, 44, 28],
	[1, 44, 22],
	[1, 44, 16],

	// 3
	[1, 70, 55],
	[1, 70, 44],
	[2, 35, 17],
	[2, 35, 13],

	// 4		
	[1, 100, 80],
	[2, 50, 32],
	[2, 50, 24],
	[4, 25, 9],
	
	// 5
	[1, 134, 108],
	[2, 67, 43],
	[2, 33, 15, 2, 34, 16],
	[2, 33, 11, 2, 34, 12],
	
	// 6
	[2, 86, 68],
	[4, 43, 27],
	[4, 43, 19],
	[4, 43, 15],
	
	// 7		
	[2, 98, 78],
	[4, 49, 31],
	[2, 32, 14, 4, 33, 15],
	[4, 39, 13, 1, 40, 14],
	
	// 8
	[2, 121, 97],
	[2, 60, 38, 2, 61, 39],
	[4, 40, 18, 2, 41, 19],
	[4, 40, 14, 2, 41, 15],
	
	// 9
	[2, 146, 116],
	[3, 58, 36, 2, 59, 37],
	[4, 36, 16, 4, 37, 17],
	[4, 36, 12, 4, 37, 13],
	
	// 10		
	[2, 86, 68, 2, 87, 69],
	[4, 69, 43, 1, 70, 44],
	[6, 43, 19, 2, 44, 20],
	[6, 43, 15, 2, 44, 16],

	// 11
	[4, 101, 81],
	[1, 80, 50, 4, 81, 51],
	[4, 50, 22, 4, 51, 23],
	[3, 36, 12, 8, 37, 13],

	// 12
	[2, 116, 92, 2, 117, 93],
	[6, 58, 36, 2, 59, 37],
	[4, 46, 20, 6, 47, 21],
	[7, 42, 14, 4, 43, 15],

	// 13
	[4, 133, 107],
	[8, 59, 37, 1, 60, 38],
	[8, 44, 20, 4, 45, 21],
	[12, 33, 11, 4, 34, 12],

	// 14
	[3, 145, 115, 1, 146, 116],
	[4, 64, 40, 5, 65, 41],
	[11, 36, 16, 5, 37, 17],
	[11, 36, 12, 5, 37, 13],

	// 15
	[5, 109, 87, 1, 110, 88],
	[5, 65, 41, 5, 66, 42],
	[5, 54, 24, 7, 55, 25],
	[11, 36, 12],

	// 16
	[5, 122, 98, 1, 123, 99],
	[7, 73, 45, 3, 74, 46],
	[15, 43, 19, 2, 44, 20],
	[3, 45, 15, 13, 46, 16],

	// 17
	[1, 135, 107, 5, 136, 108],
	[10, 74, 46, 1, 75, 47],
	[1, 50, 22, 15, 51, 23],
	[2, 42, 14, 17, 43, 15],

	// 18
	[5, 150, 120, 1, 151, 121],
	[9, 69, 43, 4, 70, 44],
	[17, 50, 22, 1, 51, 23],
	[2, 42, 14, 19, 43, 15],

	// 19
	[3, 141, 113, 4, 142, 114],
	[3, 70, 44, 11, 71, 45],
	[17, 47, 21, 4, 48, 22],
	[9, 39, 13, 16, 40, 14],

	// 20
	[3, 135, 107, 5, 136, 108],
	[3, 67, 41, 13, 68, 42],
	[15, 54, 24, 5, 55, 25],
	[15, 43, 15, 10, 44, 16],

	// 21
	[4, 144, 116, 4, 145, 117],
	[17, 68, 42],
	[17, 50, 22, 6, 51, 23],
	[19, 46, 16, 6, 47, 17],

	// 22
	[2, 139, 111, 7, 140, 112],
	[17, 74, 46],
	[7, 54, 24, 16, 55, 25],
	[34, 37, 13],

	// 23
	[4, 151, 121, 5, 152, 122],
	[4, 75, 47, 14, 76, 48],
	[11, 54, 24, 14, 55, 25],
	[16, 45, 15, 14, 46, 16],

	// 24
	[6, 147, 117, 4, 148, 118],
	[6, 73, 45, 14, 74, 46],
	[11, 54, 24, 16, 55, 25],
	[30, 46, 16, 2, 47, 17],

	// 25
	[8, 132, 106, 4, 133, 107],
	[8, 75, 47, 13, 76, 48],
	[7, 54, 24, 22, 55, 25],
	[22, 45, 15, 13, 46, 16],

	// 26
	[10, 142, 114, 2, 143, 115],
	[19, 74, 46, 4, 75, 47],
	[28, 50, 22, 6, 51, 23],
	[33, 46, 16, 4, 47, 17],

	// 27
	[8, 152, 122, 4, 153, 123],
	[22, 73, 45, 3, 74, 46],
	[8, 53, 23, 26, 54, 24],
	[12, 45, 15, 28, 46, 16],

	// 28
	[3, 147, 117, 10, 148, 118],
	[3, 73, 45, 23, 74, 46],
	[4, 54, 24, 31, 55, 25],
	[11, 45, 15, 31, 46, 16],

	// 29
	[7, 146, 116, 7, 147, 117],
	[21, 73, 45, 7, 74, 46],
	[1, 53, 23, 37, 54, 24],
	[19, 45, 15, 26, 46, 16],

	// 30
	[5, 145, 115, 10, 146, 116],
	[19, 75, 47, 10, 76, 48],
	[15, 54, 24, 25, 55, 25],
	[23, 45, 15, 25, 46, 16],

	// 31
	[13, 145, 115, 3, 146, 116],
	[2, 74, 46, 29, 75, 47],
	[42, 54, 24, 1, 55, 25],
	[23, 45, 15, 28, 46, 16],

	// 32
	[17, 145, 115],
	[10, 74, 46, 23, 75, 47],
	[10, 54, 24, 35, 55, 25],
	[19, 45, 15, 35, 46, 16],

	// 33
	[17, 145, 115, 1, 146, 116],
	[14, 74, 46, 21, 75, 47],
	[29, 54, 24, 19, 55, 25],
	[11, 45, 15, 46, 46, 16],

	// 34
	[13, 145, 115, 6, 146, 116],
	[14, 74, 46, 23, 75, 47],
	[44, 54, 24, 7, 55, 25],
	[59, 46, 16, 1, 47, 17],

	// 35
	[12, 151, 121, 7, 152, 122],
	[12, 75, 47, 26, 76, 48],
	[39, 54, 24, 14, 55, 25],
	[22, 45, 15, 41, 46, 16],

	// 36
	[6, 151, 121, 14, 152, 122],
	[6, 75, 47, 34, 76, 48],
	[46, 54, 24, 10, 55, 25],
	[2, 45, 15, 64, 46, 16],

	// 37
	[17, 152, 122, 4, 153, 123],
	[29, 74, 46, 14, 75, 47],
	[49, 54, 24, 10, 55, 25],
	[24, 45, 15, 46, 46, 16],

	// 38
	[4, 152, 122, 18, 153, 123],
	[13, 74, 46, 32, 75, 47],
	[48, 54, 24, 14, 55, 25],
	[42, 45, 15, 32, 46, 16],

	// 39
	[20, 147, 117, 4, 148, 118],
	[40, 75, 47, 7, 76, 48],
	[43, 54, 24, 22, 55, 25],
	[10, 45, 15, 67, 46, 16],

	// 40
	[19, 148, 118, 6, 149, 119],
	[18, 75, 47, 31, 76, 48],
	[34, 54, 24, 34, 55, 25],
	[20, 45, 15, 61, 46, 16]
];

QRRSBlock.getRSBlocks = function(typeNumber, errorCorrectLevel) {
	
	var rsBlock = QRRSBlock.getRsBlockTable(typeNumber, errorCorrectLevel);
	
	if (rsBlock === undefined) {
		throw new Error("bad rs block @ typeNumber:" + typeNumber + "/errorCorrectLevel:" + errorCorrectLevel);
	}

	var length = rsBlock.length / 3;
	
	var list = [];
	
	for (var i = 0; i < length; i++) {

		var count = rsBlock[i * 3 + 0];
		var totalCount = rsBlock[i * 3 + 1];
		var dataCount  = rsBlock[i * 3 + 2];

		for (var j = 0; j < count; j++) {
			list.push(new QRRSBlock(totalCount, dataCount) );	
		}
	}
	
	return list;
};

QRRSBlock.getRsBlockTable = function(typeNumber, errorCorrectLevel) {

	switch(errorCorrectLevel) {
	case QRErrorCorrectLevel.L :
		return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 0];
	case QRErrorCorrectLevel.M :
		return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 1];
	case QRErrorCorrectLevel.Q :
		return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 2];
	case QRErrorCorrectLevel.H :
		return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 3];
	default :
		return undefined;
	}
};

module.exports = QRRSBlock;

},"./QRUtil":function(module,exports,require){
var QRMode = require('./QRMode');
var QRPolynomial = require('./QRPolynomial');
var QRMath = require('./QRMath');
var QRMaskPattern = require('./QRMaskPattern');

var QRUtil = {

    PATTERN_POSITION_TABLE : [
        [],
        [6, 18],
        [6, 22],
        [6, 26],
        [6, 30],
        [6, 34],
        [6, 22, 38],
        [6, 24, 42],
        [6, 26, 46],
        [6, 28, 50],
        [6, 30, 54],        
        [6, 32, 58],
        [6, 34, 62],
        [6, 26, 46, 66],
        [6, 26, 48, 70],
        [6, 26, 50, 74],
        [6, 30, 54, 78],
        [6, 30, 56, 82],
        [6, 30, 58, 86],
        [6, 34, 62, 90],
        [6, 28, 50, 72, 94],
        [6, 26, 50, 74, 98],
        [6, 30, 54, 78, 102],
        [6, 28, 54, 80, 106],
        [6, 32, 58, 84, 110],
        [6, 30, 58, 86, 114],
        [6, 34, 62, 90, 118],
        [6, 26, 50, 74, 98, 122],
        [6, 30, 54, 78, 102, 126],
        [6, 26, 52, 78, 104, 130],
        [6, 30, 56, 82, 108, 134],
        [6, 34, 60, 86, 112, 138],
        [6, 30, 58, 86, 114, 142],
        [6, 34, 62, 90, 118, 146],
        [6, 30, 54, 78, 102, 126, 150],
        [6, 24, 50, 76, 102, 128, 154],
        [6, 28, 54, 80, 106, 132, 158],
        [6, 32, 58, 84, 110, 136, 162],
        [6, 26, 54, 82, 110, 138, 166],
        [6, 30, 58, 86, 114, 142, 170]
    ],

    G15 : (1 << 10) | (1 << 8) | (1 << 5) | (1 << 4) | (1 << 2) | (1 << 1) | (1 << 0),
    G18 : (1 << 12) | (1 << 11) | (1 << 10) | (1 << 9) | (1 << 8) | (1 << 5) | (1 << 2) | (1 << 0),
    G15_MASK : (1 << 14) | (1 << 12) | (1 << 10)    | (1 << 4) | (1 << 1),

    getBCHTypeInfo : function(data) {
        var d = data << 10;
        while (QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G15) >= 0) {
            d ^= (QRUtil.G15 << (QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G15) ) );    
        }
        return ( (data << 10) | d) ^ QRUtil.G15_MASK;
    },

    getBCHTypeNumber : function(data) {
        var d = data << 12;
        while (QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G18) >= 0) {
            d ^= (QRUtil.G18 << (QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G18) ) );    
        }
        return (data << 12) | d;
    },

    getBCHDigit : function(data) {

        var digit = 0;

        while (data !== 0) {
            digit++;
            data >>>= 1;
        }

        return digit;
    },

    getPatternPosition : function(typeNumber) {
        return QRUtil.PATTERN_POSITION_TABLE[typeNumber - 1];
    },

    getMask : function(maskPattern, i, j) {
        
        switch (maskPattern) {
            
        case QRMaskPattern.PATTERN000 : return (i + j) % 2 === 0;
        case QRMaskPattern.PATTERN001 : return i % 2 === 0;
        case QRMaskPattern.PATTERN010 : return j % 3 === 0;
        case QRMaskPattern.PATTERN011 : return (i + j) % 3 === 0;
        case QRMaskPattern.PATTERN100 : return (Math.floor(i / 2) + Math.floor(j / 3) ) % 2 === 0;
        case QRMaskPattern.PATTERN101 : return (i * j) % 2 + (i * j) % 3 === 0;
        case QRMaskPattern.PATTERN110 : return ( (i * j) % 2 + (i * j) % 3) % 2 === 0;
        case QRMaskPattern.PATTERN111 : return ( (i * j) % 3 + (i + j) % 2) % 2 === 0;

        default :
            throw new Error("bad maskPattern:" + maskPattern);
        }
    },

    getErrorCorrectPolynomial : function(errorCorrectLength) {

        var a = new QRPolynomial([1], 0);

        for (var i = 0; i < errorCorrectLength; i++) {
            a = a.multiply(new QRPolynomial([1, QRMath.gexp(i)], 0) );
        }

        return a;
    },

    getLengthInBits : function(mode, type) {

        if (1 <= type && type < 10) {

            // 1 - 9

            switch(mode) {
            case QRMode.MODE_NUMBER     : return 10;
            case QRMode.MODE_ALPHA_NUM  : return 9;
            case QRMode.MODE_8BIT_BYTE  : return 8;
            case QRMode.MODE_KANJI      : return 8;
            default :
                throw new Error("mode:" + mode);
            }

        } else if (type < 27) {

            // 10 - 26

            switch(mode) {
            case QRMode.MODE_NUMBER     : return 12;
            case QRMode.MODE_ALPHA_NUM  : return 11;
            case QRMode.MODE_8BIT_BYTE  : return 16;
            case QRMode.MODE_KANJI      : return 10;
            default :
                throw new Error("mode:" + mode);
            }

        } else if (type < 41) {

            // 27 - 40

            switch(mode) {
            case QRMode.MODE_NUMBER     : return 14;
            case QRMode.MODE_ALPHA_NUM  : return 13;
            case QRMode.MODE_8BIT_BYTE  : return 16;
            case QRMode.MODE_KANJI      : return 12;
            default :
                throw new Error("mode:" + mode);
            }

        } else {
            throw new Error("type:" + type);
        }
    },

    getLostPoint : function(qrCode) {
        
        var moduleCount = qrCode.getModuleCount();
        var lostPoint = 0;
        var row = 0; 
        var col = 0;

        
        // LEVEL1
        
        for (row = 0; row < moduleCount; row++) {

            for (col = 0; col < moduleCount; col++) {

                var sameCount = 0;
                var dark = qrCode.isDark(row, col);

                for (var r = -1; r <= 1; r++) {

                    if (row + r < 0 || moduleCount <= row + r) {
                        continue;
                    }

                    for (var c = -1; c <= 1; c++) {

                        if (col + c < 0 || moduleCount <= col + c) {
                            continue;
                        }

                        if (r === 0 && c === 0) {
                            continue;
                        }

                        if (dark === qrCode.isDark(row + r, col + c) ) {
                            sameCount++;
                        }
                    }
                }

                if (sameCount > 5) {
                    lostPoint += (3 + sameCount - 5);
                }
            }
        }

        // LEVEL2

        for (row = 0; row < moduleCount - 1; row++) {
            for (col = 0; col < moduleCount - 1; col++) {
                var count = 0;
                if (qrCode.isDark(row,     col    ) ) count++;
                if (qrCode.isDark(row + 1, col    ) ) count++;
                if (qrCode.isDark(row,     col + 1) ) count++;
                if (qrCode.isDark(row + 1, col + 1) ) count++;
                if (count === 0 || count === 4) {
                    lostPoint += 3;
                }
            }
        }

        // LEVEL3

        for (row = 0; row < moduleCount; row++) {
            for (col = 0; col < moduleCount - 6; col++) {
                if (qrCode.isDark(row, col) && 
                        !qrCode.isDark(row, col + 1) && 
                         qrCode.isDark(row, col + 2) && 
                         qrCode.isDark(row, col + 3) && 
                         qrCode.isDark(row, col + 4) && 
                        !qrCode.isDark(row, col + 5) && 
                         qrCode.isDark(row, col + 6) ) {
                    lostPoint += 40;
                }
            }
        }

        for (col = 0; col < moduleCount; col++) {
            for (row = 0; row < moduleCount - 6; row++) {
                if (qrCode.isDark(row, col) &&
                        !qrCode.isDark(row + 1, col) &&
                         qrCode.isDark(row + 2, col) &&
                         qrCode.isDark(row + 3, col) &&
                         qrCode.isDark(row + 4, col) &&
                        !qrCode.isDark(row + 5, col) &&
                         qrCode.isDark(row + 6, col) ) {
                    lostPoint += 40;
                }
            }
        }

        // LEVEL4
        
        var darkCount = 0;

        for (col = 0; col < moduleCount; col++) {
            for (row = 0; row < moduleCount; row++) {
                if (qrCode.isDark(row, col) ) {
                    darkCount++;
                }
            }
        }
        
        var ratio = Math.abs(100 * darkCount / moduleCount / moduleCount - 50) / 5;
        lostPoint += ratio * 10;

        return lostPoint;       
    }

};

module.exports = QRUtil;

},"./index":function(module,exports,require){
//---------------------------------------------------------------------
// QRCode for JavaScript
//
// Copyright (c) 2009 Kazuhiko Arase
//
// URL: http://www.d-project.com/
//
// Licensed under the MIT license:
//   http://www.opensource.org/licenses/mit-license.php
//
// The word "QR Code" is registered trademark of 
// DENSO WAVE INCORPORATED
//   http://www.denso-wave.com/qrcode/faqpatent-e.html
//
//---------------------------------------------------------------------
// Modified to work in node for this project (and some refactoring)
//---------------------------------------------------------------------

var QR8bitByte = require('./QR8bitByte');
var QRUtil = require('./QRUtil');
var QRPolynomial = require('./QRPolynomial');
var QRRSBlock = require('./QRRSBlock');
var QRBitBuffer = require('./QRBitBuffer');

function QRCode(typeNumber, errorCorrectLevel) {
	this.typeNumber = typeNumber;
	this.errorCorrectLevel = errorCorrectLevel;
	this.modules = null;
	this.moduleCount = 0;
	this.dataCache = null;
	this.dataList = [];
}

QRCode.prototype = {
	
	addData : function(data) {
		var newData = new QR8bitByte(data);
		this.dataList.push(newData);
		this.dataCache = null;
	},
	
	isDark : function(row, col) {
		if (row < 0 || this.moduleCount <= row || col < 0 || this.moduleCount <= col) {
			throw new Error(row + "," + col);
		}
		return this.modules[row][col];
	},

	getModuleCount : function() {
		return this.moduleCount;
	},
	
	make : function() {
		// Calculate automatically typeNumber if provided is < 1
		if (this.typeNumber < 1 ){
			var typeNumber = 1;
			for (typeNumber = 1; typeNumber < 40; typeNumber++) {
				var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, this.errorCorrectLevel);

				var buffer = new QRBitBuffer();
				var totalDataCount = 0;
				for (var i = 0; i < rsBlocks.length; i++) {
					totalDataCount += rsBlocks[i].dataCount;
				}

				for (var x = 0; x < this.dataList.length; x++) {
					var data = this.dataList[x];
					buffer.put(data.mode, 4);
					buffer.put(data.getLength(), QRUtil.getLengthInBits(data.mode, typeNumber) );
					data.write(buffer);
				}
				if (buffer.getLengthInBits() <= totalDataCount * 8)
					break;
			}
			this.typeNumber = typeNumber;
		}
		this.makeImpl(false, this.getBestMaskPattern() );
	},
	
	makeImpl : function(test, maskPattern) {
		
		this.moduleCount = this.typeNumber * 4 + 17;
		this.modules = new Array(this.moduleCount);
		
		for (var row = 0; row < this.moduleCount; row++) {
			
			this.modules[row] = new Array(this.moduleCount);
			
			for (var col = 0; col < this.moduleCount; col++) {
				this.modules[row][col] = null;//(col + row) % 3;
			}
		}
	
		this.setupPositionProbePattern(0, 0);
		this.setupPositionProbePattern(this.moduleCount - 7, 0);
		this.setupPositionProbePattern(0, this.moduleCount - 7);
		this.setupPositionAdjustPattern();
		this.setupTimingPattern();
		this.setupTypeInfo(test, maskPattern);
		
		if (this.typeNumber >= 7) {
			this.setupTypeNumber(test);
		}
	
		if (this.dataCache === null) {
			this.dataCache = QRCode.createData(this.typeNumber, this.errorCorrectLevel, this.dataList);
		}
	
		this.mapData(this.dataCache, maskPattern);
	},

	setupPositionProbePattern : function(row, col)  {
		
		for (var r = -1; r <= 7; r++) {
			
			if (row + r <= -1 || this.moduleCount <= row + r) continue;
			
			for (var c = -1; c <= 7; c++) {
				
				if (col + c <= -1 || this.moduleCount <= col + c) continue;
				
				if ( (0 <= r && r <= 6 && (c === 0 || c === 6) ) || 
                     (0 <= c && c <= 6 && (r === 0 || r === 6) ) || 
                     (2 <= r && r <= 4 && 2 <= c && c <= 4) ) {
					this.modules[row + r][col + c] = true;
				} else {
					this.modules[row + r][col + c] = false;
				}
			}		
		}		
	},
	
	getBestMaskPattern : function() {
	
		var minLostPoint = 0;
		var pattern = 0;
	
		for (var i = 0; i < 8; i++) {
			
			this.makeImpl(true, i);
	
			var lostPoint = QRUtil.getLostPoint(this);
	
			if (i === 0 || minLostPoint >  lostPoint) {
				minLostPoint = lostPoint;
				pattern = i;
			}
		}
	
		return pattern;
	},
	
	createMovieClip : function(target_mc, instance_name, depth) {
	
		var qr_mc = target_mc.createEmptyMovieClip(instance_name, depth);
		var cs = 1;
	
		this.make();

		for (var row = 0; row < this.modules.length; row++) {
			
			var y = row * cs;
			
			for (var col = 0; col < this.modules[row].length; col++) {
	
				var x = col * cs;
				var dark = this.modules[row][col];
			
				if (dark) {
					qr_mc.beginFill(0, 100);
					qr_mc.moveTo(x, y);
					qr_mc.lineTo(x + cs, y);
					qr_mc.lineTo(x + cs, y + cs);
					qr_mc.lineTo(x, y + cs);
					qr_mc.endFill();
				}
			}
		}
		
		return qr_mc;
	},

	setupTimingPattern : function() {
		
		for (var r = 8; r < this.moduleCount - 8; r++) {
			if (this.modules[r][6] !== null) {
				continue;
			}
			this.modules[r][6] = (r % 2 === 0);
		}
	
		for (var c = 8; c < this.moduleCount - 8; c++) {
			if (this.modules[6][c] !== null) {
				continue;
			}
			this.modules[6][c] = (c % 2 === 0);
		}
	},
	
	setupPositionAdjustPattern : function() {
	
		var pos = QRUtil.getPatternPosition(this.typeNumber);
		
		for (var i = 0; i < pos.length; i++) {
		
			for (var j = 0; j < pos.length; j++) {
			
				var row = pos[i];
				var col = pos[j];
				
				if (this.modules[row][col] !== null) {
					continue;
				}
				
				for (var r = -2; r <= 2; r++) {
				
					for (var c = -2; c <= 2; c++) {
					
						if (Math.abs(r) === 2 || 
                            Math.abs(c) === 2 ||
                            (r === 0 && c === 0) ) {
							this.modules[row + r][col + c] = true;
						} else {
							this.modules[row + r][col + c] = false;
						}
					}
				}
			}
		}
	},
	
	setupTypeNumber : function(test) {
	
		var bits = QRUtil.getBCHTypeNumber(this.typeNumber);
        var mod;
	
		for (var i = 0; i < 18; i++) {
			mod = (!test && ( (bits >> i) & 1) === 1);
			this.modules[Math.floor(i / 3)][i % 3 + this.moduleCount - 8 - 3] = mod;
		}
	
		for (var x = 0; x < 18; x++) {
			mod = (!test && ( (bits >> x) & 1) === 1);
			this.modules[x % 3 + this.moduleCount - 8 - 3][Math.floor(x / 3)] = mod;
		}
	},
	
	setupTypeInfo : function(test, maskPattern) {
	
		var data = (this.errorCorrectLevel << 3) | maskPattern;
		var bits = QRUtil.getBCHTypeInfo(data);
        var mod;
	
		// vertical		
		for (var v = 0; v < 15; v++) {
	
			mod = (!test && ( (bits >> v) & 1) === 1);
	
			if (v < 6) {
				this.modules[v][8] = mod;
			} else if (v < 8) {
				this.modules[v + 1][8] = mod;
			} else {
				this.modules[this.moduleCount - 15 + v][8] = mod;
			}
		}
	
		// horizontal
		for (var h = 0; h < 15; h++) {
	
			mod = (!test && ( (bits >> h) & 1) === 1);
			
			if (h < 8) {
				this.modules[8][this.moduleCount - h - 1] = mod;
			} else if (h < 9) {
				this.modules[8][15 - h - 1 + 1] = mod;
			} else {
				this.modules[8][15 - h - 1] = mod;
			}
		}
	
		// fixed module
		this.modules[this.moduleCount - 8][8] = (!test);
	
	},
	
	mapData : function(data, maskPattern) {
		
		var inc = -1;
		var row = this.moduleCount - 1;
		var bitIndex = 7;
		var byteIndex = 0;
		
		for (var col = this.moduleCount - 1; col > 0; col -= 2) {
	
			if (col === 6) col--;
	
			while (true) {
	
				for (var c = 0; c < 2; c++) {
					
					if (this.modules[row][col - c] === null) {
						
						var dark = false;
	
						if (byteIndex < data.length) {
							dark = ( ( (data[byteIndex] >>> bitIndex) & 1) === 1);
						}
	
						var mask = QRUtil.getMask(maskPattern, row, col - c);
	
						if (mask) {
							dark = !dark;
						}
						
						this.modules[row][col - c] = dark;
						bitIndex--;
	
						if (bitIndex === -1) {
							byteIndex++;
							bitIndex = 7;
						}
					}
				}
								
				row += inc;
	
				if (row < 0 || this.moduleCount <= row) {
					row -= inc;
					inc = -inc;
					break;
				}
			}
		}
		
	}

};

QRCode.PAD0 = 0xEC;
QRCode.PAD1 = 0x11;

QRCode.createData = function(typeNumber, errorCorrectLevel, dataList) {
	
	var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, errorCorrectLevel);
	
	var buffer = new QRBitBuffer();
	
	for (var i = 0; i < dataList.length; i++) {
		var data = dataList[i];
		buffer.put(data.mode, 4);
		buffer.put(data.getLength(), QRUtil.getLengthInBits(data.mode, typeNumber) );
		data.write(buffer);
	}

	// calc num max data.
	var totalDataCount = 0;
	for (var x = 0; x < rsBlocks.length; x++) {
		totalDataCount += rsBlocks[x].dataCount;
	}

	if (buffer.getLengthInBits() > totalDataCount * 8) {
		throw new Error("code length overflow. (" + 
            buffer.getLengthInBits() + 
            ">" +  
            totalDataCount * 8 + 
            ")");
	}

	// end code
	if (buffer.getLengthInBits() + 4 <= totalDataCount * 8) {
		buffer.put(0, 4);
	}

	// padding
	while (buffer.getLengthInBits() % 8 !== 0) {
		buffer.putBit(false);
	}

	// padding
	while (true) {
		
		if (buffer.getLengthInBits() >= totalDataCount * 8) {
			break;
		}
		buffer.put(QRCode.PAD0, 8);
		
		if (buffer.getLengthInBits() >= totalDataCount * 8) {
			break;
		}
		buffer.put(QRCode.PAD1, 8);
	}

	return QRCode.createBytes(buffer, rsBlocks);
};

QRCode.createBytes = function(buffer, rsBlocks) {

	var offset = 0;
	
	var maxDcCount = 0;
	var maxEcCount = 0;
	
	var dcdata = new Array(rsBlocks.length);
	var ecdata = new Array(rsBlocks.length);
	
	for (var r = 0; r < rsBlocks.length; r++) {

		var dcCount = rsBlocks[r].dataCount;
		var ecCount = rsBlocks[r].totalCount - dcCount;

		maxDcCount = Math.max(maxDcCount, dcCount);
		maxEcCount = Math.max(maxEcCount, ecCount);
		
		dcdata[r] = new Array(dcCount);
		
		for (var i = 0; i < dcdata[r].length; i++) {
			dcdata[r][i] = 0xff & buffer.buffer[i + offset];
		}
		offset += dcCount;
		
		var rsPoly = QRUtil.getErrorCorrectPolynomial(ecCount);
		var rawPoly = new QRPolynomial(dcdata[r], rsPoly.getLength() - 1);

		var modPoly = rawPoly.mod(rsPoly);
		ecdata[r] = new Array(rsPoly.getLength() - 1);
		for (var x = 0; x < ecdata[r].length; x++) {
            var modIndex = x + modPoly.getLength() - ecdata[r].length;
			ecdata[r][x] = (modIndex >= 0)? modPoly.get(modIndex) : 0;
		}

	}
	
	var totalCodeCount = 0;
	for (var y = 0; y < rsBlocks.length; y++) {
		totalCodeCount += rsBlocks[y].totalCount;
	}

	var data = new Array(totalCodeCount);
	var index = 0;

	for (var z = 0; z < maxDcCount; z++) {
		for (var s = 0; s < rsBlocks.length; s++) {
			if (z < dcdata[s].length) {
				data[index++] = dcdata[s][z];
			}
		}
	}

	for (var xx = 0; xx < maxEcCount; xx++) {
		for (var t = 0; t < rsBlocks.length; t++) {
			if (xx < ecdata[t].length) {
				data[index++] = ecdata[t][xx];
			}
		}
	}

	return data;

};

module.exports = QRCode;

}},cache={};function require(n){if(!cache[n]){let m={exports:{}};cache[n]=m;modules[n](m,m.exports,require)}return cache[n].exports}return require("./index")})();
function clearRoute(){const u=new URL(location.href);u.searchParams.delete('game');u.searchParams.delete('qr');u.hash='';history.replaceState(null,'',u.href)}
function setRoute(id){const u=new URL(location.href);u.searchParams.delete('qr');u.searchParams.set('game',id);u.hash='';history.replaceState(null,'',u.href)}
function route(){const u=new URL(location.href);const id=u.searchParams.get('game')||u.hash.slice(1);if(u.searchParams.has('qr')){qrPage();return}if(id){const g=games.find(x=>x.id===id.toUpperCase());if(g){detail(g.id);return}app.innerHTML=head('ไม่พบเกม')+'<p>ลิงก์เกมไม่ถูกต้อง กรุณาค้นหาจากคลังเกม</p><button class="gold wide" onclick="go(\'library\')">ดูเกมทั้งหมด</button>';return}render()}
function qrPage(){page='qr';nav();const u=new URL(location.href);u.search='';u.hash='';const base=/^https?:$/.test(u.protocol)?u.href:'';app.innerHTML=head('สร้าง QR Code')+`<p>สำหรับพนักงาน: ใส่ URL เว็บไซต์จริงก่อนพิมพ์ QR</p><input id="base" style="width:100%;padding:12px" placeholder="https://example.com/index.html" value="${esc(base)}"><p><input id="qrsearch" style="width:100%;padding:12px" placeholder="ค้นหาชื่อเกมหรือรหัส" oninput="qrList()"></p><button class="gold wide" onclick="qrList(true)">สร้าง QR ทั้งหมด / เตรียมพิมพ์</button><button class="wide" onclick="window.print()">พิมพ์ / บันทึก PDF</button><p id="qrstatus" role="status"></p><div id="qrlist"></div>`;qrList()}
function gameUrl(id){const u=new URL(document.querySelector('#base').value.trim());if(!['https:','http:'].includes(u.protocol)||u.username||u.password)throw Error('URL ไม่ถูกต้อง');u.hash='';u.searchParams.delete('qr');u.searchParams.set('game',id);return u.href}
function qrCanvas(id){const url=gameUrl(id);const q=new QRLocal(-1,1);q.addData(url);q.make();const n=q.getModuleCount(),scale=6,c=document.createElement('canvas');c.width=c.height=(n+8)*scale;const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle='#000';for(let r=0;r<n;r++)for(let col=0;col<n;col++)if(q.isDark(r,col))ctx.fillRect((col+4)*scale,(r+4)*scale,scale,scale);return c}
function qrList(all=false){const el=document.querySelector('#qrlist'),status=document.querySelector('#qrstatus'),q=document.querySelector('#qrsearch').value.toLowerCase();el.innerHTML='';let list=games.filter(g=>all||g.name.toLowerCase().includes(q)||g.id.toLowerCase().includes(q));try{gameUrl('BG001')}catch(e){status.textContent='กรุณาใส่ URL เว็บไซต์จริง (http หรือ https)';return}status.textContent=`${list.length} รายการ`;for(const g of list){const item=document.createElement('section');item.className='qrlabel';const name=document.createElement('strong');name.textContent=g.name;item.append(name);try{const c=qrCanvas(g.id);item.append(c);const id=document.createElement('small');id.textContent=g.id;item.append(id);const b=document.createElement('button');b.textContent='ดาวน์โหลด PNG';b.onclick=()=>{const a=document.createElement('a');a.href=c.toDataURL();a.download=g.id+'.png';a.click()};item.append(b)}catch(e){item.append('สร้าง QR ไม่สำเร็จ: URL ยาวเกินไป')}el.append(item)}}
route();