/**
 * ARUN XAVIER PORTFOLIO - GOOGLE APPS SCRIPT REST API
 * Deploy as Web App:
 *   Execute as: Me
 *   Who has access: Anyone (public GET is filtered to published records;
 *   all admin reads/writes require API_SECRET in Script Properties).
 */

const CACHE_TTL_SECONDS = 120;

const COLLECTION_MAP = {
  profile: 'PROFILE',
  projects: 'PROJECTS',
  fdps: 'FDP_WORKSHOPS',
  resources: 'TEACHING_RESOURCES',
  subjects: 'SUBJECTS',
  modules: 'MODULES',
  publications: 'PUBLICATIONS',
  achievements: 'ACHIEVEMENTS',
  blog: 'BLOG',
  social: 'SOCIAL_LINKS',
  settings: 'SETTINGS',
  logs: 'ACTIVITY_LOGS'
};

const JSON_FIELDS = {
  PROFILE: ['research_interests', 'technical_interests', 'skills', 'tools', 'subjects_handled', 'lab_courses', 'custom_stats_json'],
  PROJECTS: ['technologies', 'key_features'],
  BLOG: ['tags'],
  MODULES: ['topics']
};

const BOOLEAN_FIELDS = ['featured', 'published', 'is_email'];

function doGet(e) {
  try {
    const params = (e && e.parameter) ? e.parameter : {};
    const action = params.action || 'list';
    const collection = (params.collection || '').toLowerCase();
    const isAdmin = verifySecret_(params.secret);

    if (action === 'health') {
      return jsonResponse_({ ok: true, timestamp: new Date().toISOString() });
    }

    if (action === 'stats') {
      if (!isAdmin) return jsonResponse_({ ok: false, error: 'Unauthorized' }, 401);
      return jsonResponse_({ ok: true, data: getDashboardStats_() });
    }

    if (action === 'driveFiles') {
      if (!isAdmin) return jsonResponse_({ ok: false, error: 'Unauthorized' }, 401);
      return jsonResponse_({ ok: true, data: listPortfolioDriveFiles_(params.folder || '') });
    }

    if (!COLLECTION_MAP[collection]) {
      return jsonResponse_({ ok: false, error: 'Invalid collection' }, 400);
    }

    if (collection === 'logs' && !isAdmin) {
      return jsonResponse_({ ok: false, error: 'Unauthorized' }, 401);
    }

    const sheetName = COLLECTION_MAP[collection];
    const includeDrafts = isAdmin && params.includeDrafts === 'true';

    // Use cache for public requests without search
    const cacheKey = !includeDrafts && !params.search ? 'pub_' + sheetName : null;
    let records = null;
    if (cacheKey) {
      const cached = CacheService.getScriptCache().get(cacheKey);
      if (cached) records = JSON.parse(cached);
    }

    if (!records) {
      records = readSheetRecords_(sheetName);
      if (!includeDrafts && sheetName !== 'PROFILE' && sheetName !== 'SETTINGS' && sheetName !== 'ACTIVITY_LOGS') {
        records = records.filter(function(r) { return r.published === true; });
      }
      if (cacheKey) {
        try {
          const serialized = JSON.stringify(records);
          if (serialized.length < 95000) {
            CacheService.getScriptCache().put(cacheKey, serialized, CACHE_TTL_SECONDS);
          }
        } catch (err) { /* ignore cache size errors */ }
      }
    }

    if (action === 'get' && params.id) {
      const item = records.find(function(r) { return r.id === params.id || r.slug === params.id || r.key === params.id; });
      if (!item) return jsonResponse_({ ok: false, error: 'Not found' }, 404);
      return jsonResponse_({ ok: true, data: item });
    }

    // Apply optional filters
    let filtered = records;
    if (params.category) {
      filtered = filtered.filter(function(r) { return String(r.category || '').toLowerCase() === String(params.category).toLowerCase(); });
    }
    if (params.department) {
      filtered = filtered.filter(function(r) { return String(r.department || '').toLowerCase() === String(params.department).toLowerCase(); });
    }
    if (params.semester) {
      filtered = filtered.filter(function(r) { return String(r.semester || '').toLowerCase() === String(params.semester).toLowerCase(); });
    }
    if (params.scheme) {
      filtered = filtered.filter(function(r) { return String(r.scheme || '').toLowerCase() === String(params.scheme).toLowerCase(); });
    }
    if (params.search) {
      const q = String(params.search).toLowerCase();
      filtered = filtered.filter(function(r) {
        return JSON.stringify(r).toLowerCase().indexOf(q) !== -1;
      });
    }

    const total = filtered.length;
    const page = Math.max(1, parseInt(params.page || '1', 10));
    const limit = Math.min(200, Math.max(1, parseInt(params.limit || '100', 10)));
    const start = (page - 1) * limit;
    const paged = filtered.slice(start, start + limit);

    return jsonResponse_({
      ok: true,
      data: paged,
      meta: { total: total, page: page, limit: limit, totalPages: Math.ceil(total / limit) }
    });
  } catch (err) {
    return jsonResponse_({ ok: false, error: err.message || 'Server error' }, 500);
  }
}

function doPost(e) {
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (!verifySecret_(body.secret)) {
      return jsonResponse_({ ok: false, error: 'Unauthorized' }, 401);
    }

    const action = body.action;
    const collection = (body.collection || '').toLowerCase();
    if (!COLLECTION_MAP[collection]) {
      return jsonResponse_({ ok: false, error: 'Invalid collection' }, 400);
    }

    const sheetName = COLLECTION_MAP[collection];
    const actor = sanitizeCell_(body.actor || 'admin');
    const now = new Date().toISOString();

    if (action === 'create') {
      const payload = body.data || {};
      const id = payload.id || (collection + '-' + Utilities.getUuid().slice(0, 8));
      payload.id = id;
      if (!payload.created_at) payload.created_at = now;
      payload.updated_at = now;
      appendRecord_(sheetName, payload);
      clearCache_(sheetName);
      logActivity_(actor, 'CREATE', sheetName, id, payload.title || payload.name || id);
      return jsonResponse_({ ok: true, data: payload });
    }

    if (action === 'update') {
      const id = body.id || (body.data && (body.data.id || body.data.key));
      if (!id) return jsonResponse_({ ok: false, error: 'Missing id' }, 400);
      const payload = body.data || {};
      payload.updated_at = now;
      const updated = updateRecord_(sheetName, id, payload);
      if (!updated) return jsonResponse_({ ok: false, error: 'Record not found' }, 404);
      clearCache_(sheetName);
      logActivity_(actor, 'UPDATE', sheetName, id, updated.title || updated.name || id);
      return jsonResponse_({ ok: true, data: updated });
    }

    if (action === 'delete') {
      const id = body.id;
      if (!id) return jsonResponse_({ ok: false, error: 'Missing id' }, 400);
      const deleted = deleteRecord_(sheetName, id);
      if (!deleted) return jsonResponse_({ ok: false, error: 'Record not found' }, 404);
      clearCache_(sheetName);
      logActivity_(actor, 'DELETE', sheetName, id, 'Deleted record ' + id);
      return jsonResponse_({ ok: true, id: id });
    }

    return jsonResponse_({ ok: false, error: 'Unsupported action' }, 400);
  } catch (err) {
    return jsonResponse_({ ok: false, error: err.message || 'Server error' }, 500);
  }
}

// --- Helper Functions ---

function verifySecret_(provided) {
  if (!provided) return false;
  const expected = PropertiesService.getScriptProperties().getProperty('API_SECRET');
  if (!expected) return false;
  if (provided.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) {
    diff |= provided.charCodeAt(i) ^ expected.charCodeAt(i);
  }
  return diff === 0;
}

function getSheet_(name) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(name);
  if (!sheet) throw new Error('Worksheet not found: ' + name);
  return sheet;
}

function readSheetRecords_(sheetName) {
  const sheet = getSheet_(sheetName);
  const values = sheet.getDataRange().getValues();
  if (values.length <= 1) return [];
  const headers = values[0];
  const jsonCols = JSON_FIELDS[sheetName] || [];

  return values.slice(1).map(function(row) {
    const obj = {};
    headers.forEach(function(h, idx) {
      let val = row[idx];
      if (jsonCols.indexOf(h) !== -1) {
        try {
          val = typeof val === 'string' && val ? JSON.parse(val) : (val || (h === 'custom_stats_json' ? {} : []));
        } catch (e) {
          val = h === 'custom_stats_json' ? {} : [];
        }
      } else if (BOOLEAN_FIELDS.indexOf(h) !== -1) {
        val = val === true || val === 'true' || val === 'TRUE';
      }
      obj[h] = val;
    });
    return obj;
  });
}

function appendRecord_(sheetName, record) {
  const sheet = getSheet_(sheetName);
  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  const jsonCols = JSON_FIELDS[sheetName] || [];
  const row = headers.map(function(h) {
    let val = record[h];
    if (jsonCols.indexOf(h) !== -1) {
      return JSON.stringify(val !== undefined ? val : (h === 'custom_stats_json' ? {} : []));
    }
    return sanitizeCell_(val !== undefined ? val : '');
  });
  sheet.appendRow(row);
}

function updateRecord_(sheetName, id, patch) {
  const sheet = getSheet_(sheetName);
  const values = sheet.getDataRange().getValues();
  if (values.length <= 1) return null;
  const headers = values[0];
  const idCol = headers.indexOf('id') !== -1 ? headers.indexOf('id') : headers.indexOf('key');
  const jsonCols = JSON_FIELDS[sheetName] || [];

  for (let r = 1; r < values.length; r++) {
    if (String(values[r][idCol]) === String(id)) {
      const updatedObj = {};
      const newRow = headers.map(function(h, c) {
        const hasNew = Object.prototype.hasOwnProperty.call(patch, h);
        let val = hasNew ? patch[h] : values[r][c];
        if (jsonCols.indexOf(h) !== -1) {
          const parsed = typeof val === 'string' ? (val ? JSON.parse(val) : []) : val;
          updatedObj[h] = parsed;
          return JSON.stringify(parsed);
        }
        updatedObj[h] = val;
        return hasNew ? sanitizeCell_(val) : val;
      });
      sheet.getRange(r + 1, 1, 1, headers.length).setValues([newRow]);
      return updatedObj;
    }
  }
  return null;
}

function deleteRecord_(sheetName, id) {
  const sheet = getSheet_(sheetName);
  const values = sheet.getDataRange().getValues();
  if (values.length <= 1) return false;
  const headers = values[0];
  const idCol = headers.indexOf('id') !== -1 ? headers.indexOf('id') : headers.indexOf('key');
  for (let r = 1; r < values.length; r++) {
    if (String(values[r][idCol]) === String(id)) {
      sheet.deleteRow(r + 1);
      return true;
    }
  }
  return false;
}

function sanitizeCell_(val) {
  if (typeof val === 'string' && /^[=+\-@]/.test(val)) {
    return "'" + val;
  }
  return val;
}

function clearCache_(sheetName) {
  CacheService.getScriptCache().remove('pub_' + sheetName);
}

function logActivity_(actor, action, collection, recordId, summary) {
  try {
    appendRecord_('ACTIVITY_LOGS', {
      id: 'log-' + Utilities.getUuid().slice(0, 8),
      timestamp: new Date().toISOString(),
      actor: actor,
      action: action,
      collection: collection,
      record_id: recordId,
      summary: summary
    });
  } catch (e) { /* non-fatal */ }
}

function getDashboardStats_() {
  const collections = ['PROJECTS', 'FDP_WORKSHOPS', 'SUBJECTS', 'TEACHING_RESOURCES', 'PUBLICATIONS', 'ACHIEVEMENTS', 'BLOG'];
  const stats = { published: 0, drafts: 0 };
  collections.forEach(function(name) {
    const rows = readSheetRecords_(name);
    const pub = rows.filter(function(r) { return r.published === true; }).length;
    stats[name.toLowerCase()] = rows.length;
    stats.published += pub;
    stats.drafts += (rows.length - pub);
  });
  return stats;
}

function listPortfolioDriveFiles_(subFolderName) {
  const roots = DriveApp.getFoldersByName('ARUN_XAVIER_PORTFOLIO_DRIVE');
  if (!roots.hasNext()) return [];
  const root = roots.next();
  const filesList = [];

  function collectFromFolder(folder, folderLabel) {
    const files = folder.getFiles();
    while (files.hasNext() && filesList.length < 100) {
      const f = files.next();
      if (f.getMimeType() === MimeType.GOOGLE_SHEETS) continue;
      filesList.push({
        id: f.getId(),
        name: f.getName(),
        url: 'https://drive.google.com/file/d/' + f.getId() + '/view',
        mimeType: f.getMimeType(),
        sizeBytes: f.getSize(),
        folder: folderLabel
      });
    }
  }

  if (subFolderName) {
    const subs = root.getFoldersByName(subFolderName);
    if (subs.hasNext()) {
      collectFromFolder(subs.next(), subFolderName);
    }
    return filesList;
  }

  const allSubs = root.getFolders();
  while (allSubs.hasNext() && filesList.length < 100) {
    const sub = allSubs.next();
    collectFromFolder(sub, sub.getName());
  }
  return filesList;
}

function jsonResponse_(payload, statusCode) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
