# Sporné překlady sk/en k ověření (stav větve feat/cs-sk-en-only, 2026-10-29)

Formát: klíč – současná hodnota (name / archaic) – pochybnost – návrh.

## Slovenština (js/i18n/sk.js)

- [ ] `w,f` (sk.js:154) – „Test (ženin otec)“ / archaic „Svokor“ – *tesť* je archaické a nářeční, dnes se běžně říká *svokor*. Návrh: name „Svokor (ženin otec)“, archaic „Tesť“. Pozor, sk.js má „Test“ bez mäkčeňa, správně je **tesť**.
- [ ] `w,m` (sk.js:155) – „Testiná (ženina matka)“ / „Svokra“ – stejný případ. Návrh: name „Svokra (ženina matka)“, archaic „Testiná“.
- [ ] `h,f` (sk.js:156) – „Svokor (mužov otec)“ / archaic „Uhlap“ – tvar *uhlap* jsem nedohledal, může jít o výmysl. Ověřit ve slovníku (SSN, *Slovník slovenských nářečí*), případně archaic vymazat (null).
- [ ] `h,m` (sk.js:157) – archaic „Svokra“ je totéž co name. Návrh: archaic null.
- [ ] `m,f,b`, `m,m,b` (sk.js:128, 130) – „Prastrýko / prauj“ / archaic „Praujec“ – je *prauj* (bratr babičky či dědy z matčiny strany) živý tvar? Běžně se asi říká jen *prastrýko*.
- [ ] `f,f,b,s,s`, `f,f,b,s,d` (sk.js:140–141) – „Druhostupňový bratranec / sesternica“ – kalk z angličtiny (second cousin). Ve slovenštině je asi přirozenější *bratranec z druhého kolena*. Stejné slovo je i v archaic u sk.js:142–143, 202–203 a 208–211.
- [ ] Přiženění (sk.js:190–195, 248–253) – archaic „Pripojený prastrýko“ – nepřirozené. Návrh: „prastrýko (prižení)“ nebo „prastrýko cez manželstvo“.
- [ ] `step_h`, `step_w` (sk.js:76–77) – „Druh / Družka“ – úřední a staromódní, ale odpovídá české verzi. Alternativa: „Partner / Partnerka“.
- [ ] `s,w,f` … `d,h,m` (sk.js:216–219) – „Svat / Svatka“, archaic „Starosvat(ka)“ – existuje ve slovenštině *svat / svatka* v tomto významu? Případně *svokor/svokra môjho syna* nebo nářeční *družba*? Ověřit.

## Angličtina (js/i18n/en.js)

- [ ] `s,w,f` … `d,h,m` (en.js:216–219) – „Co-father-in-law / Co-mother-in-law“ – vzácný výraz, běžná angličtina pro to nemá jedno slovo. Popis „the other side's father of your grandchildren“ je navíc **věcně špatně**: je to dědeček, ne otec tvých vnoučat. Návrh: name „Co-father-in-law“, popis „Father of your son's wife (your child's father-in-law)“.
- [ ] `step_h`, `step_w` (en.js:76–77) – „Partner (male/female)“ / archaic „Boyfriend/Girlfriend“ – „Boyfriend“ není archaický tvar. Návrh: archaic null, nebo „Common-law husband / wife“.
- [ ] Tokeny `step_h` / `step_w` v `labels.tokens` (en.js:~52) jsou „new husband / new wife“, ale relace je „Partner“. Sjednotit.

## Podezřelé i v češtině (zdroj cs.js)

- [ ] `f,f,b,h` a podobné (cs.js:1196 a dál, sk.js:248–253, en.js:248) – cesta „manžel bratra dědy“ (stejnopohlavní manželství), ale jméno je „Prastrýc“ / „Great-Uncle by marriage“. Česky by to byl spíš „manžel prastrýce“. Popis v cs („Manžel prastrýce z otcovy strany“) sedí, jméno ne. Rozhodnout, jak tyto klíče pojmenovat.
