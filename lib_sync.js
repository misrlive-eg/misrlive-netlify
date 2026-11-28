'use strict';
// البيانات تُحفظ مباشرة في Turso (قاعدة خارجية مجانية)، فلا حاجة لنسخ احتياطي محلي.
module.exports = { enabled: true, status: { state: 'ok', at: Date.now(), error: '' }, flush: async () => true, markDirty() {}, restore: async () => {} };
