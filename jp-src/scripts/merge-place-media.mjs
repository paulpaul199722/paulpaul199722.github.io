#!/usr/bin/env node
/**
 * Repeatable, deterministic merger for all 52 Tohoku places' verified local photography
 * and HK/TW Instagram Reels.
 *
 * Reads:
 *   - 52 JSON files from scratch/jp_media/places/*.json
 *   - Existing jp-src/src/data/igVault.json
 *   - Local JPEG files in jp-src/public/images/places/<placeId>/*.jpg
 *
 * Writes:
 *   - jp-src/src/data/placeMediaData.ts
 *   - jp-src/src/data/igVault.json
 *
 * Usage:
 *   node scripts/merge-place-media.mjs
 *   node scripts/merge-place-media.mjs --scratch-dir=/custom/path
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const JP_SRC_ROOT = path.resolve(__dirname, '..');
const SRC_DATA_DIR = path.join(JP_SRC_ROOT, 'src', 'data');
const PUBLIC_PLACES_DIR = path.join(JP_SRC_ROOT, 'public', 'images', 'places');
const VAULT_PATH = path.join(SRC_DATA_DIR, 'igVault.json');
const PLACE_MEDIA_PATH = path.join(SRC_DATA_DIR, 'placeMediaData.ts');

const DEFAULT_SCRATCH_DIR =
  '/Users/paul/.gemini/antigravity/brain/ef4f8c37-30ea-41a3-8937-8e9dd383cbb2/scratch/jp_media/places';

const EXPECTED_PLACE_COUNT = 52;
const EXPECTED_FOOD_COUNT = 26;
const EXPECTED_SHARED_GROUP_COUNT = 3;
const EXPECTED_SHARED_LINK_COUNT = 18;
const MIN_PHOTOS_PER_PLACE = 10;
const MIN_HK_TW_REELS_PER_PLACE = 3;
const MIN_PHOTO_BYTES = 12288;

const IG_URL_RE = /^https:\/\/www\.instagram\.com\/(reel|p)\/[A-Za-z0-9_-]+\/?$/;
const HANDLE_RE = /^@[A-Za-z0-9._]+$/;
const NOISE_TAG_RE = /(reel|post|中文未確認|未確認|重用|連結|https?:\/\/)/i;
const EMOJI_RE = /(?:\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F|[\u{1F000}-\u{1FAFF}])/gu;
const JP_KANA_RE = /[\u3040-\u309F\u30A0-\u30FA\u30FC-\u30FF]/;

// Unambiguous Simplified-Chinese-only characters (non-Big5 + clear SC variants)
const SIMPLIFIED_ONLY_RE =
  /[这为发车门东长时点间机楼馆栈风汤乐运过进还选开关电国经线区边红蓝绿马鱼鸟鸡鸭猪虾贝壳饭锅热软雾岚湾岛桥场园庙厅厨厕墙砖铁铜银纸丝树实农镇县广码爱备笔毕宾补参仓产尝陈称诚迟齿触传创词辞从聪丛错达带单担胆当党导灯邓敌递垫调叠钉订动栋冻独读赌断锻队对顿夺鹅额恶饿儿罚阀贩访纺飞费纷坟奋粪枫疯冯缝讽凤肤抚辅负妇该赶刚钢纲岗鸽个给构购够顾挂观贯惯归龟规闺轨柜贵滚韩汉号贺轰鸿壶护华哗画话怀坏欢环缓换唤痪焕谎挥辉汇会绘贿秽浑货获祸击积绩迹极辑级挤济剂继际记纪夹驾价歼坚艰监笺拣检简碱减鉴践见剑舰渐溅涧将浆奖讲酱胶浇娇骄搅较阶节洁结仅尽惊鲸颈净径竞静镜纠旧剧据锯惧决诀绝觉军骏凯颗课恳库裤块宽况旷矿亏窥馈溃扩阔来赖拦栏烂劳唠痨涝捞类离礼丽励历厉隶俩连帘炼练恋敛链脸粮两辆谅疗辽猎临邻鳞凛赁龄灵岭领刘浏龙聋笼垄拢陇娄搂篓卢芦炉庐颅卤虏鲁陆录赂驴侣铝屡缕虑滤峦孪滦乱轮伦沦仑论罗萝逻锣箩骡骆妈玛蚂骂吗买迈麦卖脉瞒蛮满谩锚贸闷们锰梦弥谜觅幂绵缅灭悯闽鸣铭谬谋亩钠纳难挠脑恼闹馁拟腻撵酿聂啮镊镍柠狞拧钮纽浓脓疟诺欧鸥殴呕沤盘庞赔喷鹏骗飘频贫凭评泼颇铺谱脐齐骑岂启气弃讫牵钎铅迁签谦钱钳潜浅谴堑枪呛蔷抢羟乔侨翘窍窃亲寝氢轻倾顷请庆琼穷趋躯驱龋颧权劝却鹊确让饶扰绕韧认纫荣绒锐闰润萨鳃赛伞丧骚扫涩杀纱筛删闪陕赡缮伤赏烧绍赊摄慑设绅审婶肾渗声绳胜圣师狮湿诗蚀识驶势释饰视试寿兽枢输书赎属术竖数帅双谁税顺说硕烁饲耸怂颂讼诵擞苏诉肃虽随绥岁孙损笋缩琐锁獭挞摊贪瘫滩坛谭谈叹烫涛绦讨腾誊锑体屉条贴听烃统头图团颓蜕鸵驮驼椭袜弯顽万网韦违围潍维苇伟伪纬谓卫闻纹稳问挝蜗涡窝呜钨乌诬无芜吴坞务误锡牺袭习铣戏细辖峡侠狭厦吓锨鲜纤贤衔闲显险现献馅宪厢镶乡详响项萧销晓啸协挟携胁谐写泻谢锌衅兴陉汹锈绣虚嘘许绪续轩悬癣绚学勋询寻驯训讯逊压鸦哑亚讶阉烟盐严颜阎艳厌砚彦谚验扬杨疡阳养样瑶摇尧遥窑谣药爷页业医铱颐遗仪蚁艺亿忆义诣议谊译绎荫阴饮樱婴鹰应缨莹萤营荧蝇赢颖哟拥痈咏优忧邮铀犹诱舆渔娱与屿语狱誉预驭鸳渊辕员圆缘远约跃钥粤悦阅匀陨蕴酝晕韵杂灾载攒暂赞赃脏凿枣责择则泽贼赠轧铡闸诈斋债毡盏斩辗崭战绽张涨帐账胀赵蛰辙锗贞针侦诊阵挣睁狰帧郑证织职执挚掷帜质滞钟终肿众诌轴皱昼骤诸诛烛瞩嘱贮铸驻专转赚桩装妆壮状锥赘坠缀谆浊兹资渍总纵邹诅组钻]/;

const FORBIDDEN_PRIVACY_RULES = [
  { label: 'bank-card-h', re: new RegExp(`\\b${['hs', 'bc'].join('')}\\b`, 'i') },
  { label: 'bank-card-m', re: new RegExp(`\\b${['mo', 'x'].join('')}\\b`, 'i') },
  { label: 'bank-card-t', re: new RegExp(['travel', '\\+'].join(''), 'i') },
  { label: 'bank-card-z', re: new RegExp(`\\b${['za', '\\s*bank'].join('')}\\b`, 'i') },
  { label: 'bank-card-c', re: new RegExp(`\\b${['ci', 'ti'].join('')}(?:bank)?\\b`, 'i') },
  { label: 'transit-card-o', re: new RegExp(`\\b${['octo', 'pus'].join('')}\\b`, 'i') },
  { label: 'personal-ig-v', re: new RegExp(['vc', 'hy'].join(''), 'i') },
  { label: 'personal-name-p', re: new RegExp(`\\b${['pa', 'ul'].join('')}\\b`, 'i') },
  { label: 'chan-tai-man', re: /CHAN\s+TAI\s+MAN/i },
];

// Canonical Option E dayId mapping for core and backup spots
const OPTION_E_DAY_ID_OVERRIDES = {
  // D2: Zao Daytime Snow Monsters & Kaminoyama Onsen 1N
  'place-zao-bus-terminal': 'D2',
  'place-zao-ropeway': 'D2',
  'place-zao-night-cruiser': 'D2',
  'place-zao-onsen-street': 'D2',
  'place-wakamatsuya': 'D2',
  'place-tsuruya-zao': 'D2',
  'place-miyamaso-takamiya': 'D2',
  'place-kaminoyama-onsen': 'D2',

  // D3: Ginzan Onsen Blue Hour & Taisho Romankan P&R
  'place-jr-oishida': 'D3',
  'place-ginzan-onsen': 'D3',
  'place-taisho-romankan': 'D3',

  // D4: Miyagi Zao Fox Village, Shiroishi Castle & Sendai Dinner
  'place-zao-fox-village': 'D4',
  'place-shiroishi-castle': 'D4',
  'place-kotora-ekimae': 'D4',
  'place-kuranosho': 'D4',

  // D5: Zuihoden, Sendai Aquarium, Mitsui Outlet & Matsushima (Hybrid/Drive)
  'place-zuihoden': 'D5',
  'place-sendai-aquarium': 'D5',
  'place-mitsui-outlet': 'D5',
  'place-jr-matsushima-kaigan': 'D5',
  'place-matsushima-kakimasa': 'D5',
  'place-matsushima-godaido': 'D5',
  'place-matsushima-zuiganji': 'D5',
  'place-matsushima-cruise': 'D5',

  // BACKUP: Yamadera, Akiu Onsen, Matsushima Fish Market / Yakigaki, Sendai Extras
  'place-jr-yamadera': 'BACKUP',
  'place-yamadera-temple': 'BACKUP',
  'place-akiu-otaki': 'BACKUP',
  'place-akiu-hananoyu': 'BACKUP',
  'place-akiu-winery': 'BACKUP',
  'place-akiu-saichi': 'BACKUP',
  'place-akiu-rairaikyo': 'BACKUP',
  'place-matsushima-fish-market': 'BACKUP',
  'place-matsushima-yakigaki': 'BACKUP',
  'place-senrei-zushi': 'BACKUP',
  'place-abe-kamaboko': 'BACKUP',
  'place-bunka-yokocho': 'BACKUP',
  'place-tsutsujigaoka-tenmangu': 'BACKUP',
};

// 3 new places expanding igVault.json from 49 -> 52 places
const NEW_PLACE_SEEDS = [
  {
    id: 'place-kaminoyama-onsen',
    indexNum: 50,
    name: '上山溫泉',
    jpName: 'かみのやま温泉',
    dayId: 'D2',
    category: 'stay',
    note: '藏王下山 25 分 · 一泊二食溫泉名宿區',
  },
  {
    id: 'place-taisho-romankan',
    indexNum: 51,
    name: '大正浪漫館 · 銀山接駁轉乘站',
    jpName: '大正ろまん館',
    dayId: 'D3',
    category: 'transit',
    note: '銀山免費 P&R · 預購接駁巴轉乘點',
  },
  {
    id: 'place-shiroishi-castle',
    indexNum: 52,
    name: '白石城 · 釣鐘庵白石溫麵',
    jpName: '白石城・つりがね庵',
    dayId: 'D4',
    category: 'spot',
    note: '木造天守閣雪景 · 必食暖胃白石溫麵',
  },
];

function parseScratchDirArg() {
  const arg = process.argv.find((a) => a.startsWith('--scratch-dir='));
  if (arg) {
    return path.resolve(arg.slice('--scratch-dir='.length));
  }
  if (process.env.JP_MEDIA_SCRATCH_DIR) {
    return path.resolve(process.env.JP_MEDIA_SCRATCH_DIR);
  }
  return DEFAULT_SCRATCH_DIR;
}

function normalizeIgUrlKey(url) {
  return String(url || '')
    .trim()
    .replace(/\/+$/, '')
    .toLowerCase();
}

function canonicalizeIgUrl(url) {
  const trimmed = String(url || '').trim().replace(/\/+$/, '');
  return trimmed ? `${trimmed}/` : '';
}

function assertCleanHkText(text, label, errors, { allowSimplified = false } = {}) {
  const value = String(text ?? '');
  if (JP_KANA_RE.test(value)) {
    errors.push(`Visible Japanese kana in ${label}: "${value}"`);
  }
  const emojis = value.match(EMOJI_RE);
  if (emojis && emojis.length > 0) {
    errors.push(`Emoji found in ${label}: "${value}" (${[...new Set(emojis)].join(', ')})`);
  }
  if (!allowSimplified && SIMPLIFIED_ONLY_RE.test(value)) {
    const hits = [...value].filter((ch) => SIMPLIFIED_ONLY_RE.test(ch));
    errors.push(`Simplified Chinese char(s) [${[...new Set(hits)].join('')}] in ${label}: "${value}"`);
  }
  for (const rule of FORBIDDEN_PRIVACY_RULES) {
    if (rule.re.test(value)) {
      errors.push(`Forbidden privacy token (${rule.label}) in ${label}: "${value}"`);
    }
  }
}

function escapeSingleQuotedTs(value) {
  return String(value)
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/\r/g, '\\r')
    .replace(/\n/g, '\\n');
}

function generatePlaceMediaTs(mediaEntries) {
  const lines = [
    "import type { PlaceMediaRecord, PlacePhoto } from '../types/trip';",
    '',
    '/**',
    ' * Local verified photography registry for all 52 itinerary places.',
    ' * Auto-generated deterministically by scripts/merge-place-media.mjs.',
    ' */',
    'export const PLACE_MEDIA: Record<string, PlaceMediaRecord> = {',
  ];

  for (const entry of mediaEntries) {
    lines.push(`  '${escapeSingleQuotedTs(entry.placeId)}': {`);
    lines.push(`    placeId: '${escapeSingleQuotedTs(entry.placeId)}',`);
    lines.push('    photos: [');
    for (const photo of entry.photos) {
      lines.push(
        `      { src: '${escapeSingleQuotedTs(photo.src)}', caption: '${escapeSingleQuotedTs(photo.caption)}' },`,
      );
    }
    lines.push('    ],');
    lines.push('  },');
  }

  lines.push('};');
  lines.push('');
  lines.push('const PLACE_MEDIA_ALIASES: Record<string, string> = {');
  lines.push("  'place-sendai-east-bus76': 'place-zao-bus-terminal',");
  lines.push('};');
  lines.push('');
  lines.push('/**');
  lines.push(' * Returns verified local photos for an itinerary placeId (with alias fallback).');
  lines.push(' */');
  lines.push('export function getPlacePhotos(placeId?: string): PlacePhoto[] {');
  lines.push('  if (!placeId) {');
  lines.push('    return [];');
  lines.push('  }');
  lines.push('');
  lines.push('  const direct = PLACE_MEDIA[placeId]?.photos;');
  lines.push('  if (direct && direct.length > 0) {');
  lines.push('    return direct;');
  lines.push('  }');
  lines.push('');
  lines.push('  const alias = PLACE_MEDIA_ALIASES[placeId];');
  lines.push('  if (alias) {');
  lines.push('    return PLACE_MEDIA[alias]?.photos ?? [];');
  lines.push('  }');
  lines.push('');
  lines.push('  return [];');
  lines.push('}');
  lines.push('');

  return lines.join('\n');
}

function run() {
  const scratchDir = parseScratchDirArg();
  const errors = [];

  if (!fs.existsSync(scratchDir)) {
    throw new Error(`Scratch media directory not found: ${scratchDir}`);
  }
  if (!fs.existsSync(VAULT_PATH)) {
    throw new Error(`Existing igVault.json not found: ${VAULT_PATH}`);
  }

  // 1. Read & validate all 52 scratch place JSON files
  const jsonFiles = fs
    .readdirSync(scratchDir)
    .filter((file) => file.endsWith('.json'))
    .sort();

  if (jsonFiles.length !== EXPECTED_PLACE_COUNT) {
    errors.push(
      `Expected exact ${EXPECTED_PLACE_COUNT} scratch place JSON files, found ${jsonFiles.length}`,
    );
  }

  const scratchById = new Map();
  let totalPhotos = 0;
  let minPhotosPerPlace = Infinity;
  let minHkTwReelsPerPlace = Infinity;
  let totalHkTwReels = 0;

  for (const file of jsonFiles) {
    const filePath = path.join(scratchDir, file);
    const raw = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    const placeId = String(raw.placeId || '').trim();

    if (!placeId || file !== `${placeId}.json`) {
      errors.push(`Scratch filename/placeId mismatch: file="${file}", placeId="${placeId}"`);
      continue;
    }
    if (scratchById.has(placeId)) {
      errors.push(`Duplicate scratch placeId: ${placeId}`);
      continue;
    }

    // Validate local photos (>= 10 per place, valid JPEG > 12KB, unique SHA-256 within place)
    const rawPhotos = Array.isArray(raw.photos) ? raw.photos : [];
    if (rawPhotos.length < MIN_PHOTOS_PER_PLACE) {
      errors.push(
        `Place ${placeId} must have >= ${MIN_PHOTOS_PER_PLACE} photos, found ${rawPhotos.length}`,
      );
    }
    minPhotosPerPlace = Math.min(minPhotosPerPlace, rawPhotos.length);

    const seenPhotoHashes = new Set();
    const cleanPhotos = [];
    for (let i = 0; i < rawPhotos.length; i += 1) {
      const ph = rawPhotos[i];
      const num = String(i + 1).padStart(2, '0');
      const expectedSrc = `/jp/images/places/${placeId}/${num}.jpg`;
      const src = String(ph?.src || '').trim();
      const caption = String(ph?.caption || '').trim();

      if (src !== expectedSrc) {
        errors.push(`Place ${placeId} photo[${i}].src="${src}", expected "${expectedSrc}"`);
      }
      if (!caption) {
        errors.push(`Place ${placeId} photo[${i}] has empty caption`);
      } else {
        assertCleanHkText(caption, `${placeId}.photos[${i}].caption`, errors);
      }

      const diskPath = path.join(PUBLIC_PLACES_DIR, placeId, `${num}.jpg`);
      if (!fs.existsSync(diskPath)) {
        errors.push(`Missing local photo on disk: ${path.relative(JP_SRC_ROOT, diskPath)}`);
      } else {
        const buf = fs.readFileSync(diskPath);
        if (buf.length <= MIN_PHOTO_BYTES) {
          errors.push(`Local photo too small (${buf.length}B <= ${MIN_PHOTO_BYTES}B): ${diskPath}`);
        }
        if (buf[0] !== 0xff || buf[1] !== 0xd8) {
          errors.push(`Local photo is not a valid JPEG (bad SOI header): ${diskPath}`);
        } else {
          const hash = crypto.createHash('sha256').update(buf).digest('hex');
          if (seenPhotoHashes.has(hash)) {
            errors.push(`Duplicate photo binary hash inside ${placeId}: ${num}.jpg`);
          }
          seenPhotoHashes.add(hash);
        }
      }

      cleanPhotos.push({ src, caption });
      totalPhotos += 1;
    }

    // Validate verified HK/TW Reels (>= 3 per place, type === 'reel', region === 'HK' | 'TW')
    const rawReels = Array.isArray(raw.hkTwReels) ? raw.hkTwReels : [];
    const seenReelUrls = new Set();
    const cleanReels = [];

    for (let i = 0; i < rawReels.length; i += 1) {
      const r = rawReels[i];
      const url = canonicalizeIgUrl(r?.url);
      const urlKey = normalizeIgUrlKey(url);
      const handle = String(r?.handle || '').trim();
      const shortTag = String(r?.shortTag || '').trim();
      const type = r?.type;
      const region = r?.region;
      const id = String(r?.id || `${placeId}-reel-${String(i + 1).padStart(2, '0')}`).trim();

      if (!IG_URL_RE.test(url)) {
        errors.push(`Invalid IG URL in ${placeId}.hkTwReels[${i}]: "${r?.url}"`);
      }
      if (seenReelUrls.has(urlKey)) {
        errors.push(`Duplicate IG URL inside ${placeId}.hkTwReels: "${url}"`);
        continue;
      }
      seenReelUrls.add(urlKey);

      if (!HANDLE_RE.test(handle)) {
        errors.push(`Invalid IG handle in ${placeId}.hkTwReels[${i}]: "${handle}"`);
      }
      if (type !== 'reel') {
        errors.push(`Expected type="reel" in ${placeId}.hkTwReels[${i}], got "${type}"`);
      }
      if (region !== 'HK' && region !== 'TW') {
        errors.push(`Expected region="HK"|"TW" in ${placeId}.hkTwReels[${i}], got "${region}"`);
      }

      const tagLen = [...shortTag].length;
      if (!shortTag || tagLen < 3 || tagLen > 6 || NOISE_TAG_RE.test(shortTag)) {
        errors.push(
          `Invalid shortTag in ${placeId}.hkTwReels[${i}] (${url}): "${shortTag}" (len=${tagLen})`,
        );
      }
      assertCleanHkText(shortTag, `${placeId}.hkTwReels[${i}].shortTag`, errors);
      assertCleanHkText(handle, `${placeId}.hkTwReels[${i}].handle`, errors);

      // Explicitly strip verifiedNote to keep igVault.json compact & schema-clean
      cleanReels.push({
        id,
        url,
        handle,
        shortTag,
        type: 'reel',
        region,
      });
      totalHkTwReels += 1;
    }

    if (cleanReels.length < MIN_HK_TW_REELS_PER_PLACE) {
      errors.push(
        `Place ${placeId} must have >= ${MIN_HK_TW_REELS_PER_PLACE} verified HK/TW reels, found ${cleanReels.length}`,
      );
    }
    minHkTwReelsPerPlace = Math.min(minHkTwReelsPerPlace, cleanReels.length);

    scratchById.set(placeId, {
      placeId,
      nameZh: String(raw.nameZh || '').trim(),
      photos: cleanPhotos,
      hkTwReels: cleanReels,
    });
  }

  // 2. Load existing igVault.json & build merged 52 places
  const existingVault = JSON.parse(fs.readFileSync(VAULT_PATH, 'utf8'));
  const existingPlaces = Array.isArray(existingVault.places) ? existingVault.places : [];
  const existingFoods = Array.isArray(existingVault.foods) ? existingVault.foods : [];
  const existingSharedPicks = Array.isArray(existingVault.sharedPicks)
    ? existingVault.sharedPicks
    : [];

  if (existingFoods.length !== EXPECTED_FOOD_COUNT) {
    errors.push(
      `Expected exact ${EXPECTED_FOOD_COUNT} foods in igVault.json, found ${existingFoods.length}`,
    );
  }
  if (existingSharedPicks.length !== EXPECTED_SHARED_GROUP_COUNT) {
    errors.push(
      `Expected exact ${EXPECTED_SHARED_GROUP_COUNT} sharedPicks groups in igVault.json, found ${existingSharedPicks.length}`,
    );
  }

  const existingPlaceById = new Map();
  for (const p of existingPlaces) {
    existingPlaceById.set(p.id, p);
  }

  // Preserve stable ordering: existing places first, then any missing seeds (50..52)
  const orderedPlaceDefs = [...existingPlaces];
  for (const seed of NEW_PLACE_SEEDS) {
    if (!existingPlaceById.has(seed.id)) {
      orderedPlaceDefs.push({ ...seed, links: [] });
      existingPlaceById.set(seed.id, seed);
    }
  }

  if (orderedPlaceDefs.length !== EXPECTED_PLACE_COUNT) {
    errors.push(
      `Expected exact ${EXPECTED_PLACE_COUNT} merged places, found ${orderedPlaceDefs.length}`,
    );
  }

  // Ensure every scratch placeId maps 1:1 with merged places
  const mergedPlaceIdSet = new Set(orderedPlaceDefs.map((p) => p.id));
  for (const scratchId of scratchById.keys()) {
    if (!mergedPlaceIdSet.has(scratchId)) {
      errors.push(`Scratch placeId "${scratchId}" is missing from merged igVault places`);
    }
  }

  const newSeedById = new Map(NEW_PLACE_SEEDS.map((s) => [s.id, s]));
  const mergedPlaces = [];

  for (let idx = 0; idx < orderedPlaceDefs.length; idx += 1) {
    const base = orderedPlaceDefs[idx];
    const seed = newSeedById.get(base.id);
    const scratch = scratchById.get(base.id);

    if (!scratch) {
      errors.push(`Missing scratch JSON for igVault place "${base.id}"`);
      continue;
    }

    const dayId = OPTION_E_DAY_ID_OVERRIDES[base.id] ?? base.dayId;
    const indexNum = idx + 1;

    // Idempotent merge: verified hkTwReels FIRST, followed by deduplicated original non-reel-NN links
    const mergedLinks = [];
    const seenUrls = new Set();

    for (const reel of scratch.hkTwReels) {
      const key = normalizeIgUrlKey(reel.url);
      if (seenUrls.has(key)) continue;
      seenUrls.add(key);
      mergedLinks.push(reel);
    }

    const priorLinks = Array.isArray(base.links) ? base.links : [];
    for (const link of priorLinks) {
      // Skip prior auto-merged hkTwReels on re-runs so tweaks/removals in scratch JSONs apply cleanly
      if (typeof link?.id === 'string' && /-reel-\d+$/.test(link.id)) {
        continue;
      }
      const url = canonicalizeIgUrl(link?.url);
      const key = normalizeIgUrlKey(url);
      if (!IG_URL_RE.test(url) || seenUrls.has(key)) {
        continue;
      }
      seenUrls.add(key);
      const cleanLink = {
        id: String(link.id),
        url,
        handle: String(link.handle).trim(),
        shortTag: String(link.shortTag).trim(),
        type: link.type === 'reel' ? 'reel' : 'post',
        ...(link.region ? { region: link.region } : {}),
      };
      mergedLinks.push(cleanLink);
    }

    const name = seed ? seed.name : base.name;
    const jpName = seed ? seed.jpName : base.jpName;
    const category = seed ? seed.category : base.category;
    const note = seed ? seed.note : base.note;

    assertCleanHkText(name, `${base.id}.name`, errors);
    if (note) {
      assertCleanHkText(note, `${base.id}.note`, errors);
    }

    const placeRecord = {
      id: base.id,
      indexNum,
      name,
      jpName,
      dayId,
      category,
      ...(note ? { note } : {}),
      links: mergedLinks,
    };

    mergedPlaces.push(placeRecord);
  }

  // 3. Validate existing 26 foods and 3 sharedPicks groups (18 links) remain intact and clean
  const finalPlaceIds = new Set(mergedPlaces.map((p) => p.id));

  for (const food of existingFoods) {
    if (food.placeId && !finalPlaceIds.has(food.placeId)) {
      errors.push(`Food ${food.id} references unknown placeId "${food.placeId}"`);
    }
    assertCleanHkText(food.name, `${food.id}.name`, errors, { allowSimplified: true });
    if (food.cue) {
      assertCleanHkText(food.cue, `${food.id}.cue`, errors, { allowSimplified: true });
    }
    const seenFoodUrls = new Set();
    for (const l of food.links || []) {
      const key = normalizeIgUrlKey(l.url);
      if (seenFoodUrls.has(key)) {
        errors.push(`Duplicate URL in food ${food.id}: ${l.url}`);
      }
      seenFoodUrls.add(key);
      assertCleanHkText(l.shortTag, `${food.id}.link(${l.id}).shortTag`, errors, {
        allowSimplified: true,
      });
    }
  }

  let sharedPickLinkCount = 0;
  const seenSharedUrls = new Set();
  for (const group of existingSharedPicks) {
    assertCleanHkText(group.title, `${group.id}.title`, errors, { allowSimplified: true });
    if (group.cue) {
      assertCleanHkText(group.cue, `${group.id}.cue`, errors, { allowSimplified: true });
    }
    for (const l of group.links || []) {
      sharedPickLinkCount += 1;
      const key = normalizeIgUrlKey(l.url);
      if (seenSharedUrls.has(key)) {
        errors.push(`Duplicate URL across sharedPicks (${group.id}): ${l.url}`);
      }
      seenSharedUrls.add(key);
      assertCleanHkText(l.shortTag, `${group.id}.link(${l.id}).shortTag`, errors, {
        allowSimplified: true,
      });
    }
  }
  if (sharedPickLinkCount !== EXPECTED_SHARED_LINK_COUNT) {
    errors.push(
      `Expected exact ${EXPECTED_SHARED_LINK_COUNT} sharedPicks links, found ${sharedPickLinkCount}`,
    );
  }

  if (errors.length > 0) {
    console.error(`[merge-place-media] ABORTED with ${errors.length} validation error(s):`);
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  // 4. Compute exact meta statistics
  const placeLinkCount = mergedPlaces.reduce((sum, p) => sum + p.links.length, 0);
  const foodLinkCount = existingFoods.reduce((sum, f) => sum + f.links.length, 0);
  const totalLinkCount = placeLinkCount + foodLinkCount + sharedPickLinkCount;

  const uniqueUrls = new Set();
  for (const p of mergedPlaces) {
    for (const l of p.links) uniqueUrls.add(normalizeIgUrlKey(l.url));
  }
  for (const f of existingFoods) {
    for (const l of f.links) uniqueUrls.add(normalizeIgUrlKey(l.url));
  }
  for (const g of existingSharedPicks) {
    for (const l of g.links) uniqueUrls.add(normalizeIgUrlKey(l.url));
  }

  const nextVault = {
    meta: {
      source: 'V3-IG完整清單-地方加食物 (1).md + 52-place verified HK/TW Reels',
      placeCount: mergedPlaces.length,
      foodCount: existingFoods.length,
      sharedPickGroupCount: existingSharedPicks.length,
      sharedPickLinkCount,
      placeLinkCount,
      hkTwReelCount: totalHkTwReels,
      foodLinkCount,
      totalLinkCount,
      uniqueUrlCount: uniqueUrls.size,
    },
    places: mergedPlaces,
    foods: existingFoods,
    sharedPicks: existingSharedPicks,
  };

  // 5. Generate src/data/placeMediaData.ts (sorted deterministically by placeId)
  const sortedMediaEntries = [...scratchById.values()].sort((a, b) =>
    a.placeId.localeCompare(b.placeId),
  );
  const placeMediaSource = generatePlaceMediaTs(sortedMediaEntries);

  fs.writeFileSync(PLACE_MEDIA_PATH, placeMediaSource, 'utf8');
  fs.writeFileSync(VAULT_PATH, `${JSON.stringify(nextVault, null, 2)}\n`, 'utf8');

  console.log(
    `[merge-place-media] MERGE COMPLETE\n` +
      `  places:              ${mergedPlaces.length}\n` +
      `  total local photos:  ${totalPhotos} (min ${minPhotosPerPlace}/place)\n` +
      `  HK/TW verified reels:${totalHkTwReels} (min ${minHkTwReelsPerPlace}/place)\n` +
      `  total IG links:      ${totalLinkCount} (${placeLinkCount} place + ${foodLinkCount} food + ${sharedPickLinkCount} shared, ${uniqueUrls.size} unique URLs)\n` +
      `  wrote:               src/data/placeMediaData.ts, src/data/igVault.json`,
  );
}

run();
