var InternMatchAiClient = Class.create();
InternMatchAiClient.prototype = {
    initialize: function () {
        this.PROP_API_KEY = 'x_2320703_internma.gemini_api_key';
        this.PROP_MODEL = 'x_2320703_internma.gemini_model';
        this.PROP_ENABLED = 'x_2320703_internma.ai_enabled';
        this.PROP_FORCE_FAIL = 'x_2320703_internma.ai_force_fail';
        this.DEFAULT_MODEL = 'gemini-3.6-flash';
        this.DEFAULT_TIMEOUT_MS = 30000;
        this.MAX_BODY_LOG_CHARS = 280;
    },

    isEnabled: function () {
        var flag = String(gs.getProperty(this.PROP_ENABLED, 'true') || '').toLowerCase();
        return flag !== 'false' && flag !== '0' && flag !== 'no';
    },

    isForceFailMode: function () {
        var flag = String(gs.getProperty(this.PROP_FORCE_FAIL, 'false') || '').toLowerCase();
        return flag === 'true' || flag === '1' || flag === 'yes';
    },

    getApiKey: function () {
        return String(gs.getProperty(this.PROP_API_KEY, '') || '').trim();
    },

    getModel: function () {
        var model = String(gs.getProperty(this.PROP_MODEL, this.DEFAULT_MODEL) || '').trim();
        return model || this.DEFAULT_MODEL;
    },

    isConfigured: function () {
        return this.isEnabled() && Boolean(this.getApiKey());
    },

    _safeLogDetail: function (text) {
        var cleaned = String(text || '');
        if (cleaned.length > this.MAX_BODY_LOG_CHARS) {
            cleaned = cleaned.substring(0, this.MAX_BODY_LOG_CHARS) + '…';
        }
        return cleaned.replace(/AIza[0-9A-Za-z\-_]{20,}/g, '[REDACTED_API_KEY]');
    },

    _parseApiErrorMessage: function (body, status) {
        var fallback = 'Gemini API request failed (HTTP ' + status + ').';
        try {
            var parsed = JSON.parse(String(body || '{}'));
            var msg = parsed && parsed.error && parsed.error.message ? String(parsed.error.message) : '';
            if (status === 429) {
                return ('Gemini API rate limit or quota reached (HTTP 429). Please wait and try again later.' + (msg ? ' ' + msg : '')).substring(0, 1900);
            }
            if (!msg) return fallback;
            if (status === 404 && msg.indexOf('no longer available') !== -1) {
                return (
                    'Gemini model "' +
                    this.getModel() +
                    '" is unavailable. Update scoped property x_2320703_internma.gemini_model (recommended: gemini-3.6-flash). ' +
                    msg
                ).substring(0, 1900);
            }
            return (fallback + ' ' + msg).substring(0, 1900);
        } catch (e) {
            return fallback;
        }
    },

    _extractJsonObject: function (rawText) {
        var text = String(rawText || '').trim();
        if (!text) return null;

        var fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
        if (fenced && fenced[1]) {
            text = fenced[1].trim();
        }

        var start = text.indexOf('{');
        var end = text.lastIndexOf('}');
        if (start === -1 || end === -1 || end <= start) {
            start = text.indexOf('[');
            end = text.lastIndexOf(']');
        }
        if (start === -1 || end === -1 || end <= start) return null;

        try {
            return JSON.parse(text.substring(start, end + 1));
        } catch (parseErr) {
            return null;
        }
    },

    _callGemini: function (requestBody) {
        if (!this.isEnabled()) {
            return { ok: false, status: 503, error: 'InternMatch AI integration is disabled on this instance.', raw: '' };
        }
        if (this.isForceFailMode()) {
            return { ok: false, status: 503, error: 'InternMatch AI forced-failure test mode is enabled.', raw: '' };
        }

        var apiKey = this.getApiKey();
        if (!apiKey) {
            return {
                ok: false,
                status: 503,
                error: 'Gemini API key is not configured. Set scoped property x_2320703_internma.gemini_api_key on the PDI.',
                raw: '',
            };
        }

        var model = this.getModel();
        var endpoint =
            'https://generativelanguage.googleapis.com/v1beta/models/' +
            encodeURIComponent(model) +
            ':generateContent';

        try {
            var rm = new sn_ws.RESTMessageV2();
            rm.setEndpoint(endpoint);
            rm.setHttpMethod('POST');
            rm.setRequestHeader('Content-Type', 'application/json');
            rm.setRequestHeader('x-goog-api-key', apiKey);
            rm.setRequestBody(JSON.stringify(requestBody));
            rm.setHttpTimeout(this.DEFAULT_TIMEOUT_MS);
            rm.setLogLevel('basic');

            var response = rm.execute();
            var status = parseInt(String(response.getStatusCode() || '0'), 10);
            var body = String(response.getBody() || '');

            if (status < 200 || status >= 300) {
                gs.warn(
                    '[InternMatchAiClient] Gemini HTTP ' +
                        status +
                        ': ' +
                        this._safeLogDetail(body)
                );
                return {
                    ok: false,
                    status: status,
                    error: this._parseApiErrorMessage(body, status),
                    raw: body,
                };
            }

            var parsed;
            try {
                parsed = JSON.parse(body);
            } catch (jsonErr) {
                return {
                    ok: false,
                    status: status,
                    error: 'Gemini API returned non-JSON payload.',
                    raw: body,
                };
            }

            var cand0 = parsed && parsed.candidates && parsed.candidates[0] ? parsed.candidates[0] : null;
            var finishReason = cand0 && cand0.finishReason ? String(cand0.finishReason) : '';
            var parts = cand0 && cand0.content ? cand0.content.parts : null;
            var textOut = '';
            if (parts && parts.length) {
                for (var i = 0; i < parts.length; i++) {
                    if (parts[i] && parts[i].text && !parts[i].thought) {
                        textOut += String(parts[i].text);
                    }
                }
                // Fallback if every part was marked thought
                if (!textOut) {
                    for (var j = 0; j < parts.length; j++) {
                        if (parts[j] && parts[j].text) {
                            textOut += String(parts[j].text);
                        }
                    }
                }
            }

            if (!textOut) {
                return {
                    ok: false,
                    status: status,
                    finishReason: finishReason,
                    error: 'Gemini API returned an empty model response' + (finishReason ? ' (finishReason=' + finishReason + ')' : '') + '.',
                    raw: body,
                };
            }

            return { ok: true, status: status, finishReason: finishReason, text: textOut, raw: body, parsed: parsed };
        } catch (ex) {
            gs.warn('[InternMatchAiClient] Gemini transport error: ' + String(ex));
            return {
                ok: false,
                status: 0,
                error: 'Gemini API request failed: ' + String(ex),
                raw: '',
            };
        }
    },

    /**
     * Lightweight connectivity probe for automated tests (no document payload).
     */
    ping: function () {
        var body = {
            contents: [
                {
                    role: 'user',
                    parts: [{ text: 'Reply with exactly: {"status":"ok"}' }],
                },
            ],
            generationConfig: {
                temperature: 0,
                responseMimeType: 'application/json',
            },
        };
        var res = this._callGemini(body);
        if (!res.ok) return res;
        var obj = this._extractJsonObject(res.text);
        if (!obj || String(obj.status || '').toLowerCase() !== 'ok') {
            return { ok: false, status: res.status, error: 'Gemini connectivity probe returned unexpected JSON.', raw: res.text };
        }
        return { ok: true, status: res.status, data: obj };
    },

    /**
     * @param {string} promptText
     * @param {string} base64Pdf Optional raw PDF bytes encoded as base64.
     */
    generateStructuredJson: function (promptText, base64Pdf, opts) {
        var cfg = opts || {};
        var maxTokens = parseInt(String(cfg.maxOutputTokens || '8192'), 10) || 8192;
        var userParts = [{ text: String(promptText || '') }];
        if (base64Pdf) {
            userParts.push({
                inline_data: {
                    mime_type: 'application/pdf',
                    data: String(base64Pdf),
                },
            });
        }

        var body = {
            contents: [{ role: 'user', parts: userParts }],
            generationConfig: {
                temperature: 0.2,
                responseMimeType: 'application/json',
                maxOutputTokens: maxTokens,
            },
        };

        var attempts = 0;
        var lastErr = null;
        while (attempts < 2) {
            attempts++;
            var res = this._callGemini(body);
            if (!res.ok) {
                lastErr = res;
                var retryableStatus = res.status === 0 || res.status === 500 || res.status === 502 || res.status === 503 || res.status === 504;
                if (attempts < 2 && retryableStatus && !this.isForceFailMode()) {
                    continue;
                }
                return res;
            }

            var jsonObj = this._extractJsonObject(res.text);
            if (jsonObj) {
                return { ok: true, status: res.status, data: jsonObj, raw: res.text };
            }

            gs.warn(
                '[InternMatchAiClient] Structured JSON parse failed (attempt ' +
                    attempts +
                    ', finishReason=' +
                    String(res.finishReason || 'unknown') +
                    ', len=' +
                    String(res.text || '').length +
                    '): ' +
                    this._safeLogDetail(res.text)
            );
            lastErr = {
                ok: false,
                status: res.status,
                error:
                    'Gemini response could not be parsed as JSON' +
                    (res.finishReason ? ' (finishReason=' + res.finishReason + ')' : '') +
                    '.',
                raw: res.text,
            };
            if (attempts < 2 && res.finishReason === 'MAX_TOKENS') {
                body.generationConfig.maxOutputTokens = Math.min(16384, maxTokens * 2);
                continue;
            }
            break;
        }
        return lastErr || { ok: false, status: 500, error: 'Gemini structured JSON generation failed.', raw: '' };
    },

    readAttachmentBase64: function (attachmentGr) {
        if (!attachmentGr || !attachmentGr.isValidRecord()) {
            return { ok: false, error: 'Attachment record is invalid.' };
        }
        try {
            var gsa = new GlideSysAttachment();
            var sizeBytes = parseInt(String(attachmentGr.getValue('size_bytes') || '0'), 10);
            if (!isNaN(sizeBytes) && sizeBytes > 5 * 1024 * 1024) {
                return { ok: false, error: 'Attachment exceeds the 5 MB extraction limit.' };
            }
            // getContentBase64 is supported in scoped apps; getBytes is not.
            var b64 = String(gsa.getContentBase64(attachmentGr) || '');
            if (!b64) {
                return { ok: false, error: 'Attachment has no readable content.' };
            }
            return { ok: true, base64: b64, size: sizeBytes > 0 ? sizeBytes : Math.floor((b64.length * 3) / 4) };
        } catch (ex) {
            return { ok: false, error: 'Failed to read attachment bytes: ' + String(ex) };
        }
    },

    getLastHealthCheck: function () {
        var raw = String(gs.getProperty('x_2320703_internma.ai_last_health_check_json', '') || '').trim();
        if (!raw) return null;
        try {
            var parsed = JSON.parse(raw);
            return parsed && typeof parsed === 'object' ? parsed : null;
        } catch (_e) {
            return null;
        }
    },

    runAdminHealthCheck: function () {
        if (!gs.hasRole('admin') && !gs.hasRole('x_2320703_internma.admin')) {
            return { ok: false, error: 'Access denied: InternMatch Administrator role is required.' };
        }
        var nowMs = new GlideDateTime().getNumericValue();
        var prev = this.getLastHealthCheck();
        if (prev && prev.checked_at_ms && nowMs - Number(prev.checked_at_ms) < 10000) {
            return {
                ok: Boolean(prev.ok),
                cached: true,
                model: String(prev.model || this.getModel()),
                duration_ms: Number(prev.duration_ms || 0),
                checked_at: String(prev.checked_at || ''),
                checked_at_ms: Number(prev.checked_at_ms || 0),
                message: String(prev.message || '') + ' (recent check reused)',
            };
        }
        var pingRes = this.ping();
        var elapsed = Math.max(1, new GlideDateTime().getNumericValue() - nowMs);
        var checkedAt = new GlideDateTime().getValue();
        var record = {
            ok: Boolean(pingRes && pingRes.ok),
            model: this.getModel(),
            duration_ms: elapsed,
            checked_at: checkedAt,
            checked_at_ms: new GlideDateTime().getNumericValue(),
            message: pingRes && pingRes.ok ? 'Provider responded cleanly.' : String((pingRes && pingRes.error) || 'Provider check failed.').substring(0, 300),
        };
        try {
            gs.setProperty('x_2320703_internma.ai_last_health_check_json', JSON.stringify(record));
        } catch (_pErr) {}
        return record;
    },

    type: 'InternMatchAiClient',
};