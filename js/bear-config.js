/* ============================================================
   小熊伙伴 · 本地智能配置 bear-config.js  (离线问答版)
   ------------------------------------------------------------
   已移除真实 API 与密钥：本文件不再发起任何网络请求、不再持有
   任何 API Key。所有回答来自本地知识库 js/bear-kb.js，覆盖本站
   全部内容与儿童情绪陪伴；答不上来的问题交给医生微信解答。

   纯静态站即可运行，零调用、零扣费、无泄露风险。
   ============================================================ */
(function (global) {
  'use strict';

  var cfg = global.BearConfig || {};

  if (typeof cfg.chatPath !== 'string') cfg.chatPath = '/api/chat';
  if (typeof cfg.healthPath !== 'string') cfg.healthPath = '/api/health';
  if (typeof cfg.ttsPath !== 'string') cfg.ttsPath = '/api/tts';
  cfg.apiBase = 'local';   // 本地问答，无后端
  cfg.local = true;
  cfg.direct = true;       // 让 bear-voice 直接走本地预置 MP3 / 浏览器朗读，不发 TTS 请求

  /**
   * 取本地知识库的回答。
   * 入参沿用原接口 (messages, mode, context)，这样 bear-chat.js 无需改动调用方式。
   * messages 是会话历史，取最后一条 user 当问题，倒数第二条作为上下文补充，
   * 让「它疼吗 / 那要多久」这类连续追问也能接得住。
   */
  async function ask(messages, mode, context) {
    var list = Array.isArray(messages) ? messages : [];
    var q = '', prev = '';
    for (var i = list.length - 1; i >= 0; i--) {
      var m = list[i];
      if (m && m.role === 'user') {
        if (!q) q = String(m.content == null ? '' : m.content).slice(0, 2000);
        else { prev = String(m.content == null ? '' : m.content).slice(0, 2000); break; }
      }
    }

    var KB = global.BearKB;
    var res = (KB && KB.answer)
      ? KB.answer(q, mode, context || {}, prev)
      : null;

    if (!res || !res.text) {
      return {
        ok: true,
        reply: mode === 'parent'
          ? '这个问题建议直接咨询医生，可添加医生微信 q13818195020 由医生为您解答。'
          : '这个呀，小熊不敢乱说呢～加下面这位医生的微信，请医生亲自帮你解答哦。',
        emotion: 'thinking',
        doctor: true
      };
    }

    // 极短的「思考」延时，保留打字机与表情的自然节奏，但绝不联网
    await new Promise(function (resolve) { setTimeout(resolve, 260); });

    return {
      ok: true,
      reply: res.text,
      emotion: res.emotion || 'idle',
      doctor: !!res.doctor,
      urgent: !!res.urgent,
      cardTitle: res.cardTitle || '',
      cardDesc: res.cardDesc || ''
    };
  }

  /** 本地问答恒在线 */
  async function health() { return true; }

  global.BearConfig = cfg;
  global.BearAI = {
    ask: ask,
    health: health,
    isConfigured: function () { return true; },
    direct: true,
    local: true
  };
})(window);
