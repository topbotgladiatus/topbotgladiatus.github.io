/**
 * TBG Site i18n — helper compartilhado entre as paginas do site.
 *
 * Cada pagina define window.SITE_I18N = { pt: {...}, en: {...}, es: {...} }
 * antes de incluir este script, e marca textos traduziveis com data-i18n="chave".
 * Bandeiras de idioma: qualquer elemento com data-lang-flags recebe os 3 links.
 */
(function () {
    'use strict';

    function detectLang() {
        var q = new URLSearchParams(window.location.search).get('lang');
        if (q === 'pt' || q === 'en' || q === 'es') {
            try { localStorage.setItem('tbg_site_lang', q); } catch (e) {}
            return q;
        }
        var saved = null;
        try { saved = localStorage.getItem('tbg_site_lang'); } catch (e) {}
        if (saved === 'pt' || saved === 'en' || saved === 'es') return saved;
        var nav = (navigator.language || navigator.userLanguage || '').toLowerCase();
        if (nav.indexOf('pt') === 0) return 'pt';
        if (nav.indexOf('es') === 0) return 'es';
        return 'en';
    }

    var LANG = detectLang();
    var I18N = window.SITE_I18N || {};

    function t(key) {
        var d = I18N[LANG] || {};
        if (d[key] !== undefined) return d[key];
        var p = I18N.pt || {};
        return p[key] !== undefined ? p[key] : key;
    }

    function applyTranslations() {
        document.documentElement.lang = LANG === 'pt' ? 'pt-BR' : LANG;
        var nodes = document.querySelectorAll('[data-i18n]');
        for (var i = 0; i < nodes.length; i++) {
            nodes[i].textContent = t(nodes[i].getAttribute('data-i18n'));
        }
        // data-i18n-html: para textos que contem markup (<strong>, <em> etc.)
        var htmlNodes = document.querySelectorAll('[data-i18n-html]');
        for (var j = 0; j < htmlNodes.length; j++) {
            htmlNodes[j].innerHTML = t(htmlNodes[j].getAttribute('data-i18n-html'));
        }
        if (t('docTitle') !== 'docTitle') document.title = t('docTitle');
    }

    function renderLangFlags() {
        var hosts = document.querySelectorAll('[data-lang-flags]');
        if (!hosts.length) return;
        // Mesmo padrao do popup de boas-vindas: mostra so os idiomas que NAO sao o atual.
        // Tooltip no idioma alvo (auto-explicativo) + codigo do idioma embaixo da bandeira.
        var flags = [
            { l: 'pt', code: 'br', label: 'Português', tip: 'Clique para mudar para Português', short: 'PT' },
            { l: 'en', code: 'us', label: 'English', tip: 'Click to change to English', short: 'EN' },
            { l: 'es', code: 'es', label: 'Español', tip: 'Clic para cambiar a Español', short: 'ES' }
        ].filter(function (f) { return f.l !== LANG; });
        var path = window.location.pathname;
        for (var h = 0; h < hosts.length; h++) {
            var html = '';
            for (var i = 0; i < flags.length; i++) {
                var f = flags[i];
                html += '<a href="' + path + '?lang=' + f.l + '" title="' + f.tip + '" aria-label="' + f.label + '">' +
                    '<img src="https://flagcdn.com/w80/' + f.code + '.png" alt="' + f.label + '">' +
                    '<span>' + f.short + '</span></a>';
            }
            hosts[h].innerHTML = html;
        }
    }

    function init() { applyTranslations(); renderLangFlags(); }
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    window.SiteI18n = { lang: LANG, t: t };
})();
