export const COPY = {
  TITLE: 'SLEEPLESS',
  HINT: '拖曳轉動島嶼\n轉一圈即係一日',
  FACT_LABELS: {
    goFor: '為咗',
    stayFor: '留低睇',
    bring: '記得帶',
  },
  BUTTONS: {
    nextPrefix: '下一站：',
    backToCity: '返回城市',
  },
  CLOCK_LINES: [
    { hour: 0, text: '尾班車走咗，雪仲落緊。' },
    { hour: 2, text: '整條街得返幾盞廚房燈。' },
    { hour: 4.5, text: '除雪車、早班司機、同你。' },
    { hour: 6.5, text: '高樓屋頂最先接到陽光。' },
    { hour: 9, text: '每個人都喺同一時間趕車。' },
    { hour: 12, text: '每張長凳都坐滿曬人。' },
    { hour: 15, text: '磚牆開始泛起暖色。' },
    { hour: 17.5, text: '河面同海灣變成金色。' },
    { hour: 19.5, text: '窗燈一盞接一盞亮起。' },
    { hour: 21, text: '大街唔需要路燈都夠光。' },
    { hour: 23, text: '今夜無人打算早返。' },
  ],
  ISLANDS: [
    {
      id: 'yamagata',
      name: '山形站東口',
      subtitle: 'Day 1–3 · 山形',
      defaultHour: 19.5,
      places: [
        {
          id: 'yamagata-east',
          name: '站東口',
          hour: 16,
          line: '到站嗰刻，雪味已經喺空氣度。',
          facts: {
            goFor: '落高速巴士直行入酒店',
            stayFor: '東口廣場第一陣冬風',
            bring: '防滑鞋底同輕便大褸',
          },
        },
        {
          id: 'yamagata-zao-bus',
          name: '藏王巴士站',
          hour: 8,
          line: '樹冰要趁早。',
          facts: {
            goFor: '頭班巴士直上藏王溫泉纜車',
            stayFor: '山頂晴朗一刻嘅樹冰群',
            bring: '防風頸巾同暖包',
          },
        },
        {
          id: 'yamagata-yamagyu',
          name: '山牛街',
          hour: 19.5,
          line: '今晚食肉，星期三照開。',
          facts: {
            goFor: '山形牛炭火燒肉',
            stayFor: '雪夜入面暖笠笠嘅炭香',
            bring: '提早確認嘅訂位紀錄',
          },
        },
      ],
    },
    {
      id: 'ginzan',
      name: '銀山溫泉',
      subtitle: 'Day 3 · 尾花澤',
      defaultHour: 17.5,
      places: [
        {
          id: 'ginzan-onsen-st',
          name: '溫泉街',
          hour: 17.5,
          line: '燈一盞盞亮，雪一片片落。',
          facts: {
            goFor: '煤氣燈著起嘅魔幻藍調黃昏',
            stayFor: '木造旅館倒映喺銀山川',
            bring: '相機同唔怕濕嘅手套',
          },
        },
        {
          id: 'ginzan-romankan',
          name: '大正浪漫館',
          hour: 11,
          line: '著住和服，行慢啲。',
          facts: {
            goFor: '換上大正風和服漫步石橋',
            stayFor: '接駁車前最後一杯熱茶',
            bring: '冬季接駁巴士預約憑證',
          },
        },
      ],
    },
    {
      id: 'sendai',
      name: '仙台站西口',
      subtitle: 'Day 4–6 · 仙台',
      defaultHour: 19,
      places: [
        {
          id: 'sendai-west',
          name: '站西口',
          hour: 17,
          line: '行李放低，肚餓先講。',
          facts: {
            goFor: '落新幹線幾分鐘即到酒店',
            stayFor: '天橋望出去嘅車站夜色',
            bring: '輕裝出門嘅小袋',
          },
        },
        {
          id: 'sendai-ichibancho',
          name: '一番町',
          hour: 19,
          line: '牛舌厚切，排隊值得。',
          facts: {
            goFor: '善治郎厚切炭燒牛舌',
            stayFor: '拱廊街燈火同飯後散步',
            bring: '空肚同少少耐性',
          },
        },
        {
          id: 'sendai-morning',
          name: '早餐街',
          hour: 9,
          line: '買完手信，趕去機場。',
          facts: {
            goFor: '車站附近熱辣辣嘅最後早餐',
            stayFor: '掃齊毛豆奶昔同牛舌手信',
            bring: '預留中午出發去機場嘅時間',
          },
        },
      ],
    },
    {
      id: 'matsushima',
      name: '松島海岸',
      subtitle: 'Day 5 · 宮城',
      defaultHour: 10,
      places: [
        {
          id: 'matsushima-pier',
          name: '遊覽船碼頭',
          hour: 10,
          line: '冬天收船早，趕頭班。',
          facts: {
            goFor: '坐船穿梭松島灣群島',
            stayFor: '甲板迎面吹來嘅海風',
            bring: '保暖帽同留意冬季尾班船時間',
          },
        },
        {
          id: 'matsushima-godaido',
          name: '五大堂',
          hour: 12.5,
          line: '蠔之後先去睇橋。',
          facts: {
            goFor: '即燒肥美松島生蠔午餐',
            stayFor: '漫步瑞巖寺同朱紅福浦橋',
            bring: '好行嘅波鞋同胃口',
          },
        },
      ],
    },
    {
      id: 'fox',
      name: '藏王狐狸村',
      subtitle: 'Day 4 · 白石',
      defaultHour: 11,
      places: [
        {
          id: 'fox-morning',
          name: '抱狐狸',
          hour: 11,
          line: '先到先得。',
          facts: {
            goFor: '11:00 抱狐狸體驗同雪地近距離睇狐狸',
            stayFor: '毛茸茸打瞌睡嘅白雪狐群',
            bring: '現金買入場券同收好吊飾',
          },
        },
        {
          id: 'fox-afternoon',
          name: '下午場',
          hour: 14,
          line: '再抱一次，下一班車等你。',
          facts: {
            goFor: '14:00 第二場體驗同慢行園區',
            stayFor: '趕 15:00 回程循環巴士返白石藏王',
            bring: '唔好伸手餵食，乖乖聽工作人員指示',
          },
        },
      ],
    },
  ],
};
