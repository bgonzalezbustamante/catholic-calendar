# Sources and rule notes

This proof of concept uses a deliberately small, documented rule set rather than attempting to reproduce every national, diocesan or religious proper calendar.

## Primary framework

### Liturgical year and precedence

- **Universal Norms on the Liturgical Year and the Calendar** — the basis for the seasonal cycle, the Table of Liturgical Days and the principle that the higher-ranking celebration is observed when celebrations coincide.
  - USCCB overview: https://www.usccb.org/prayer-worship/liturgical-year
  - England and Wales Liturgy Office table of liturgical days: https://www.liturgyoffice.org.uk/Calendar/Info/Days.shtml

The engine encodes only the portions of the precedence table needed by the curated observance set. It is not a general-purpose Ordo generator.

### Popular piety and devotional periods

- **Directory on Popular Piety and the Liturgy**, especially the principle that the liturgical year takes priority over devotional practices: https://www.vatican.va/roman_curia/congregations/ccdds/documents/rc_con_ccdds_doc_20020513_vers-direttorio_en.html

This is why St Michael’s Lent is represented as `devotional`, never as a Roman liturgical season.

## Movable dates

### Easter cycle

Gregorian Easter is calculated algorithmically. The selected movable dates are then expressed as offsets from Easter Sunday:

- Ash Wednesday: −46 days
- Palm Sunday: −7
- Holy Thursday: −3
- Good Friday: −2
- Holy Saturday: −1
- Second Sunday of Easter / Divine Mercy Sunday: +7
- Ascension: +39
- Pentecost: +49
- Mary, Mother of the Church: +50
- Trinity Sunday: +56
- Corpus Christi: +60
- Sacred Heart: +68
- Immaculate Heart: +69

The PoC uses the universal Thursday dates for Ascension and Corpus Christi rather than national Sunday transfers.

### Advent

The First Sunday of Advent is derived as the Sunday occurring from 27 November through 3 December. Christ the King is the immediately preceding Sunday. Advent runs from the First Sunday of Advent through 24 December at civil-date granularity.

### Memorials on privileged weekdays

GIRM 355 permits an Obligatory or Optional Memorial on weekdays of Lent (except Ash Wednesday and Holy Week), on 17–24 December, and within the Christmas Octave to be commemorated while the liturgical weekday retains precedence. The Collect may be taken from the memorial. The PoC therefore uses a distinct `commemoration-eligible` status rather than asserting that the commemoration was actually chosen. For continuity, the demonstration UI renders this state with the existing “Commemorated” label and leaves the composed display unchanged.

References:
- USCCB, General Instruction of the Roman Missal, no. 355: https://www.usccb.org/prayer-and-worship/the-mass/general-instruction-of-the-roman-missal/girm-chapter-7
- Holy See, General Instruction of the Roman Missal, no. 355: https://www.vatican.va/roman_curia/congregations/ccdds/documents/rc_con_ccdds_doc_20030317_ordinamento-messale_en.html

## Transfers and collisions

### General rule

Universal Norms no. 60 provide that a solemnity impeded by a higher-ranking liturgical day is transferred to the nearest eligible day; other lower-ranking celebrations are omitted for that year. The PoC preserves those lower-ranking selected dates as `impeded` diagnostic entries rather than deleting them from the data model, and `impededBy` names the selected celebration that takes the day when there is one (for example, Ash Wednesday or Most Holy Trinity), otherwise the kind of liturgical day.

The engine does not implement Universal Norms no. 60 as a general transfer rule. It transfers only Saint Joseph, the Annunciation and the Immaculate Conception by rule, plus the selected solemnity collisions described below. A regression test checks that no selected solemnity is left impeded in any year from 2000 to 2100, so adding a movable solemnity will fail the suite until a transfer rule is written for it.

### Saint Joseph

The Liturgy Office guidance records:

- a Sunday-in-Lent occurrence is transferred to Monday;
- Palm Sunday / Holy Week occurrences are anticipated to the nearest available day, generally the Saturday before Palm Sunday.

Reference: https://www.liturgyoffice.org.uk/Calendar/Sunday/OT2Solemnities.shtml

The 2008 calendar note documents the exceptional Holy Week arrangement: https://liturgyoffice.org.uk/Calendar/Info/Ordo2008.pdf

### Annunciation

The same guidance records transfer to Monday when 25 March falls on a Sunday of Lent, and transfer after the Second Sunday of Easter when impeded by Palm Sunday, Holy Week, Easter Sunday or the Easter Octave.

Reference: https://www.liturgyoffice.org.uk/Calendar/Sunday/OT2Solemnities.shtml

The 2024 transfer to 8 April provides a regression case.

### Immaculate Conception

When 8 December falls on a Sunday of Advent, the solemnity is transferred to Monday. The 2024 calendar provides a regression case.

### Selected solemnity collisions

In 2022 the Sacred Heart and the Nativity of Saint John the Baptist both fell on 24 June. The Holy See kept the solemnity of the Lord on 24 June and anticipated Saint John to 23 June (outside places where Saint John had a proper higher status).

Reference: https://www.liturgyoffice.org.uk/Calendar/2022/Ordo-2022.pdf

The engine generalises this pattern only within the selected solemnity set by preferring celebrations of the Lord, then Marian solemnities, then saints, and transferring the lower selected solemnity to the closest eligible date, preferring the preceding date on an equal-distance tie. Within the supported range this rule also moves Saint John the Baptist to 23 June in 2033 and 2044 (Sacred Heart) and in 2038 (Corpus Christi), and Saints Peter and Paul to 28 June in 2057 and 2068 (Sacred Heart). These cases follow the 2022 pattern but have no Holy See precedent of their own, so they remain unverified; the Peter and Paul cases are the furthest extension of it. This is a pragmatic PoC rule and should be reviewed before the engine is presented as a complete canonical calendar library.

## Selected saints

The curated saints layer includes a small number of saints relevant to the intended calendar rather than reproducing the complete sanctoral cycle.

- Saint Bernadette Soubirous — 16 April. Vatican sources consistently commemorate Bernadette on this date, but she is not listed in the Universal Calendar. The PoC therefore includes her as a curated optional memorial rather than assigning a universal memorial rank.
- Saint Benedict of Nursia — 11 July. The Universal Calendar assigns memorial rank. Regional calendars in Europe may elevate Saint Benedict to a feast as a patron of Europe; this package retains the universal baseline rank.

References:
- Vatican News, Saint Bernadette Soubirous, 16 April: https://www.vaticannews.va/en/saints/04/16/st--mary-bernardette-soubirous--virgin.html
- Benedict XVI, homily of 16 April 2012 referring to the memorial of Saint Bernadette: https://www.vatican.va/content/benedict-xvi/en/homilies/2012/documents/hf_ben-xvi_hom_20120416_85-bxvi.html
- Universal Calendar, July — Saint Benedict, 11 July, memorial: https://www.liturgyoffice.org.uk/Calendar/Universal/JulUC.shtml
- Vatican News, Saint Benedict: https://www.vaticannews.va/en/saints/07/11/st--benedict--abbot--patron-of-europe.html

## Major feast audit

A review against the Universal Calendar identified two structurally important omissions that fit the curated scope without expanding to the complete sanctoral calendar:

- Transfiguration of the Lord — 6 August, feast.
- Holy Family of Jesus, Mary and Joseph — feast on the Sunday within the Octave of the Nativity; when there is no Sunday within the octave, 30 December.

References:
- Universal Calendar, August: https://www.liturgyoffice.org.uk/Calendar/Universal/AugUC.shtml
- Universal Calendar, December: https://www.liturgyoffice.org.uk/Calendar/Universal/DecUC.shtml

The broader sanctoral calendar remains deliberately incomplete. For example, Saint John Henry Newman was inscribed in the General Roman Calendar as an optional memorial on 9 October by decree dated 9 November 2025 and published in 2026; it is a candidate for a future expansion of the saints layer rather than part of this major-feast audit.

Holy See reference:
- Saint John Henry Newman decree: https://press.vatican.va/content/salastampa/en/bollettino/pubblico/2026/02/03/260203a.html

## Saint Francis of Assisi

Saint Francis of Assisi is included on 4 October with the rank of memorial in the General Roman Calendar baseline. The engine keeps this canonical rank even when the day is described colloquially as the feast of Saint Francis. In years when 4 October falls on a Sunday, the Sunday takes precedence and the memorial remains available as an impeded nominal entry in this PoC.

Holy See references:
- Pope Leo XIV, *Dilexi te* (4 October 2025), issued on the Memorial of Saint Francis of Assisi: https://www.vatican.va/content/leo-xiv/en/apost_exhortations/documents/20251004-dilexi-te.html
- Holy See calendar of papal celebrations (4 October 2023), identifying the Memorial of Saint Francis of Assisi: https://press.vatican.va/content/salastampa/en/bollettino/pubblico/2023/08/29/230829a.html

## Marian additions

The curated set includes universal Marian observances relevant to the intended site display, including:

- Our Lady of Lourdes — 11 February, optional memorial. The Holy See continues to identify 11 February as the liturgical memorial of Our Lady of Lourdes; the PoC includes an explicit regression test ensuring it is observed on an ordinary weekday such as 11 February 2026.
- Our Lady of Fatima — 13 May, optional memorial; represented from 2002 in this PoC.
- Our Lady of Mount Carmel — 16 July, optional memorial.
- Presentation of the Blessed Virgin Mary — 21 November, memorial.
- Our Lady of Loreto — 10 December, optional memorial; represented from 2019, when it was inscribed in the General Roman Calendar.
- Our Lady of Guadalupe — 12 December, optional memorial in the General Roman Calendar; represented from 2002 in this PoC.
- Blessed Virgin Mary, Mother of the Church — Monday after Pentecost; represented from 2018.
- Mary, Untier of Knots (Undoer of Knots; `María Desatanudos` in Spanish) — 28 September. This title is **not** in the General Roman Calendar, which lists Saint Wenceslaus and Saints Lawrence Ruiz and Companions on that day. As with Saint Bernadette, the PoC includes it as a curated optional memorial rather than assigning a universal rank. The date is the one widely kept for the devotion to the image venerated in Augsburg since about 1700. The devotion is also celebrated on 8 December, a date not used here because it belongs to the Immaculate Conception.

References for Mary, Untier of Knots:
- EWTN News, on the devotion, its origin in Augsburg and its 28 September observance: https://www.ewtnnews.com/vatican/pope-francis-and-our-lady-undoer-of-knots
- EWTN News (Spanish), on the image in St. Peter am Perlach, Augsburg, and the 8 December celebration: https://www.ewtnnews.com/es/mundo/cada-8-de-diciembre-se-celebra-a-la-virgen-desatanudos-la-inmaculada-que-desata-problemas-y-males
- Universal Calendar, September, which does not list this title: https://www.liturgyoffice.org.uk/Calendar/Universal/SepUC.shtml

Vatican News, Presentation of the Blessed Virgin Mary (21 November): https://www.vaticannews.va/en/liturgical-holidays/presentation-of-the-blessed-virgin-mary-.html

Holy See decree adding Our Lady of Loreto to the General Roman Calendar (10 December, optional memorial): https://www.vatican.va/content/dam/wss/roman_curia/congregations/ccdds/documents/rc_con_ccdds_doc_20191007_decreto-celebrazione-verginediloreto_en.html

Holy See reference for Our Lady of Lourdes (11 February 2026): https://press.vatican.va/content/salastampa/en/bollettino/pubblico/2026/02/11/260211e.html

Holy See notification for Mary, Mother of the Church: https://www.vatican.va/content/dam/wss/roman_curia/congregations/ccdds/documents/rc_con_ccdds_doc_20180324_notificazione-mater-ecclesiae_en.html

## Spanish observance names

Spanish labels in the Year Overview follow standard Spanish-language Roman Catholic usage, cross-checked against Holy See and Vatican News Spanish materials. Examples include `Santísimo Cuerpo y Sangre de Cristo`, `Conmemoración de todos los fieles difuntos`, `Nuestro Señor Jesucristo, Rey del Universo`, `Inmaculada Concepción` and `Natividad del Señor`.

References:
- Holy See, Code of Canon Law (Spanish), can. 1246: https://www.vatican.va/archive/cod-iuris-canonici/esp/documents/cic_libro4_cann1246-1248_sp.html
- Vatican News, liturgical feasts index: https://www.vaticannews.va/es/fiestas-liturgicas.html
- Holy See / Vatican News Spanish liturgical celebration pages for All Saints, the faithful departed, Christ the King, Immaculate Conception and Christmas.

The public `name` field remains English for backwards compatibility; `nameEs` carries the Spanish display name.

## St Michael’s Lent

St Michael’s Lent is a Franciscan devotional practice, not a liturgical season. The PoC represents the civil-date span from the Assumption (15 August) through the feast of Saints Michael, Gabriel and Raphael (29 September) inclusive and deliberately does not assign a numbered “day of Lent”.

Franciscan references:

- Secular Franciscan Order – USA: https://www.secularfranciscansusa.org/2022/08/st-michaels-lent-august-15th-to-september-29th/
- Franciscan Tradition: https://www.franciscantradition.org/blog/the-five-lents-of-francis-vjkyuy/

## Intentional limits

The engine does **not** yet implement:

- national, diocesan, parish or religious-order proper calendars;
- conference-level transfers of Epiphany, Ascension or Corpus Christi;
- every celebration in the General Roman Calendar;
- complete historical calendar changes before the current rule set;
- time-of-day boundaries for the beginning of the Paschal Triduum;
- first-vespers concurrency rules;
- local holy-day-of-obligation rules.

These limits are explicit so later packaging work can distinguish stable calendar-engine behaviour from features that require configurable jurisdictional profiles.
