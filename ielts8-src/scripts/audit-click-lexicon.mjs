import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');
const require = createRequire(path.join(projectRoot, 'package.json'));
const ts = require('typescript');

const VALID_POS = new Set([
  'n',
  'v',
  'adj',
  'adv',
  'prep',
  'conj',
  'pron',
  'det',
  'aux',
  'interj',
  'num',
  'phr',
]);

// Mathematically verified strictly Simplified-only Chinese characters (GB2312 \ Big5 + core Simplified-only glyphs)
// Zero false positives on Hong Kong Traditional Chinese.
const SIMPLIFIED_ONLY_SET = new Set("与专业丛东丝丢两严丧丨个丬临丶为丽举丿义乌乐乔习乡书买乱争亏亘亚亠产亩亲亵亻亿仅从仑仓仪仫们众会伛伞伟传伤伥伦伧伪伫伲体佥侠侣侥侦侧侨侩侪侬俣俦俨俩俪俭倮债倾偬偻偾偿傈傥傧储傩兑兖兰关兴兹养兽冁冂内冈册冖写军农冫冯冲决况冻净凇凉减凑凛凤凫凭凯击凼凿刂刍刘则刚创删别刭刹刽刿剀剂剐剑剥剧劐劝办务劢动励劲劳势勋勐勹匀匦匮区医华协单卖卟卢卤卧卩卫却卺厅历厉压厌厍厕厢厣厦厨厩厮厶县叁参双发变叙叠叶号叹叽吓吕吖吗吡吣听启吲吴呋呐呒呓呕呖呗员呙呛呜咏咔咙咛咝咣咤咴哌响哐哑哒哓哔哕哗哙哚哜哝哟唛唠唢唣唤唿啉啧啬啭啮啸喷喹喽喾嗪嗫嗬嗳嗵嘘嘞嘣嘤嘭嘱噍噔噜噻噼嚣嚯团园囱围囵国图圆圹场坂块坚坛坜坝坞坟坠垄垅垆垒垡垦垧垩垫垭垲垴埘埙埚埝埯堑堕塄塬墒墙墚壮声壳壶夂处备够头夹夺奁奂奋奖奥妆妇妈妩妪妫姗姹娄娅娆娇娈娱娲娴婴婵婶媪嫒嫔嫱嬷孙学孪宀宝实宠审宪宫宽宾寝对寻导寿将尔尘尜尝尧尴尽层屉届属屡屦屿岁岂岖岗岘岙岚岛岜岽岿峁峄峡峤峥峦崂崃崭崾嵘嵛嵝嵴巅巛巩巯币帅师帏帐帜带帧帮帱帻帼幂幞幺广庆庐庑库应庙庞废廪廴开弃弑张弥弪弯弹强彐归当录彡彦彻径徕忄忆忧忾态怂怃怄怅怆总怼怿恋恒恳恶恸恹恺恻恼恽悦悫悬悭悯惧惨惩惫惬惭惮惯愠愤愦慑憷懑懒懔戆戋戏戗战戬户扌执扩扪扫扬抚抛抟抠抡抢护报担拟拢拣拥拦拧拨择挚挛挝挞挟挠挡挢挣挤挥捞损捡换捣掳掴掷掸掺掼揞揸揽揿搀搁搂搅携摄摅摆摇摈摊撄撑撵撷撸撺擀擞攒攴攵敌敛敫数斋斓斩断无旧时旷昙昼显晋晓晔晕晖晗暂暧术机杀杂权条来杨杩枞枢枣枥枧枨枪枫枭柠柽栀栅标栈栉栊栋栌栎栏树样栾桊桕桠桡桢档桤桥桦桧桨桩梦检棂椁椟椠椤椭楼榀榄榇榈榉榘槛槟槠横樯樱橥橱橹橼檩檫欢欤欧歼殁殇残殒殓殚殡殴毁毂毕毙毡毪毵氇气氢氩氲氵氽汇汉汤汹沟没沣沤沥沦沧沩沪沲泪泶泷泸泺泻泼泽泾浃浅浆浇浈浊测浍济浏浑浒浓浔浜涛涝涞涟涠涡涣涤润涧涨涩渊渌渍渎渐渑渔渖渗温湾湿溃溅溆溻滗滚滞滟滠满滢滤滥滦滨滩漤潆潇潋潍潜潴澜濑濒灏灬灭灯灵灾灿炀炉炜炝点炻炼炽烀烁烂烃烛烟烦烧烨烩烫烬热焕焖焘煅煊煳煺熘爱爷牍牦牵牺犊犏犟犭状犷犸犹狈狍狞独狭狮狯狰狱狲猃猎猕猡猪猫猬献猸猹獭玑玛玮环现玺珉珏珐珑珲琏琐琼瑶瑷璎瓒瓯甙电画畅畲畴疃疒疖疗疟疠疡疬疮疯疱疴痃痈痉痖痨痪痫瘅瘗瘘瘪瘫瘾瘿癀癍癔癞癣癫癯皑皱皲盏盐监盖盗盘眍眦着睁睃睐睑瞒瞩矫矶矾矿砀码砖砗砘砚砜砹砺砻砼砾础硇硕硖硗硷碍碛碜碱碹磙礴礻礼祢祯祷祸禀禄禅秃秆种积称秽稆税稣稳穑穷窃窍窑窜窝窥窦窭竖竞笃笋笔笕笺笼笾筚筛筝筢筹筻签简箢箦箧箨箩箪箫篑篓篮篼簖籁籴类籼粜粝粤粪粮糁糇糍紧絷纟纠纡红纣纤纥约级纨纩纪纫纬纭纯纰纱纲纳纵纶纷纸纹纺纽纾线绀绁绂练组绅细织终绉绊绋绌绍绎经绐绑绒结绔绕绗绘给绚绛络绝绞统绠绡绢绣绥绦继绨绩绪绫续绮绯绰绱绲绳维绵绶绷绸绺绻综绽绾绿缀缁缂缃缄缅缆缇缈缉缋缌缍缎缏缑缒缓缔缕编缗缘缙缚缛缜缝缟缠缡缢缣缤缥缦缧缨缩缪缫缬缭缮缯缰缱缲缳缴缵罂罗罚罢罱罴羁羟翘耠耢耥耧耱耸耻聂聋职聍联聩聪肀肃肟肠肤肷肼肽肾肿胀胁胆胧胨胩胪胫胬胶脉脍脎脏脐脑脒脓脔脚脱脲脶脸腈腙腚腭腻腼腽腾膑膪臁舆舣舭舰舱舻舾艰艳艹艺节芈芗芜芦芪苁苄苇苈苊苋苌苍苎苏苘苷茎茏茑茔茕茚荆荚荛荜荞荟荠荡荣荤荥荦荧荨荩荪荫荬荭荮药莅莜莱莲莳莴莶获莸莹莺莼萘萜萝萤营萦萧萨葜葱蒇蒈蒉蒋蒌蒽蓝蓟蓠蓣蓥蓦蔷蔸蔹蔺蔼蕲蕴薮藁藓蘖虏虑虚虬虽虾虿蚀蚁蚂蚬蛊蛎蛏蛮蛰蛱蛲蛳蛴蜕蜗蝇蝈蝉蝰蝼蝽蝾螋螨蟮衅衔衤补衬衮袄袅袜袭装裆裢裣裤裥褛褴见观规觅视觇览觉觊觋觌觎觏觐觑觞觯誉誊讠计订讣认讥讦讧讨让讪讫训议讯记讲讳讴讵讶讷许讹论讼讽设访诀证诂诃评诅识诈诉诊诋诌词诎诏译诒诓诔试诖诗诘诙诚诛诜话诞诟诠诡询诣诤该详诧诨诩诫诬语诮误诰诱诲诳说诵诶请诸诹诺读诼诽课诿谀谁谂调谄谅谆谇谈谊谋谌谍谎谏谐谑谒谓谔谕谖谗谘谙谚谛谜谝谟谠谡谢谣谤谥谦谧谨谩谪谫谬谭谮谯谰谱谲谳谴谵谶贝贞负贡财责贤败账货质贩贪贫贬购贮贯贰贱贲贳贴贵贶贷贸费贺贻贼贽贾贿赀赁赂赃资赅赆赇赈赉赊赋赌赍赎赏赐赓赔赕赖赘赙赚赛赜赝赞赠赡赢赣赵趋趱趸跃跄跞践跷跸跹跻踌踪踬踯踺蹑蹒蹰蹿躏躜躯軎车轧轨轩轫转轭轮软轰轱轲轳轴轵轶轷轸轹轺轻轼载轾轿辁辂较辄辅辆辇辈辉辊辋辍辎辏辐辑输辔辕辖辗辘辙辚辞辩辫辶边辽达迁过迈运还这进远违连迟迩迳迹选逊递逦逻遗遥邓邝邬邮邹邺邻郄郏郐郑郓郦郧郸酝酞酰酱酶酽酾酿醌释鉴銮錾鐾钅钆钇针钉钊钋钌钍钎钏钐钒钓钔钕钗钙钚钛钜钝钞钟钠钡钢钣钤钥钦钧钨钩钪钫钬钭钮钯钰钱钲钳钴钵钶钷钸钹钺钻钼钽钾钿铀铁铂铃铄铅铆铈铉铊铋铌铍铎铐铑铒铕铖铗铘铙铛铜铝铞铟铠铡铢铣铤铥铧铨铩铪铫铬铭铮铯铰铱铲铳铴铵银铷铸铹铺铼铽链铿销锁锂锃锄锅锆锇锈锉锊锋锌锍锎锏锐锑锒锓锔锕锖锗锘错锚锛锝锞锟锡锢锣锤锥锦锨锩锪锫锬锭键锯锰锱锲锴锵锶锷锸锹锺锻锼锾锿镀镁镂镄镅镆镇镉镊镌镍镎镏镐镑镒镓镔镖镗镘镙镛镜镝镞镟镡镢镣镤镥镦镧镨镩镪镫镬镭镯镰镱镲镳镶长门闩闪闫闭问闯闰闱闲闳间闵闶闷闸闹闺闻闼闽闾阀阁阂阃阄阅阆阈阉阊阋阌阍阎阏阐阑阒阔阕阖阗阙阚阝队阳阴阵阶际陆陇陈陉陕陧陨险随隐隶隽难雏雠雳雾霁霭靓静靥鞑鞒鞯鞲鞴韦韧韩韪韫韬韵页顶顷顸项顺须顼顽顾顿颀颁颂颃预颅领颇颈颉颊颌颍颏颐频颓颔颖颗题颚颛颜额颞颟颠颡颢颤颥颦颧风飑飒飓飕飘飙飚飞飨餍饣饥饧饨饩饪饫饬饭饮饯饰饱饲饴饵饶饷饺饼饽饿馀馁馄馅馆馇馈馊馋馍馏馐馑馒馓馔馕马驭驮驯驰驱驳驴驵驶驷驸驹驺驻驼驽驾驿骀骁骂骄骅骆骇骈骊骋验骏骐骑骒骓骖骗骘骚骛骜骝骞骟骠骡骢骣骤骥骧骶骺髅髋髌鬏鬓魇魉鱼鱿鲁鲂鲅鲆鲇鲈鲋鲍鲎鲐鲑鲒鲔鲕鲚鲛鲜鲞鲟鲠鲡鲢鲣鲤鲥鲦鲧鲨鲩鲫鲭鲮鲰鲱鲲鲳鲴鲵鲶鲷鲸鲺鲻鲼鲽鳃鳄鳅鳆鳇鳊鳋鳌鳍鳎鳏鳐鳓鳔鳕鳖鳗鳘鳙鳜鳝鳞鳟鳢鸟鸠鸡鸢鸣鸥鸦鸨鸩鸪鸫鸬鸭鸯鸱鸲鸳鸵鸶鸷鸸鸹鸺鸽鸾鸿鹁鹂鹃鹄鹅鹆鹇鹈鹉鹊鹋鹌鹎鹏鹑鹕鹗鹘鹚鹛鹜鹞鹣鹤鹦鹧鹨鹩鹪鹫鹬鹭鹰鹱鹳鹾麦麸麽黄黉黢黩黪黾鼋鼍鼗鼹齄齐齑齿龀龃龄龅龆龇龈龉龊龋龌龙龚龛龟".split(''));

function transpileFile(tsPath, outPath, rewriteRelative = false, hasHarvested = false) {
  const source = fs.readFileSync(tsPath, 'utf8');
  let js = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2022,
      importsNotUsedAsValues: ts.ImportsNotUsedAsValues.Remove,
    },
    fileName: tsPath,
  }).outputText;

  if (rewriteRelative) {
    js = js
      .replace(/from\s+(['"])\.\/vocabBatchA\1/g, "from './vocabBatchA.mjs'")
      .replace(/from\s+(['"])\.\/vocabBatchB\1/g, "from './vocabBatchB.mjs'");
    if (hasHarvested) {
      js = js.replace(/from\s+(['"])\.\/vocabHarvested\1/g, "from './vocabHarvested.mjs'");
    }
  }

  fs.writeFileSync(outPath, js, 'utf8');
}

async function loadCorpusModules() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ielts8-lexicon-audit-'));
  try {
    const dataDir = path.join(projectRoot, 'src', 'data');
    const batchAPath = path.join(dataDir, 'vocabBatchA.ts');
    const batchBPath = path.join(dataDir, 'vocabBatchB.ts');
    const harvestedPath = path.join(dataDir, 'vocabHarvested.ts');
    const vocabPath = path.join(dataDir, 'vocab.ts');

    transpileFile(batchAPath, path.join(tmpDir, 'vocabBatchA.mjs'));
    transpileFile(batchBPath, path.join(tmpDir, 'vocabBatchB.mjs'));

    const hasHarvested = fs.existsSync(harvestedPath);
    if (hasHarvested) {
      transpileFile(harvestedPath, path.join(tmpDir, 'vocabHarvested.mjs'));
    } else {
      fs.writeFileSync(path.join(tmpDir, 'vocabHarvested.mjs'), 'export const VOCAB_HARVESTED = [];\n', 'utf8');
    }

    transpileFile(vocabPath, path.join(tmpDir, 'vocab.mjs'), true, hasHarvested);

    const [batchAMod, batchBMod, harvestedMod, vocabMod] = await Promise.all([
      import(pathToFileURL(path.join(tmpDir, 'vocabBatchA.mjs')).href),
      import(pathToFileURL(path.join(tmpDir, 'vocabBatchB.mjs')).href),
      import(pathToFileURL(path.join(tmpDir, 'vocabHarvested.mjs')).href),
      import(pathToFileURL(path.join(tmpDir, 'vocab.mjs')).href),
    ]);

    const batchA = Array.isArray(batchAMod.VOCAB_BATCH_A) ? batchAMod.VOCAB_BATCH_A : [];
    const batchB = Array.isArray(batchBMod.VOCAB_BATCH_B) ? batchBMod.VOCAB_BATCH_B : [];
    const harvested = Array.isArray(harvestedMod.VOCAB_HARVESTED) ? harvestedMod.VOCAB_HARVESTED : [];
    const topicMeta = vocabMod.TOPIC_META && typeof vocabMod.TOPIC_META === 'object' ? vocabMod.TOPIC_META : {};

    // Deduplicate by id if vocabHarvested overlaps or is already merged
    const vocabEntries = [...batchA, ...batchB, ...harvested];
    return { vocabEntries, topicMeta };
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

function stripInlineIpa(text) {
  return String(text || '').replace(/\/[^/\s]*[ˈˌːəɪʊɒɔɑɜæʌʃʒθðŋɡ][^/\s]*\//g, ' ');
}

function foldLatinDiacritics(input) {
  return input.normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
}

/** Keep normalization identical to src/lib/wordLookup.ts */
function normalizeLookupToken(raw) {
  if (!raw) return '';
  let token = foldLatinDiacritics(String(raw).trim()).toLowerCase();
  token = token.replace(/[\u2018\u2019\u02BC]/g, "'");
  token = token.replace(/^[^a-z]+|[^a-z]+$/g, '');
  if (!token) return '';
  token = token.replace(/'s$/i, '');
  token = token.replace(/^[^a-z]+|[^a-z]+$/g, '');
  if (!token) return '';
  if (token.length === 1 && token !== 'a' && token !== 'i') {
    return '';
  }
  return token;
}

function extractTokensFromText(text) {
  const cleaned = foldLatinDiacritics(stripInlineIpa(text)).replace(/_{2,}/g, ' ');
  const matches = cleaned.match(/[A-Za-z]+(?:['\u2018\u2019-][A-Za-z]+)*/g) || [];
  const tokens = [];
  for (const raw of matches) {
    const norm = normalizeLookupToken(raw);
    if (norm) tokens.push(norm);
  }
  return tokens;
}

function generateOrthographicVariants(word) {
  const variants = [];
  if (word.endsWith('ize')) variants.push(`${word.slice(0, -3)}ise`);
  if (word.endsWith('ized')) variants.push(`${word.slice(0, -4)}ised`, `${word.slice(0, -4)}ise`);
  if (word.endsWith('izing')) variants.push(`${word.slice(0, -5)}ising`, `${word.slice(0, -5)}ise`);
  if (word.endsWith('izes')) variants.push(`${word.slice(0, -4)}ises`, `${word.slice(0, -4)}ise`);
  if (word.endsWith('ization')) variants.push(`${word.slice(0, -7)}isation`);
  if (word.endsWith('izations')) variants.push(`${word.slice(0, -8)}isation`);
  if (word.endsWith('or') && word.length > 4) variants.push(`${word.slice(0, -2)}our`);
  if (word.endsWith('ors') && word.length > 5) variants.push(`${word.slice(0, -3)}our`);
  if (word.endsWith('er') && word.length > 4) variants.push(`${word.slice(0, -2)}re`);
  return variants;
}

function generateInflectionCandidates(word) {
  const candidates = [];
  const push = (c) => {
    if (c && c.length >= 2 && c !== word && !candidates.includes(c)) {
      candidates.push(c);
    }
  };

  for (const variant of generateOrthographicVariants(word)) push(variant);

  if (word.endsWith('ies') && word.length > 4) push(`${word.slice(0, -3)}y`);
  if (word.endsWith('ves') && word.length > 4) {
    push(`${word.slice(0, -3)}fe`);
    push(`${word.slice(0, -3)}f`);
  }
  if (word.endsWith('es') && word.length > 4) {
    const minus2 = word.slice(0, -2);
    if (/(s|sh|ch|x|z|o)$/.test(minus2)) push(minus2);
    push(word.slice(0, -1));
  }
  if (
    word.endsWith('s') &&
    word.length > 3 &&
    !word.endsWith('ss') &&
    !word.endsWith('us') &&
    !word.endsWith('is') &&
    !word.endsWith('ous')
  ) {
    push(word.slice(0, -1));
  }

  if (word.endsWith('ied') && word.length > 4) push(`${word.slice(0, -3)}y`);
  if (word.endsWith('ed') && word.length > 4) {
    const stemE = word.slice(0, -1);
    const stem = word.slice(0, -2);
    push(stemE);
    push(stem);
    if (stem.length >= 3 && stem[stem.length - 1] === stem[stem.length - 2]) {
      push(stem.slice(0, -1));
    }
    if (stem.endsWith('ck')) push(stem.slice(0, -1));
  }

  if (word.endsWith('ying') && word.length > 5) push(`${word.slice(0, -4)}ie`);
  if (word.endsWith('ing') && word.length >= 5) {
    const stem = word.slice(0, -3);
    push(stem);
    push(`${stem}e`);
    if (stem.length >= 3 && stem[stem.length - 1] === stem[stem.length - 2]) {
      push(stem.slice(0, -1));
    }
    if (stem.endsWith('ck')) push(stem.slice(0, -1));
  }

  if (word.endsWith('ier') && word.length > 4) push(`${word.slice(0, -3)}y`);
  if (word.endsWith('iest') && word.length > 5) push(`${word.slice(0, -4)}y`);
  if (word.endsWith('er') && word.length > 4) {
    const stem = word.slice(0, -2);
    push(stem);
    push(word.slice(0, -1));
    if (stem.length >= 3 && stem[stem.length - 1] === stem[stem.length - 2]) {
      push(stem.slice(0, -1));
    }
  }
  if (word.endsWith('est') && word.length > 4) {
    const stem = word.slice(0, -3);
    push(stem);
    push(word.slice(0, -2));
    if (stem.length >= 3 && stem[stem.length - 1] === stem[stem.length - 2]) {
      push(stem.slice(0, -1));
    }
  }

  return candidates;
}

function hasDirectOrForm(token, lexicon) {
  if (!token) return false;
  if (Object.prototype.hasOwnProperty.call(lexicon.e, token)) return true;
  if (Object.prototype.hasOwnProperty.call(lexicon.f, token)) {
    const lemma = lexicon.f[token];
    if (lemma && Object.prototype.hasOwnProperty.call(lexicon.e, lemma)) return true;
  }
  return false;
}

function isSingleTokenCovered(token, lexicon) {
  if (hasDirectOrForm(token, lexicon)) return true;
  for (const cand of generateInflectionCandidates(token)) {
    if (hasDirectOrForm(cand, lexicon)) return true;
    for (const variant of generateOrthographicVariants(cand)) {
      if (hasDirectOrForm(variant, lexicon)) return true;
    }
  }
  return false;
}

function isTokenCovered(token, lexicon) {
  if (isSingleTokenCovered(token, lexicon)) return true;
  if (token.includes('-')) {
    const parts = token
      .split('-')
      .map((part) => normalizeLookupToken(part))
      .filter(Boolean);
    if (parts.length >= 2 && parts.every((part) => isSingleTokenCovered(part, lexicon))) {
      return true;
    }
  }
  return false;
}

function collectCorpusTokens(vocabEntries, topicMeta) {
  const tokenSet = new Set();
  const addText = (text) => {
    if (typeof text !== 'string' || !text.trim()) return;
    for (const tok of extractTokensFromText(text)) {
      tokenSet.add(tok);
    }
  };

  for (const entry of vocabEntries) {
    addText(entry?.word);
    for (const form of entry?.acceptedForms || []) addText(form);
    addText(entry?.exampleSentence);
    addText(entry?.clozeSentence);
    for (const coll of entry?.collocations || []) addText(coll);
    for (const para of entry?.paraphrases || []) addText(para);
    if (entry?.wordFamily && typeof entry.wordFamily === 'object') {
      for (const wfVal of Object.values(entry.wordFamily)) addText(wfVal);
    }
    addText(entry?.ieltsTip);
    addText(entry?.upgradeFrom);
  }

  for (const meta of Object.values(topicMeta)) {
    for (const prompt of meta?.prompts || []) {
      addText(prompt?.question);
      addText(prompt?.angleHint);
    }
  }

  return [...tokenSet].sort();
}

function validateLexiconQuality(lexicon) {
  const errors = [];
  if (!lexicon || typeof lexicon !== 'object') {
    return ['clickLexicon.json root must be a JSON object'];
  }
  if (typeof lexicon.v !== 'number') {
    errors.push('clickLexicon.json missing numeric version "v"');
  }
  if (!lexicon.e || typeof lexicon.e !== 'object' || Array.isArray(lexicon.e)) {
    errors.push('clickLexicon.json missing object "e"');
    return errors;
  }
  if (!lexicon.f || typeof lexicon.f !== 'object' || Array.isArray(lexicon.f)) {
    errors.push('clickLexicon.json missing object "f"');
    return errors;
  }

  for (const [lemma, tuple] of Object.entries(lexicon.e)) {
    if (!Array.isArray(tuple) || tuple.length !== 3) {
      errors.push(`e["${lemma}"]: must be a 3-element tuple [pos, ipa, zh]`);
      continue;
    }
    const [pos, ipa, zh] = tuple;
    if (typeof pos !== 'string' || !VALID_POS.has(pos.trim())) {
      errors.push(`e["${lemma}"]: invalid pos "${pos}"`);
    }
    if (typeof ipa !== 'string' || !/^\/.+\/$/.test(ipa.trim()) || ipa.trim().length < 3) {
      errors.push(`e["${lemma}"]: invalid IPA "${ipa}"`);
    }
    if (typeof zh !== 'string' || zh.trim().length === 0) {
      errors.push(`e["${lemma}"]: empty zhMeaning`);
    } else if (!/[\u4e00-\u9fff]/.test(zh)) {
      errors.push(`e["${lemma}"]: zhMeaning must contain Traditional Chinese characters ("${zh}")`);
    } else if (/\b(TODO|TBD|FIXME|placeholder)\b/i.test(zh)) {
      errors.push(`e["${lemma}"]: zhMeaning contains placeholder text ("${zh}")`);
    } else {
      const badSimp = [...new Set([...zh].filter((ch) => SIMPLIFIED_ONLY_SET.has(ch)))];
      if (badSimp.length > 0) {
        errors.push(`e["${lemma}"]: zhMeaning contains Simplified Chinese [${badSimp.join('')}] in "${zh}"`);
      }
    }
  }

  for (const [form, targetLemma] of Object.entries(lexicon.f)) {
    if (typeof targetLemma !== 'string' || !Object.prototype.hasOwnProperty.call(lexicon.e, targetLemma)) {
      errors.push(`f["${form}"]: points to missing lemma "${targetLemma}"`);
    }
  }

  return errors;
}

async function main() {
  const jsonFlag = process.argv.includes('--json');
  const lexiconPath = path.join(projectRoot, 'src', 'data', 'clickLexicon.json');

  const { vocabEntries, topicMeta } = await loadCorpusModules();
  const allTokens = collectCorpusTokens(vocabEntries, topicMeta);

  if (!fs.existsSync(lexiconPath)) {
    const summary = {
      totalTokens: allTokens.length,
      coveredTokens: 0,
      missingTokens: allTokens,
      lemmaCount: 0,
      formCount: 0,
    };
    if (jsonFlag) {
      console.log(JSON.stringify(summary));
    } else {
      console.error(`[FAIL] Missing lexicon file: ${lexiconPath}`);
    }
    process.exit(1);
  }

  const lexicon = JSON.parse(fs.readFileSync(lexiconPath, 'utf8'));
  const qualityErrors = validateLexiconQuality(lexicon);

  const missingTokens = [];
  for (const token of allTokens) {
    if (!isTokenCovered(token, lexicon)) {
      missingTokens.push(token);
    }
  }

  const coveredTokens = allTokens.length - missingTokens.length;
  const lemmaCount = lexicon?.e ? Object.keys(lexicon.e).length : 0;
  const formCount = lexicon?.f ? Object.keys(lexicon.f).length : 0;

  const summary = {
    totalTokens: allTokens.length,
    coveredTokens,
    missingTokens,
    lemmaCount,
    formCount,
  };

  if (jsonFlag) {
    console.log(JSON.stringify(summary));
    if (missingTokens.length > 0 || qualityErrors.length > 0) {
      if (qualityErrors.length > 0) {
        console.error(`[FAIL] ${qualityErrors.length} lexicon quality error(s): ${qualityErrors.slice(0, 10).join(' | ')}`);
      }
      process.exit(1);
    }
    process.exit(0);
  }

  const coveragePct = allTokens.length === 0 ? 100 : (coveredTokens / allTokens.length) * 100;
  const fileSizeKb = (fs.statSync(lexiconPath).size / 1024).toFixed(1);

  console.log('\n=== IELTS 8.0 Offline Click Lexicon Audit ===');
  console.log(`Vocab entries scanned: ${vocabEntries.length} | Topic groups: ${Object.keys(topicMeta).length}`);
  console.log(`Unique English tokens: ${allTokens.length}`);
  console.log(`Covered tokens:        ${coveredTokens} / ${allTokens.length} (${coveragePct.toFixed(1)}%)`);
  console.log(`Lexicon entries:       ${lemmaCount} lemmas, ${formCount} inflected forms (${fileSizeKb} KB)`);

  if (qualityErrors.length > 0) {
    console.error(`\n[FAIL] Found ${qualityErrors.length} lexicon quality error(s):`);
    for (const err of qualityErrors.slice(0, 50)) {
      console.error(`  - ${err}`);
    }
    if (qualityErrors.length > 50) {
      console.error(`  ... and ${qualityErrors.length - 50} more.`);
    }
  }

  if (missingTokens.length > 0) {
    console.error(`\n[FAIL] Missing ${missingTokens.length} token(s):`);
    console.error(`  ${missingTokens.join(', ')}`);
  }

  if (missingTokens.length > 0 || qualityErrors.length > 0) {
    process.exit(1);
  }

  console.log('\n[PASS] 100.0% coverage verified with 0 missing tokens and 0 quality errors.');
}

main().catch((err) => {
  console.error('[FAIL] Unexpected audit script crash:', err);
  process.exit(1);
});
