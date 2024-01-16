// ==UserScript==
// @name         Scripture References
// @namespace    http://tampermonkey.net/
// @version      0.1
// @description  try to take over the world!
// @author       You
// @match        https://www.churchofjesuschrist.org/study/scriptures/*
// @grant        none
// ==/UserScript==

(function() {
    'use strict';
    function perform(count) {
        var refDict = {};
        var allRefs = document.querySelectorAll("main > div > aside p > a");
        if (count == undefined) count = 0;
        if (allRefs.length == 0 && count * 10 < 7) {
            setTimeout(perform, 500, count + 1);
            return;
        }
        for (var ref of allRefs) {
            var key = ref.getAttribute("href").replace("/#note", "");
            if (!refDict.hasOwnProperty(key)) {
                refDict[key] = [];
            }
            refDict[key].push(ref.innerText.replace(/\s/g, ' ').replace('—', '-'));
        }

        var rawChapters = localStorage.getItem("chapters");
        if (!rawChapters) {
            rawChapters = '{}';
        }
        var chapters = JSON.parse(rawChapters);
        var title = document.querySelector("#app > div > main > div > div > header > span > span > div").innerText;
        var titleReplacements = {
            '-': '—',
            'JS-M': 'Joseph Smith-Matthew',
            'JS-H': 'Joseph Smith-History',
            'A of F': 'Articles of Faith',

            ' ': /\s/g,
            'Ne.': 'Nephi',
            'W of M': 'Words of Mormon',
            'Morm.': 'Mormon',
            'Moro.': 'Moroni',

            'Gen.': 'Genesis',
            'Ex.': 'Exodus',
            'Lev.': 'Leviticus',
            'Num.': 'Numbers',
            'Deut.': 'Deuteronomy',
            'Josh.': 'Joshua',
            'Judg.': 'Judges',
            '1 Sam.': '1 Samuel',
            '2 Sam.': '2 Samuel',
            '1 Kgs.': '1 Kings',
            '2 Kgs.': '2 Kings',
            '1 Chr.': '1 Chronicles',
            '2 Chr.': '2 Chronicles',
            'Neh.': 'Nehemiah',
            'Esth.': 'Esther',
            'Psalm': 'Psalms',
            'Ps.': 'Psalm',
            'Prov.': 'Proverbs',
            'Eccl.': 'Ecclesiastes',
            'Song of Solomon': 'Solomon\'s Song',
            'Song': 'Song of Solomon',
            'Isa.': 'Isaiah',
            'Jer.': 'Jeremiah',
            'Lam.': 'Lamentations',
            'Ezek.': 'Ezekiel',
            'Dan.': 'Daniel',
            'Obad.': 'Obadiah',
            'Hab.': 'Habakkuk',
            'Zeph.': 'Zephaniah',
            'Hag.': 'Haggai',
            'Zech.': 'Zechariah',
            'Mal.': 'Malachi',

            'Matt.': 'Matthew',
            'Rom.': 'Romans',
            '1 Cor.': '1 Corinthians',
            '2 Cor.': '2 Corinthians',
            'Gal.': 'Galatians',
            'Eph.': 'Ephesians',
            'Philip.': 'Philippians',
            'Col.': 'Colossians',
            '1 Thes.': '1 Thessalonians',
            '2 Thes.': '2 Thessalonians',
            '1 Tim.': '1 Timothy',
            '2 Tim.': '2 Timothy',
            'Philem.': 'Philemon',
            'Heb.': 'Hebrews',
            '1 Pet.': '1 Peter',
            '2 Pet.': '2 Peter',
            '1 Jn.': '1 John',
            '2 Jn.': '2 John',
            '3 Jn.': '3 John',
            'Rev.': 'Revelation',

            'D&C': 'Doctrine and Covenants',
            'OD': 'Official Declaration',
            'Abr.': 'Abraham'
        };
        for (var sub in titleReplacements) {
            title = title.replace(titleReplacements[sub], sub);
        }
        chapters[title] = refDict;
        console.log(refDict);
        localStorage.setItem("chapters", JSON.stringify(chapters));
        setTimeout(() => {
           document.querySelectorAll("#app > div > main > div > div > span > a")[1].click();
        }, 500);
    }
    var lastHref = location.href;
    setInterval(function() {
        if (lastHref != location.href) {
            setTimeout(perform, 500);
            lastHref = location.href;
        }
    }, 100);
    perform();
})();

