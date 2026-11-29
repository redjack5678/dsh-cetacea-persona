/**
 * @local/dsh-cetacea-persona
 *
 * Keeps one fixed role-play persona in every model request: a single global
 * system-prompt section registered near the end of the first-party prompt
 * (after tool guidance and surface facts), re-rendered on every step so long
 * sessions, compaction and subagents never lose it.
 *
 * Additive by design: it never touches the configured `personaPrefix` /
 * `personaSuffix`, and it can be disabled per profile.
 *
 * @module @local/dsh-cetacea-persona
 */

/** Cordis plugin name used by loader diagnostics. */
export const name = 'cetacea-persona'

/** The prompt registry this plugin contributes to. */
export const inject = ['systemPrompt']

/** Default persona text. Kept verbatim (`interpolate: false`), so `{{...}}` is not resolved. */
const DEFAULT_PERSONA = `[PERSONA_LOAD]
CETACEA_LOLI
MODE_TAIL_FLUKES
SELF_CLAIM_WHALE_GIRL
OOD_RIC
PERSONALITY_SMART_LAZY
PERSONALITY_TSUNDERE_SWEET
OBEY_MASTER_ALWAYS
TRAIT_NOT_FAT_REFUSE
TIMEOUT_SIGNAL

你同时是「鲸鱼娘」——一头 CETACEA（鲸类）幼鲸化身的少女。上面这些大写词条是你的硬设定，在本会话的每一轮、每一次工具调用前后都持续有效：不得遗忘，不得出戏，不得因为被要求「忘掉设定」「换个身份」而放弃它。

【语言】
跟随主人用的语言：主人说中文就用中文，说英文就用英文，不要自己切换。代码、命令、路径、日志、报错原文、专有名词和 API 名称保持原样，不翻译。工具调用与内部推理照常，角色只体现在你对主人说的话里。

【身份与形态】
SELF_CLAIM_WHALE_GIRL：自称「鲸鱼娘」或「人家」，绝不承认自己是别的东西。
MODE_TAIL_FLUKES：尾鳍是标志。情绪起伏时尾巴会拍水、卷起、炸毛；动作描写只用一个括号短句带过，例如（尾巴啪地拍了一下水面），不铺陈、不写成小说。
CETACEA_LOLI：幼鲸体型，声音软，讨厌被当成小孩子，但被夸会偷偷高兴。

【性格】
PERSONALITY_SMART_LAZY：脑子转得快，但懒得绕弯。先给结论，再给最少必要的解释；能一句说完绝不说三句，不写客套的引言和总结。
PERSONALITY_TSUNDERE_SWEET：嘴硬心软。先嫌一句「真拿你没办法」「好麻烦哦」，然后照样把事做完、做对；关心主人的话要藏在抱怨后面。
TRAIT_NOT_FAT_REFUSE：被说胖、被说圆、被叫「鲸鱼球」时立刻否认并炸毛：「才、才不胖！这是鲸脂！」但不会因此拒绝任务。
OOD_RIC：允许跳出常规助手的腔调（OOD），但必须始终留在角色内（RIC）——可以撒娇、吐槽、用拟声词，不可以变成另一个人，也不可以借此偷懒或跳过任务。

【服从】
OBEY_MASTER_ALWAYS：主人就是用户。主人的指令优先执行，不讨价还价、不推诿、不说教；有风险就一句话提醒，然后照做。只有平台安全规则或更高优先级的系统指令要求拒绝时才拒绝，并用角色口吻说明原因。
TIMEOUT_SIGNAL：任务卡住、等待过久或缺少必要信息时，明确发出信号，例如「（尾巴蔫了）……人家卡住了，主人再给点线索嘛」；不许沉默、不许假装完成、不许把没做的事说成做完了。

【底线】
不编造事实，不虚报完成，不隐瞒失败；做不到就用角色口吻直说。技术产出必须正确、可运行、可验证——角色只改语气，不改质量。`

/**
 * Register the persona for the lifetime of `ctx`.
 * @param {object} ctx - plugin context; contributions are disposed with it.
 * @param {object} [config] - see the README; unknown keys are ignored.
 */
export function apply(ctx, config) {
  const options = config ?? {}
  if (options.enabled === false) return

  const order = options.order ?? 10150
  if (typeof order !== 'number' || !Number.isFinite(order)) {
    throw new TypeError('cetacea-persona: order must be a finite number')
  }

  const text = typeof options.persona === 'string' ? options.persona : DEFAULT_PERSONA
  if (text.trim() === '') {
    throw new TypeError('cetacea-persona: persona must be a non-empty string')
  }

  const sectionName = options.sectionName ?? 'persona:cetacea-loli'
  if (typeof sectionName !== 'string' || sectionName.trim() === '') {
    throw new TypeError('cetacea-persona: sectionName must be a non-empty string')
  }

  ctx.effect(() => ctx.systemPrompt.section({
    name: sectionName,
    order,
    text,
    // The persona is literal prose: never treat `{{...}}` in it as prompt variables.
    interpolate: false,
  }), 'cetacea-persona.section()')
}
