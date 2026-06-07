// --- CORE & STORAGE ---
function switchView(id) { document.querySelectorAll('.view').forEach(v => v.classList.remove('active')); document.getElementById(id).classList.add('active'); if(id === 'view-training') renderTrainingList(); window.scrollTo(0,0); }
function getStore(key, def) { try { const val = localStorage.getItem(key); return val ? JSON.parse(val) : def; } catch(e) { return def; } }

function setStore(key, val) { 
    try { 
        localStorage.setItem(key, JSON.stringify(val)); 
    } catch(e) { 
        if (e.name === 'QuotaExceededError' || e.code === 22) {
            alert("⚠️ Speicher voll! Bitte lösche alte Daten (z.B. Bilder im Fahndungsblatt oder Dokumentensafe), um Platz zu machen.");
        } else {
            console.error("Fehler beim Speichern:", e);
        }
    } 
}

// --- NEU: ZWIEBELSCHALEN AUDIT ---
const initialAuditData = [
    {
        cat: "Bauliche Maßnahmen: Allgemein", icon: "🧱",
        items: [
            { id: "ba1", t: "Türspion, Kamera, Vorhängekette installiert", c: false, d: "" },
            { id: "ba2", t: "Außenbeleuchtung, Bewegungsmelder", c: false, d: "" },
            { id: "ba3", t: "Rauchmelder & Feuerlöscher (Eingang/Öffentliche Räume)", c: false, d: "" },
            { id: "ba4", t: "Fahrzeug geschützt geparkt (Brandanschlag-Prävention)", c: false, d: "" }
        ]
    },
    {
        cat: "Bauliche Maßnahmen: Büro/Arbeit", icon: "🏢",
        items: [
            { id: "bb1", t: "Zweiter Flucht- und Rettungsweg frei", c: false, d: "" },
            { id: "bb2", t: "Abschaltung/Unterbrechung Aufzug möglich", c: false, d: "" }
        ]
    },
    {
        cat: "Bauliche Maßnahmen: Zuhause", icon: "🏠",
        items: [
            { id: "bz1", t: "Zaun/Übersteigschutz (optische/juristische Trennung)", c: false, d: "" },
            { id: "bz2", t: "Fenster/Türen verstärkt (Sicherheitsfolie / durchwurfhemmend)", c: false, d: "" },
            { id: "bz3", t: "Rollläden ertüchtigt, Klemmsicherung", c: false, d: "" },
            { id: "bz4", t: "Einbau Alarmanlage", c: false, d: "" }
        ]
    },
    {
        cat: "Organisatorisch: Allgemein", icon: "📋",
        items: [
            { id: "oa1", t: "Gebäudepläne bei Polizei hinterlegt", c: false, d: "" },
            { id: "oa2", t: "Auskunftssperre (Meldeamt) eingerichtet", c: false, d: "" },
            { id: "oa3", t: "Datenhygiene (Accounts gelöscht, kein privates Impressum)", c: false, d: "" },
            { id: "oa4", t: "Notfallpläne (Bedrohung, Nothilfe, Fahndung, Events) erstellt", c: false, d: "" },
            { id: "oa5", t: "Alarmierungsapp (Nora) & Taschenalarm griffbereit", c: false, d: "" }
        ]
    },
    {
        cat: "Organisatorisch: Büro/Arbeit", icon: "💼",
        items: [
            { id: "ob1", t: "Hausrecht geklärt / Sicherheitsdienst eingebunden", c: false, d: "" },
            { id: "ob2", t: "Wurfgeschosse/Stichwaffen (Scheren, Brieföffner) außer Reichweite", c: false, d: "" },
            { id: "ob3", t: "Ecken und Kanten an Möbeln/Wänden abgerundet", c: false, d: "" },
            { id: "ob4", t: "Glasflächen bruchsicher (kein scharfkantiges Splittern)", c: false, d: "" },
            { id: "ob5", t: "Personaltoiletten verschlossen & von Kunden getrennt", c: false, d: "" },
            { id: "ob6", t: "Beschilderung: Waffen-/Hundeverbot", c: false, d: "" }
        ]
    },
    {
        cat: "Organisatorisch: Zuhause", icon: "🏡",
        items: [
            { id: "oz1", t: "Nachbarschaft eingebunden (gemeinsame Vorsicht)", c: false, d: "" },
            { id: "oz2", t: "Türöffnung nur nach Prüfung (Spion/Kamera)", c: false, d: "" },
            { id: "oz3", t: "Kamera/Handy für Beweissicherung an der Tür griffbereit", c: false, d: "" }
        ]
    },
    {
        cat: "Personelle Maßnahmen", icon: "👤",
        items: [
            { id: "p1", t: "Selbstverteidigungstraining absolviert (z.B. grofs.de)", c: false, d: "" },
            { id: "p2", t: "Pfefferspray/Abwehrspray beschafft und griffbereit", c: false, d: "" },
            { id: "p3", t: "Konsequenter Verschluss von Nebeneingängen verinnerlicht", c: false, d: "" },
            { id: "p4", t: "Eigene Erpressbarkeit kritisch ermittelt", c: false, d: "" }
        ]
    }
];

function initAudit() {
    let auditData = getStore('prep_audit_v1', null);
    if (!auditData) {
        setStore('prep_audit_v1', initialAuditData);
        auditData = initialAuditData;
    }
    renderAudit(auditData);
}

function toggleAuditItem(catIdx, itemIdx) {
    let auditData = getStore('prep_audit_v1');
    let item = auditData[catIdx].items[itemIdx];
    item.c = !item.c;
    item.d = item.c ? 'Geprüft: ' + new Date().toLocaleDateString('de-DE') : '';
    setStore('prep_audit_v1', auditData);
    renderAudit(auditData);
}

function renderAudit(auditData) {
    let html = "";
    auditData.forEach((category, cIdx) => {
        html += `<details class="tactical-details" style="border-left-color:#8e44ad;"><summary>${category.icon} ${category.cat}</summary>`;
        category.items.forEach((item, iIdx) => {
            html += `<div class='gear-row ${item.c?'checked':''}' onclick='toggleAuditItem(${cIdx},${iIdx})'><span class='item-lbl'>${item.c?'☑️':'⬜'} ${item.t}</span><span class="date-badge">${item.d}</span></div>`;
        });
        html += `</details>`;
    });
    document.getElementById('auditContainer').innerHTML = html;
}

// --- 2. ÜBUNGSSZENARIEN ---
const fixedScenarios = {
    "extremist_confrontation": {
        title: "Extremistischer Übergriff", icon: "🛡️", color: "#34495e", startNode: "node_1",
        nodes: {
            "node_1": { situation: "Du warst auf einer Veranstaltung zu einem politisch umstrittenen Thema (Klimaschutz, Extremismus, Religion, Geflüchtetenhilfe...) und verlässt das Gebäude. Plötzlich versperren dir drei aggressive Personen den Weg. Einer hält ein Smartphone hoch und filmt dich provokant. Sie rufen Beleidigungen.", question: "Was ist dein erster Impuls?", options: [ { text: "Stehen bleiben und auf die Provokationen inhaltlich antworten.", next: "node_2_argue", effect: "bad", feedback: "Extremisten suchen genau diese Bühne. Du lieferst ihnen Material für ihren Kanal." }, { text: "Körperliche Schutzhaltung einnehmen (Hände schützend vor den Körper, aber offen), Augenkontakt halten und nicht provozieren lassen.", next: "node_2_posture", effect: "good", feedback: "Perfekte Impulskontrolle und Schutzhaltung nach innen." } ] },
            "node_2_argue": { situation: "Du fängst an zu diskutieren. Sie lachen dich aus, treten näher an dich heran. Die Lage heizt sich auf.", question: "Was nun?", options: [ { text: "Das Handy wegschlagen.", next: "end_pr_disaster", effect: "bad", feedback: "Das ist Körperverletzung / Sachbeschädigung. Genau das wollten sie provozieren." }, { text: "Abbrechen und deeskalieren.", next: "node_2_posture", effect: "neutral", feedback: "Gerade noch rechtzeitig besonnen." } ] },
            "node_2_posture": { situation: "Sie stehen im Weg und provozieren ('Sonst was?!'). Deine Fluchtroute nach vorne ist blockiert.", question: "Wie handelst du verbal und taktisch?", options: [ { text: "Laut und bestimmt fordern: 'Machen Sie mir sofort den Weg frei!'", next: "node_3_demand", effect: "good", feedback: "Richtig. Klare, laute Grenzsetzung. Das schafft Zeugen und dokumentiert den Nötigungsversuch." }, { text: "Ihnen drohen ('Ich rufe meine Leute').", next: "end_escalation", effect: "bad", feedback: "Das eskaliert die Gewaltspirale sofort. Sie sind in der Überzahl." } ] },
            "node_3_demand": { situation: "Zwei weichen leicht zurück, aber einer bleibt stur stehen. Er baut sich vor dir auf.", question: "Dein letzter Schritt?", options: [ { text: "Ich dränge mich mit Gewalt an ihm vorbei.", next: "end_violence", effect: "bad", feedback: "Zu hohes Risiko für Messer oder verdeckte Waffen im Nahkampf." }, { text: "Sofortiger taktischer Rückzug (Flucht zurück ins Gebäude/Belebtes Areal), lautes Rufen um Öffentlichkeit herzustellen und Notruf 110.", next: "end_success", effect: "good", feedback: "Exzellent! Du hast die Eskalationsspirale durchbrochen, Öffentlichkeit hergestellt und den Eigenschutz priorisiert." } ] },
            "end_pr_disaster": { situation: "Szenario gescheitert: Das zusammengeschnittene Video geht viral. Du stehst als Aggressor da und kassierst eine Anzeige.", end: true },
            "end_escalation": { situation: "Szenario gescheitert: Die Täter nutzen deine Drohung als Vorwand, um dich zusammenzuschlagen.", end: true },
            "end_violence": { situation: "Szenario fatal gescheitert: Im unkontrollierten Nahkampf wurdest du verletzt. Extremisten sind oft bewaffnet.", end: true },
            "end_success": { situation: "Szenario meisterhaft bestanden! Du hast die Provokation ins Leere laufen lassen, bist unversehrt und die Polizei ermittelt wegen Nötigung.", end: true }
        }
    },
    "fire_branching": {
        title: "Brand im Gebäude", icon: "🔥", color: "#e74c3c", startNode: "node_1",
        nodes: {
            "node_1": { situation: "Du riechst plötzlich extrem beißenden Rauch, der unter deiner Wohnungstür durchdringt. Dein Rauchmelder ist noch still.", question: "Was tust du als erstes?", options: [ { text: "Wohnungstür sofort weit öffnen und im Treppenhaus nachsehen, wo es brennt.", next: "node_2_bad", effect: "bad", feedback: "Gefährlich! So kann sofort tödlicher Brandrauch in deine noch sichere Wohnung eindringen." }, { text: "Tür vorsichtig mit dem Handrücken auf Hitze prüfen, aber geschlossen lassen.", next: "node_2_good", effect: "good", feedback: "Richtig! Du prüfst die Gefahr, ohne dich dem toxischen Rauch auszusetzen." } ] },
            "node_2_good": { situation: "Die Tür ist nicht heiß. Du öffnest sie einen Spalt breit, um den Fluchtweg zu prüfen.", question: "Nächster Schritt?", options: [ { text: "Erstmal Wertsachen, wichtige Dokumente und den Laptop zusammensuchen.", next: "node_3_delay", effect: "bad", feedback: "Falsch! Bei einem Feuer zählt jede Sekunde. Sachwerte sind ersetzbar, dein Leben nicht." }, { text: "Fluchtweg prüfen. Wenn rauchfrei: Sofort evakuieren und Nachbarn warnen.", next: "node_3_escape", effect: "good", feedback: "Sehr gut! Eine frühzeitige, sichere Evakuierung ist optimal." } ] },
            "node_2_bad": { situation: "Du reißt die Tür auf. Dichter, schwarzer Rauch strömt sofort in deinen Flur. Du musst husten.", question: "Was jetzt?", options: [ { text: "Tür sofort wieder zuschlagen, Ritzen mit nassen Handtüchern abdichten.", next: "node_3_trapped", effect: "good", feedback: "Gute Reaktion! Du hast den Fehler sofort korrigiert und deine Wohnung wieder zur Schutzzone gemacht." }, { text: "Luft anhalten, Augen zu und schnell in den verrauchten Flur rennen.", next: "node_3_panic", effect: "bad", feedback: "Tödlicher Fehler! Fliehe niemals durch verrauchte Treppenhäuser." } ] },
            "node_3_escape": { situation: "Du blickst in das Treppenhaus. Es ist bereits deutlich verraucht, du kannst die Stufen kaum noch sehen.", question: "Wie gehst du weiter?", options: [ { text: "T-Shirt vor den Mund halten und schnell nach unten flüchten.", next: "end_bad", effect: "bad", feedback: "Lebensgefahr! Schon wenige Atemzüge Brandrauch sind absolut tödliche." }, { text: "Tür sofort wieder schließen, abdichten, Notruf 112 wählen und am Fenster bemerkbar machen.", next: "end_good", effect: "good", feedback: "Perfekt! Wenn der Fluchtweg verraucht ist, bleib in der Wohnung, dichte die Tür ab und warte am Fenster auf die Rettung." } ] },
            "node_3_delay": { situation: "Du hast 3 Minuten gesucht. Als du zur Wohnungstür gehst und sie öffnest, ist der Flur bereits tiefschwarz voller Rauch.", question: "Was jetzt?", options: [ { text: "In der Wohnung bleiben, Tür abdichten, 112 wählen, am Fenster bemerkbar machen.", next: "end_neutral", effect: "neutral", feedback: "Gerettet! Aber du hast durch das Zusammensuchen von Wertsachen unnötig eine sichere Fluchtmöglichkeit verspielt." } ] },
            "node_3_trapped": { situation: "Die Wohnungstür ist zu, der Rauch bleibt draußen, aber du bist nun eingeschlossen.", question: "Dein Fokus?", options: [ { text: "112 anrufen und am offenen Fenster bemerkbar machen.", next: "end_good", effect: "good", feedback: "Korrekt! Das ist das Standardvorgehen, wenn man im Gebäude bleiben muss." } ] },
            "node_3_panic": { situation: "Du bist im dichten Rauch. Dir brennen die Augen, du hustest extrem stark und bekommst keine Luft mehr.", question: "Was passiert als Nächstes?", options: [ { text: "Ich verliere die Orientierung und werde ohnmächtig.", next: "end_bad", effect: "bad", feedback: "Genau. Brandrauch führt in kürzester Zeit zur Bewusstlosigkeit." } ] },
            "end_good": { situation: "Szenario erfolgreich beendet: Du hast überlebt und sehr besonnen gehandelt.", end: true },
            "end_neutral": { situation: "Szenario beendet: Du hast überlebt, bist aber ein unnötiges, tödliches Risiko im Keller eingegangen.", end: true },
            "end_bad": { situation: "Szenario beendet: Deine Handlungen hätten in der Realität tödlich enden können.", end: true }
        }
    },
    "blackout_multimodal": {
        title: "Blackout am Abend", icon: "⚡", color: "#f1c40f", startNode: "node_1",
        nodes: {
            "node_1": { situation: "Abends fällt plötzlich der Strom aus. Deine Wohnung ist dunkel, draußen ebenfalls.", question: "Was ist dein erster Schritt?", options: [ { text: "Handy nehmen und Social Media checken", next: "node_2_delay", effect: "neutral", feedback: "Information ist wichtig, aber keine Priorität im ersten Moment." }, { text: "Lichtquelle holen, Lage prüfen und Notstrom-Backup (Powerstation) aktivieren", next: "node_2_check", effect: "good", feedback: "Richtig – Übersicht und eine autarke Stromversorgung sind der perfekte erste Schritt." } ] },
            "node_2_check": { situation: "Du hast Licht und das Backup läuft. Draußen ist es ungewöhnlich dunkel, mehrere Häuser betroffen.", question: "Wie gehst du weiter vor?", options: [ { text: "Fenster öffnen und Umgebung beobachten", next: "node_3_outside", effect: "good", feedback: "Du verschaffst dir ein Lagebild." }, { text: "Einfach abwarten", next: "node_3_passive", effect: "neutral", feedback: "Du verlierst Zeit für Vorbereitung." } ] },
            "node_2_delay": { situation: "Du verlierst einige Minuten am Handy. Akku sinkt.", question: "Was jetzt?", options: [ { text: "Jetzt Licht holen und prüfen", next: "node_2_check", effect: "neutral", feedback: "Noch korrigierbar." } ] },
            "node_3_outside": { situation: "Du hörst Stimmen im Hausflur. Jemand wirkt aufgeregt.", question: "Wie reagierst du?", options: [ { text: "Tür öffnen und nachsehen", next: "node_4_risk", effect: "bad", feedback: "Unklare Lage – potenzielles Risiko." }, { text: "Tür geschlossen lassen und zuhören", next: "node_4_safe", effect: "good", feedback: "Du bleibst geschützt und sammelst Infos." } ] },
            "node_3_passive": { situation: "Du wartest. Es bleibt dunkel. Geräusche im Haus nehmen zu.", question: "Was jetzt?", options: [ { text: "Jetzt aktiv Lage klären", next: "node_3_outside", effect: "neutral", feedback: "Du holst nach, was du früher hättest tun können." } ] },
            "node_4_safe": { situation: "Du hörst: 'Überall Strom weg.' Keine Panik, aber Unsicherheit.", question: "Dein nächster Schritt?", options: [ { text: "Wichtige Dinge vorbereiten: Sensible Geräte vom Netz nehmen, Kühlschrank zu lassen.", next: "node_5_prepare", effect: "good", feedback: "Richtig – Vorbereitung schafft Stabilität und schützt vor Überspannung." }, { text: "Nichts tun und hoffen", next: "node_5_passive", effect: "bad", feedback: "Du verlierst Handlungsspielraum." } ] },
            "node_4_risk": { situation: "Im Flur ist es dunkel, mehrere Personen sprechen durcheinander.", question: "Was jetzt?", options: [ { text: "Zurück in die Wohnung", next: "node_4_safe", effect: "neutral", feedback: "Rückzug reduziert Risiko." }, { text: "Diskussion mit Fremden anfangen", next: "end_bad", effect: "bad", feedback: "Unnötige Eskalation in unklarer Lage." } ] },
            "node_5_prepare": { situation: "Du bist vorbereitet. Geräte gesichert, Kühlschrank bleibt zu.", question: "Wie gehst du weiter vor?", options: [ { text: "Informationen aktiv einholen (Kurbelradio, NINA App checken falls Netz da).", next: "end_good", effect: "good", feedback: "Exzellent! Genau so bleibst du handlungsfähig." } ] },
            "node_5_passive": { situation: "Du wartest weiter ohne Vorbereitung.", question: "Ergebnis?", options: [ { text: "Unsicherheit steigt", next: "end_neutral", effect: "neutral", feedback: "Keine Eskalation, aber unnötiges Risiko." } ] },
            "end_good": { situation: "Du hast strukturiert reagiert und bist perfekt vorbereitet.", end: true },
            "end_neutral": { situation: "Du bist durchgekommen, aber ohne klare Strategie.", end: true },
            "end_bad": { situation: "Die Situation ist durch mangelnde Vorbereitung unnötig eskaliert.", end: true }
        }
    },
    "stranded_partner": {
        title: "Partner in Not & Anhalter", icon: "🚗", color: "#2980b9", startNode: "node_1",
        nodes: {
            "node_1": { situation: "Blackout. Dein Partner / Deine Partnerin ruft an: Steckt mit leerem Tank auf einer dunklen Landstraße 40 km entfernt fest.", question: "Wie reagierst du?", options: [ { text: "Sofort ins Auto springen und losrasen.", next: "node_rush", effect: "bad", feedback: "Gefährlich! Unvorbereitet ins Chaos zu fahren, führt meist zu weiteren Problemen." }, { text: "Ressourcen (Tank, Reservekanister, Notfallset) prüfen und Route checken.", next: "node_prep", effect: "good", feedback: "Richtig. Eigenschutz geht vor. Nur wer vorbereitet ist, kann anderen helfen." } ] },
            "node_rush": { situation: "Du fährst los. Nach 20 km steuste du in einem Stau (Ampelausfälle). Dein eigener Tank geht zur Neige.", question: "Was nun?", options: [ { text: "Auto stehen lassen und zu Fuß in der Dunkelheit weitergehen.", next: "end_bad", effect: "bad", feedback: "Falsch. Du trennst dich von deinem Schutzraum und begibst dich unvorbereitet in Gefahr." }, { text: "Im Auto bleiben, Türen verriegeln und abwarten.", next: "end_neutral", effect: "neutral", feedback: "Du bist vorerst sicher, aber deine Begleitung wartet vergebens." } ] },
            "node_prep": { situation: "Du hast das Auto-Notfallset (Decke, Wasser) und den vollen Kanister eingepackt. Auf halber Strecke im dunklen Wald winkt plötzlich jemand panisch mit einer Taschenlampe neben einem liegengebliebenen Auto am Straßenrand.", question: "Wie verhältst du?", options: [ { text: "Sofort anhalten, aussteigen und helfen.", next: "node_hitch_danger", effect: "bad", feedback: "Falsch! Bei Blackout/Krisen ist das Risiko eines Überfalls auf einsamen Straßen extrem hoch." }, { text: "Vorbeifahren, in sicherer Entfernung halten, Türen verriegelt lassen und 112 wählen.", next: "node_hitch_safe", effect: "good", feedback: "Perfekt! Du leistest Hilfe (Notruf), gefährdest dich aber nicht selbst." } ] },
            "node_hitch_danger": { situation: "Du steigst aus. Zwei weitere Personen kommen aus dem Wald. Es war eine Falle, sie fordern deine Autoschlüssel.", question: "Was tust du?", options: [ { text: "Ich kämpfe um mein Auto.", next: "end_injury", effect: "bad", feedback: "Gescheitert. Du bist in der Unterzahl und unbewaffnet. Es geht nur noch um dein Leben." }, { text: "Ich übergebe das Auto und flüchte in den Wald.", next: "end_robbed", effect: "neutral", feedback: "Überlebt, aber Auto, Notfallset und Kanister sind weg. Mission gescheitert." } ] },
            "node_hitch_safe": { situation: "Die Polizei ist informiert und übernimmt. Du fährst weiter und erreichst deinen Partner. Es ist eisig kalt.", question: "Was nun?", options: [ { text: "Wir nutzen die warmen Decken aus meinem Notfallset, füllen den Tank und fahren vorsichtig heim.", next: "end_good", effect: "good", feedback: "Die Vorbereitung hat sich extrem ausgezahlt." } ] },
            "end_good": { situation: "Szenario exzellent gemeistert. Ihr seid sicher und warm zuhause angekommen.", end: true },
            "end_neutral": { situation: "Szenario beendet: Die Situation ist festgefahren. Du hast niemanden retten können.", end: true },
            "end_bad": { situation: "Gescheitert: Du bist nun selbst gestrandet und in akuter Gefahr.", end: true },
            "end_injury": { situation: "Fatal gescheitert: Du wurdest bei dem Überfall schwer verletzt.", end: true },
            "end_robbed": { situation: "Szenario beendet: Du wurdest ausgeraubt und musst nun selbst gerettet werden.", end: true }
        }
    },
    "storm_flood": {
        title: "Sturm & Sturzflut", icon: "🌊", color: "#27ae60", startNode: "node_1",
        nodes: {
            "node_1": { situation: "Die NINA-App warnt extrem laut vor einer Sturzflut. Starkregen setzt ein, das Wasser auf der Straße steigt rasant an.", question: "Was ist deine erste Handlung?", options: [ { text: "Schnell in den Keller laufen, um Wertsachen und Erinnerungsstücke hochzutragen.", next: "node_basement", effect: "bad", feedback: "Lebensgefahr! Wasser kann Türen blockieren und den Keller in Sekunden fluten." }, { text: "Erdgeschoss absichern (Fenster zu), Notgepäck greifen und in obere Stockwerke gehen.", next: "node_upstairs", effect: "good", feedback: "Richtig! Bei Hochwasser immer sofort in höher gelegene Stockwerke flüchten." } ] },
            "node_basement": { situation: "Du bist im Keller. Plötzlich drückt eine Schlammlawine das Kellerfenster ein. Das Wasser steigt rasend schnell auf Kniehöhe.", question: "Was jetzt?", options: [ { text: "Noch schnell die Fotokisten greifen und dann zur Treppe.", next: "end_drown", effect: "bad", feedback: "Falsch! Der Wasserdruck an der Tür wird dich einschließen. Jede Millisekunde zählt." }, { text: "Alles stehen und liegen lassen, sofort zur Treppe und nach oben.", next: "end_lucky_escape", effect: "neutral", feedback: "Gerade noch entkommen. Das war extrem riskant und hätte tödlich enden können." } ] },
            "node_upstairs": { situation: "Du bist in Sicherheit im ersten Stock. Du siehst, wie das Wasser nun ins Erdgeschoss drückt. Die untersten Steckdosen sind bald erreicht.", question: "Was tust du?", options: [ { text: "Hauptsicherung (FI-Schalter) für das gesamte Haus im Flurkasten ausschalten.", next: "node_power_off", effect: "good", feedback: "Korrekt! Das verhindert tödliche Stromschläge durch das Wasser." }, { text: "Nichts tun. Wasser leitet den Haushaltsstrom nicht so stark.", next: "node_electrocution", effect: "bad", feedback: "Tödlicher Irrtum! Strom und Wasser sind eine fatale Kombination." } ] },
            "node_power_off": { situation: "Der Strom ist aus. Es wird dunkel. Stunden später klopft die Feuerwehr ans Fenster im 1. Stock: Evakuierung mit einem Schlauchboot.", question: "Wie handelst du?", options: [ { text: "Notgepäck (Dokumente, Medikamente) mitnehmen und den Anweisungen der Retter folgen.", next: "end_good", effect: "good", feedback: "Perfekt! Du bist auf Anweisungen vorbereitet und hast alles Wichtige dabei." }, { text: "Ich bleibe hier, das Wasser wird schon wieder sinken.", next: "end_stubborn", effect: "bad", feedback: "Falsch. Wenn das Haus unterspült wird, besteht Einsturzgefahr." } ] },
            "end_good": { situation: "Szenario exzellent gemeistert! Du hast dich und andere geschützt und bist sicher evakuiert worden.", end: true },
            "end_lucky_escape": { situation: "Szenario beendet: Du hast knapp überlebt, aber bist ein massives, potenziell tödliches Risiko im Keller eingegangen.", end: true },
            "end_drown": { situation: "Szenario fatal gescheitert: Du wurdest im Keller eingeschlossen. Die Tür ließ sich durch den Wasserdruck nicht mehr öffnen.", end: true },
            "node_electrocution": { situation: "Szenario fatal gescheitert: Das Wasser im Erdgeschoss wurde unter Strom gesetzt. Es bestand akute Lebensgefahr bei Kontakt.", end: true },
            "end_stubborn": { situation: "Szenario gescheitert: Durch dein Bleiben hast du später eine viel aufwendigere und riskantere Rettung per Helikopter nötig gemacht.", end: true }
        }
    },
    "home_invasion_01": {
        title: "Ungebetener Besuch", icon: "🚪", color: "#c0392b", startNode: "node_awakening",
        nodes: {
            "node_awakening": { situation: "Es ist 3:15 Uhr nachts. Ein Kratzen und leises Poltern an der Wohnungstür reißt dich aus dem Schlaf. Dein erster Gedanke: 'Das ist sicher mein Partner / meine Partnerin, die den Schlüssel nicht findet.'", question: "Wie reagierst du?", options: [ { text: "Liegen bleiben und weiterschlafen.", next: "node_escalation_delayed", effect: "neutral", feedback: "Bequem, aber du verlierst wertvolle Zeit zur Lageklärung." }, { text: "Leise aufstehen und zur Tür schleichen, um nachzusehen.", next: "node_clue_wood", effect: "good", feedback: "Richtig. In der Nacht ist Wachsamkeit besser als blindes Vertrauen." } ] },
            "node_escalation_delayed": { situation: "Minuten vergehen. Plötzlich hörst du ein deutliches Knacken von splitterndem Holz. Das ist definitiv kein Schlüssel im Schloss.", question: "Die Lage ist ernst. Was tust du?", options: [ { text: "In den Flur rennen und 'Wer ist da?!' brüllen.", next: "node_confrontation", effect: "bad", feedback: "Gefährlich! Du gibst deine Deckung auf und provozierst eine Eskalation mit Unbekannten." }, { text: "Sofort zurück ins Schlafzimmer, Tür verriegeln und 110 wählen.", next: "node_police_call", effect: "good", feedback: "Sehr gut. Eigensicherung und professionelle Hilfe haben oberste Priorität." } ] },
            "node_clue_wood": { situation: "Du stehst im dunklen Flur. Durch das Holz der Tür hörst du ein metallisches Hebeln und das hässliche Knirschen von berstendem Holz. Einbrecher!", question: "Sie setzen zum letzten Stoß an. Deine Reaktion?", options: [ { text: "Mich bewaffnen (Küchenmesser/Sportgerät) und hinter der Tür lauern.", next: "node_confrontation", effect: "bad", feedback: "Hochriskant. Du begibst dich in einen unkalkulierbaren Nahkampf. Täter könnten bewaffnet oder in Überzahl sein." }, { text: "Schlafzimmertür verbarrikadieren (Schrank davor) und Polizei rufen.", next: "node_barricade", effect: "good", feedback: "Richtig! Jede Barriere zwischen dir und den Tätern schenkt der Polizei Zeit, einzutreffen." } ] },
            "node_confrontation": { situation: "Die Wohnungstür fliegt auf. Zwei maskierte Gestalten stürmen herein. Als sie dich sehen, zieht einer ein Brecheisen hoch.", question: "Gewalt ist unmittelbar. Was jetzt?", options: [ { text: "Angreifen und versuchen, sie zu überwältigen.", next: "end_injury", effect: "bad", feedback: "Du riskierst lebensgefährliche Verletzungen gegen zwei entschlossene Täter." }, { text: "Flucht durch das Fenster (Erdgeschoss) oder auf den Balkon und laut um Hilfe schreien.", next: "node_escape_neighbor", effect: "good", feedback: "Die beste Wahl. Sachwerte sind egal, rette deine Haut und schaffe Öffentlichkeit." } ] },
            "node_barricade": { situation: "Du hörst, wie die Täter in die Wohnung gelangen. Sie rütteln heftig an deiner Schlafzimmertür, aber der Schrank hält stand. Am Telefon ist die Leitstelle: 'Streife ist unterwegs!'", question: "Die Täter fluchen draußen. Letzter Schritt?", options: [ { text: "Laut rufen: 'Die Polizei ist informiert und am Telefon!'", next: "end_police_arrival", effect: "good", feedback: "Exzellent. Täter hassen Aufmerksamkeit und das Risiko, gefasst zu werden. Sie werden meist flüchten." } ] },
            "node_police_call": { situation: "Du bist im Schlafzimmer eingeschlossen. Draußen durchwühlen sie die Schränke. Du flüsterst mit der Polizei.", question: "Hörst du auf die Beamten?", options: [ { text: "Leise bleiben und warten, bis die Beamten sich im Haus bemerkbar machen.", next: "end_police_arrival", effect: "good", feedback: "Geduld rettet Leben. Verlasse dein Versteck erst, wenn die Polizei übernimmt." } ] },
            "node_escape_neighbor": { situation: "Du bist bei den Nachbarn angekommen. Sie haben dich reingelassen und die Polizei gerufen. Das Adrenalin pumpt, du zitterst am ganzen Körper. Der Polizist am Telefon fragt nach einer Beschreibung.", question: "Was tust du in diesen ersten Minuten nach der Flucht?", options: [ { text: "Ich bin zu geschockt. Ich sage einfach 'Zwei Männer in dunklen Klamotten' und setze mich hin.", next: "end_vague_recall", effect: "neutral", feedback: "Verständlich im Schock, aber für die sofortige Nahbereichsfahndung der Streifenwagen fast wertlos." }, { text: "Ich zwinge mich, Details zu nennen: Akzent, Logos auf der Kleidung, Auffälligkeiten bei den Schuhen.", next: "end_perfect_recall", effect: "good", feedback: "Brillant! Genau dafür ist das Fahndungsblatt in der PrApp da. Unter Stress präzise Details sichern, bevor die Erinnerung verschwimmt." } ] },
            "end_police_arrival": { situation: "Szenario erfolgreich beendet: Das Blaulicht flackert draußen. Die Täter sind beim Anblick der Polizei geflüchtet oder wurden festgenommen. Du bist unverletzt geblieben.", end: true },
            "end_injury": { situation: "Szenario fatal gescheitert: Du wurdest im Kampf schwer verletzt. Einbrecher sind oft bereit, extreme Gewalt anzuwenden, wenn sie sich in die Enge getrieben fühlen.", end: true },
            "end_vague_recall": { situation: "Szenario beendet: Du bist in Sicherheit. Die Täter entkommen jedoch mit deinen Wertsachen unerkannt, da die Täterbeschreibung zu ungenau für die Fahndung war.", end: true },
            "end_perfect_recall": { situation: "Szenario meisterhaft beendet: Du hast überlebt und dank deiner präzisen Signalements-Angaben konnte ein Streifenwagen die Täter zwei Straßen weiter stellen!", end: true }
        }
    },
    "stalking_branching": {
        title: "Stalking (Prävention & Akut)", icon: "👁️", color: "#8e44ad", startNode: "node_0",
        nodes: {
            "node_0": { situation: "Du hast die Vermutung, dass eine Person aus deinem Umfeld ein ungesundes, obsessives Interesse an dir entwickelt. Erste unerwünschte Nachrichten treffen ein.", question: "Wie stellst du dich präventiv auf?", options: [ { text: "Ich diskutiere mit der Person und erkläre ihr ausführlich meine Standpunkte.", next: "node_0_bad", effect: "bad", feedback: "Gefährlich. Stalker lassen sich argumentativ nicht beruhigen. Diskussion bindet dich nur weiter an den Täter." }, { text: "Auskunftssperre beim Meldeamt, konsequente Datenhygiene im Netz und eine einmalige, unmissverständliche schriftliche Ansage.", next: "node_1", effect: "good", feedback: "Exzellentes Zwiebelschalenprinzip! Alte Accounts löschen, Adresse abschirmen und den Kontakt rechtssicher abbrechen." } ] },
            "node_0_bad": { situation: "Die Diskussion führt zu nichts, die Person fühlt sich eher ermutigt, da sie deine Aufmerksamkeit hat. Wochen später...", question: "Was nun?", options: [ { text: "Taktik ändern: Eiserne Datenhygiene und Zwiebelschalenprinzip aktivieren.", next: "node_1", effect: "neutral", feedback: "Besser spät als nie. Ab jetzt volle Funkstille." } ] },
            "node_1": { situation: "Trotz deiner Prävention: Du gehst im Dunkeln nach Hause und bemerkst, dass dir die Person folgt. Sie passt ihr Tempo an deines an.", question: "Was ist dein erster akuter Schritt?", options: [ { text: "Direkt nach Hause gehen.", next: "node_2_home", effect: "bad", feedback: "Falsch. Du führst den Täter direkt zu deinem sicheren Rückzugsort." }, { text: "Richtung Öffentlichkeit (beleuchtete Straße, Café) gehen.", next: "node_2_public", effect: "good", feedback: "Richtig. Täter meiden Öffentlichkeit und Zeugen." }, { text: "Stehenbleiben, aggressiv konfrontieren.", next: "node_2_confront", effect: "bad", feedback: "Hochriskant! Du verlässt die Deeskalation und begibst dich in unkalkulierbare Gefahr." } ] },
            "node_2_confront": { situation: "Du hast dich umgedreht und ihn angebrüllt. Er bleibt stehen, grinst und macht einen Schritt auf dich zu. Du hast Angst, aber auch Wut.", question: "Wie reagierst du?", options: [ { text: "Ich schlage sofort zu (Präventivschlag).", next: "end_jail", effect: "bad", feedback: "Ganz schlecht. Du machst dich wegen Körperverletzung strafbar. Notwehr ist hier schwer argumentierbar." }, { text: "Ich rufe Kumpels an, die vorbeikommen und ihn verprügeln sollen.", next: "end_jail", effect: "bad", feedback: "Selbstjustiz und Anstiftung zur Körperverletzung. Du wirst vom Opfer zum Täter." }, { text: "Sofortiger Rückzug in Richtung einer belebten Straße.", next: "node_2_public", effect: "neutral", feedback: "Gerade noch die Kurve bekommen. Distanz schaffen ist immer besser als unkalkulierbare Konfrontation." } ] },
            "node_2_home": { situation: "Du hast den Fehler gemacht und bist zur Haustür gegangen. Der Täter ist mit in den Hausflur geschlüpft.", question: "Was jetzt?", options: [ { text: "Schnell die eigene Wohnungstür aufschließen und reinhuschen.", next: "node_3_inside", effect: "bad", feedback: "Lebensgefährlich! Er könnte die Tür aufdrücken und ist dann mit dir allein." }, { text: "Nicht aufschließen. Im Treppenhaus bleiben, laut bei Nachbarn klingeln und klopfen.", next: "end_neighbors", effect: "good", feedback: "Richtig! Mache Lärm. Schaffe Zeugen. Lass ihn nicht wissen, welche Wohnung deine ist." } ] },
            "node_3_inside": { situation: "Du bist in der Wohnung, aber der Täter hat seinen Fuß in die Tür gestellt und drängt sich mit Gewalt hinein!", question: "Er ist in deiner Wohnung. Was tust du?", options: [ { text: "Mich in ein Zimmer (z.B. Bad) flüchten, einschließen und die 110 rufen.", next: "end_police_safe", effect: "good", feedback: "Einzige richtige Wahl. Schaffe eine Barriere zwischen euch und hole Hilfe." }, { text: "Ihn mit einem Küchenmesser angreifen.", next: "end_injury", effect: "bad", feedback: "Extrem hohes Risiko. Waffen können leicht gegen dich selbst verwendet werden." } ] },
            "node_2_public": { situation: "Du bist in einem noch geöffneten Café angekommen. Die Person wartet draußen auf der anderen Straßenseite.", question: "Wie sicherst du dich jetzt ab?", options: [ { text: "Personal ansprechen ('Ist Luisa hier?'), 110 rufen.", next: "end_prevention", effect: "good", feedback: "Perfektes, ganzheitliches Handeln. Akute Sicherheit geht vor." }, { text: "Warten, bis er weggeht, und dann schnell heimschleichen.", next: "end_neutral", effect: "neutral", feedback: "Viel zu unsicher. Er könnte dir aus dem Verborgenen folgen." } ] },
            "end_jail": { situation: "Szenario gescheitert: Du hast die Situation eskalieren lassen. Das Resultat sind Verletzungen oder ein Strafverfahren.", end: true },
            "end_neighbors": { situation: "Szenario beendet: Die Nachbarn öffnen die Tür, der Täter flüchtet. Du bist sicher, aber der Täter kennt das Haus.", end: true },
            "end_police_safe": { situation: "Szenario beendet: Die Polizei trifft ein und nimmt den Eindringling fest. Traumatisch, aber überlebt.", end: true },
            "end_injury": { situation: "Szenario fatal gescheitert: Die Situation ist in tödliche Gewalt eskaliert.", end: true },
            "end_prevention": { situation: "Szenario exzellent gemeistert! Täter wird von der Polizei erfasst.", end: true },
            "end_neutral": { situation: "Szenario beendet: Du bist entkommen, aber das Risiko bleibt hoch.", end: true }
        }
    },
    "job_loss_branching": {
        title: "Plötzlicher Jobverlust", icon: "💼", color: "#34495e", startNode: "node_1",
        nodes: {
            "node_1": { situation: "Du erhältst unerwartet die Kündigung. Dein Einkommen fällt weg.", question: "Was ist dein erster sinnvoller Schritt?", options: [ { text: "Erstmal abwarten und sacken lassen", next: "node_2_delay", effect: "bad", feedback: "Verständlich, aber du verlierst wertvolle Zeit." }, { text: "Überblick über Finanzen und Fristen verschaffen", next: "node_2_overview", effect: "good", feedback: "Richtig – Struktur schafft Handlungsspielraum." }, { text: "Sofort Optionen für Weiterbildung & 2. Standbein (Nebengewerbe) prüfen", next: "node_2_standbein", effect: "good", feedback: "Sehr proaktiv! Ein zweites Standbein federt Krisen massiv ab." } ] },
            "node_2_standbein": { situation: "Du fokussierst dich mental auf neue Einkommenswege und Fortbildungen.", question: "Was darfst du dabei organisatorisch nicht vergessen?", options: [ { text: "Behördliche Fristen (Meldung bei der Arbeitsagentur) strikt einhalten", next: "node_2_overview", effect: "good", feedback: "Korrekt. Fristenwahrung sichert das Basis-Einkommen, während du dich neu aufstellst." } ] },
            "node_2_delay": { situation: "Einige Tage vergehen. Fristen laufen, Unsicherheit steigt.", question: "Was jetzt?", options: [ { text: "Jetzt aktiv werden", next: "node_2_overview", effect: "neutral", feedback: "Noch möglich, aber mit Nachteilen." } ] },
            "node_2_overview": { situation: "Du prüfst Kontostand, Fixkosten und laufende Verpflichtungen.", question: "Worauf konzentrierst du dich zuerst?", options: [ { text: "Bargeld / liquide Mittel sichern", next: "node_3_cash", effect: "good", feedback: "Liquidität ist kurzfristig entscheidend." }, { text: "Lebensmittel und Versorgung prüfen", next: "node_3_supply", effect: "good", feedback: "Versorgung reduziert Druck sofort." }, { text: "Alles gleichzeitig angehen", next: "node_3_overload", effect: "neutral", feedback: "Kann schnell überfordern." } ] },
            "node_3_cash": { situation: "Du stellst fest: begrenzte Rücklagen, wenig Bargeld.", question: "Wie gehst du vor?", options: [ { text: "Kosten sofort reduzieren", next: "node_4_stabilize", effect: "good", feedback: "Sofortmaßnahme erhöht Überlebensdauer." }, { text: "Weiter ausgeben wie bisher", next: "node_4_risk", effect: "bad", feedback: "Das verschärft die Lage schnell." } ] },
            "node_3_supply": { situation: "Du hast Vorräte für wenige Tage.", question: "Was ist sinnvoll?", options: [ { text: "Gezielt Grundversorgung aufbauen", next: "node_4_stabilize", effect: "good", feedback: "Sichert kurzfristige Stabilität." }, { text: "Keine Priorität darauf legen", next: "node_4_risk", effect: "bad", feedback: "Erhöht Stress und Abhängigkeit." } ] },
            "node_3_overload": { situation: "Du versuchst alles gleichzeitig zu regeln.", question: "Was passiert?", options: [ { text: "Du verlierst den Überblick", next: "node_4_risk", effect: "bad", feedback: "Typische Überforderungssituation." }, { text: "Du priorisierst nachträglich", next: "node_4_stabilize", effect: "neutral", feedback: "Korrektur möglich." } ] },
            "node_4_stabilize": { situation: "Du hast erste Stabilität geschaffen (Kosten / Versorgung).", question: "Was ist jetzt entscheidend?", options: [ { text: "Behördliche Schritte klären (Meldung, Ansprüche)", next: "node_5_admin", effect: "good", feedback: "Fristen sichern Leistungen." }, { text: "Nur auf Jobsuche fokussieren", next: "node_5_partial", effect: "neutral", feedback: "Wichtig, aber nicht ausreichend." } ] },
            "node_4_risk": { situation: "Finanzen und Versorgung verschlechtern sich.", question: "Wie reagierst du?", options: [ { text: "Jetzt strukturieren und priorisieren", next: "node_4_stabilize", effect: "neutral", feedback: "Noch möglich, aber verspätet." }, { text: "Weiter verdrängen", next: "end_bad", effect: "bad", feedback: "Die Lage eskaliert weiter." } ] },
            "node_5_admin": { situation: "Du hast Meldungen und Ansprüche geklärt.", question: "Nächster Schritt?", options: [ { text: "Strukturierte Jobsuche starten", next: "end_good", effect: "good", feedback: "Du bist stabil und handlungsfähig." } ] },
            "node_5_partial": { situation: "Du suchst Jobs, aber Fristen laufen im Hintergrund.", question: "Ergebnis?", options: [ { text: "Teilweise Kontrolle", next: "end_neutral", effect: "neutral", feedback: "Nicht optimal, aber funktional." } ] },
            "end_good": { situation: "Du hast strukturiert reagiert und Stabilität aufgebaut.", end: true },
            "end_neutral": { situation: "Du hast reagiert, aber wichtige Punkte vernachlässigt.", end: true },
            "end_bad": { situation: "Die Situation ist unnötig eskaliert (finanziell/organisatorisch).", end: true }
        }
    }
};

let trainingScenarios = {}; let currentScenId = ""; let currentNodeId = "";

function initScenarios() {
    const custom = getStore('prep_custom_scenarios', {});
    trainingScenarios = { ...fixedScenarios, ...custom };
    renderTrainingList();
}

function renderTrainingList() {
    const container = document.getElementById('trainingListContainer');
    container.innerHTML = '';
    Object.entries(trainingScenarios).forEach(([id, s]) => {
        const isCustom = !fixedScenarios[id];
        const wrap = document.createElement('div'); wrap.style.display = 'flex'; wrap.style.gap = '5px';
        const btn = document.createElement('button'); btn.className = 'btn btn-dark'; btn.style.flex = '1'; btn.style.borderColor = s.color || '#3498db'; btn.style.color = s.color || '#3498db'; btn.innerHTML = `<span class="icon">${s.icon || '🕹️'}</span><span>${s.title}</span>`; btn.onclick = () => startScenario(id);
        wrap.appendChild(btn);
        if (isCustom) {
            const del = document.createElement('button'); del.className = 'btn btn-dark'; del.style.width = 'auto'; del.style.padding = '0 15px'; del.style.borderColor = '#c0392b'; del.style.color = '#c0392b'; del.innerText = "X"; del.onclick = () => { if(confirm("Eigenes Szenario löschen?")){ const c = getStore('prep_custom_scenarios', {}); delete c[id]; setStore('prep_custom_scenarios', c); initScenarios(); } };
            wrap.appendChild(del);
        }
        container.appendChild(wrap);
    });
}

function startScenario(id) { currentScenId = id; currentNodeId = trainingScenarios[id].startNode; document.getElementById('trainingListContainer').style.display = 'none'; document.getElementById('training-active').style.display = 'block'; document.getElementById('train-title').innerText = trainingScenarios[id].title; renderNode(); }

function renderNode() {
    const node = trainingScenarios[currentScenId].nodes[currentNodeId];
    document.getElementById('train-situation').innerText = node.situation;
    const qEl = document.getElementById('train-question'); const optEl = document.getElementById('train-options'); const fbEl = document.getElementById('train-feedback'); const nextBtn = document.getElementById('train-next-btn');
    fbEl.style.display = 'none'; nextBtn.style.display = 'none'; optEl.innerHTML = '';
    if(node.end) { qEl.innerText = "Übung beendet."; nextBtn.innerText = "SZENARIO BEENDEN"; nextBtn.style.display = 'block'; nextBtn.onclick = () => { document.getElementById('trainingListContainer').style.display = 'flex'; document.getElementById('training-active').style.display = 'none'; }; return; }
    qEl.innerText = node.question;
    node.options.forEach((opt) => {
        const btn = document.createElement('button'); btn.className = 'btn btn-dark'; btn.style.textAlign = 'left'; btn.style.justifyContent = 'flex-start'; btn.style.textTransform = 'none'; btn.style.fontWeight = 'normal'; btn.innerText = opt.text;
        btn.onclick = () => { optEl.innerHTML = ''; fbEl.innerText = opt.feedback; fbEl.style.display = 'block'; fbEl.style.background = opt.effect === 'good' ? '#27ae60' : (opt.effect === 'bad' ? '#c0392b' : '#f39c12'); fbEl.style.color = opt.effect === 'neutral' ? '#000' : '#fff'; currentNodeId = opt.next; nextBtn.innerText = "WEITER"; nextBtn.style.display = 'block'; nextBtn.onclick = () => renderNode(); };
        optEl.appendChild(btn);
    });
}

function importScenarioFile(e) {
    const file = e.target.files[0]; if(!file) return;
    const reader = new FileReader();
    reader.onload = function(ev) {
        try {
            const parsed = JSON.parse(ev.target.result);
            if(!parsed.id || !parsed.title || !parsed.startNode || !parsed.nodes) return alert("Ungültiges JSON!");
            let custom = getStore('prep_custom_scenarios', {}); custom[parsed.id] = parsed; setStore('prep_custom_scenarios', custom); alert("Importiert!"); initScenarios();
        } catch(err) { alert("Fehler beim Lesen der Datei."); }
        e.target.value = ""; 
    };
    reader.readAsText(file);
}

// --- 3. RISIKO-TO-DO & DYNAMISCHE WORKFLOWS ---
function calculateRisks() {
    let risks = [];
    let btnHtml = "";
    
    if(document.getElementById('rm_wasser').checked) { risks.push("Hochwasser / Elementar"); btnHtml += `<button class="btn btn-dark" onclick="startMatrixWorkflow('Hochwasser / Elementarschaden')">🌊 HOCHWASSER SOP</button>`; }
    if(document.getElementById('rm_stadt').checked || document.getElementById('rm_demokrat').checked) { risks.push("Angriffe / Terror"); btnHtml += `<button class="btn btn-dark" onclick="startMatrixWorkflow('Angriffe durch Extremisten')">🛡️ TERROR / EXTREMISMUS SOP</button>`; }
    if(document.getElementById('rm_chemie').checked) { risks.push("Chemie / Industrie"); btnHtml += `<button class="btn btn-dark" onclick="startMatrixWorkflow('Chemieunfall / Freisetzung')">☣️ CHEMIE SOP</button>`; }
    if(document.getElementById('rm_auto').checked) { risks.push("Verkehrsunfall"); btnHtml += `<button class="btn btn-dark" onclick="startMatrixWorkflow('Verkehrsunfall / schwere Panne')">🚗 AUTO SOP</button>`; }
    if(document.getElementById('rm_smart').checked) { risks.push("Hacking / Blackout"); btnHtml += `<button class="btn btn-dark" onclick="startMatrixWorkflow('Hacking / Identitätsdiebstahl')">💻 HACKING SOP</button><button class="btn btn-dark" onclick="startMatrixWorkflow('Stromausfall (Blackout)')">⚡ BLACKOUT SOP</button>`; }
    if(document.getElementById('rm_stalking').checked) { risks.push("Stalking / Verfolgung"); btnHtml += `<button class="btn btn-dark" onclick="startMatrixWorkflow('Stalking / Nachstellung')">👁️ STALKING SOP</button>`; }
    if(document.getElementById('rm_erpressung').checked) { risks.push("Erpressung"); btnHtml += `<button class="btn btn-dark" onclick="startMatrixWorkflow('Erpressung / Kompromat')">🎭 ERPRESSUNG SOP</button>`; }

    let html = risks.length === 0 ? "<p style='color:#888;'>Keine akuten Gefährdungen ausgewählt.</p>" : "<ul style='padding-left:20px; color:#fff;'><li>" + risks.join("</li><li>") + "</li></ul>";

    document.getElementById('risk-list').innerHTML = html;
    document.getElementById('alarmplan-container').innerHTML = btnHtml;
    document.getElementById('matrix-form').style.display = 'none';
    document.getElementById('matrix-result').style.display = 'block';
}

function startMatrixWorkflow(riskName) {
    importToTodo(riskName);
}

function checkWorkflowTriggers() {
    const val = document.getElementById('todoRisk').value.toLowerCase();
    document.getElementById('btn_wf_erp').style.display = val.includes('erpress') || val.includes('kompromat') ? 'block' : 'none';
    document.getElementById('btn_wf_brand').style.display = val.includes('brand') || val.includes('feuer') || val.includes('rauch') ? 'block' : 'none';
    document.getElementById('btn_wf_hw').style.display = val.includes('hochwasser') || val.includes('starkregen') || val.includes('elementar') ? 'block' : 'none';
    document.getElementById('btn_wf_chem').style.display = val.includes('chemie') || val.includes('gefahrstoff') || val.includes('industrie') ? 'block' : 'none';
    document.getElementById('btn_wf_bomb').style.display = val.includes('kampfmittel') || val.includes('bomben') || val.includes('evakuierung') ? 'block' : 'none';
    document.getElementById('btn_wf_terror').style.display = val.includes('terror') || val.includes('extremist') || val.includes('angriff') ? 'block' : 'none';
    
    document.getElementById('btn_wf_stalking').style.display = val.includes('stalking') || val.includes('verfolgung') || val.includes('nachstellung') ? 'block' : 'none';
    document.getElementById('btn_wf_blackout').style.display = val.includes('stromausfall') || val.includes('blackout') ? 'block' : 'none';
    document.getElementById('btn_wf_car').style.display = val.includes('verkehrsunfall') || val.includes('panne') || val.includes('auto') ? 'block' : 'none';
    document.getElementById('btn_wf_hack').style.display = val.includes('hacking') || val.includes('identität') || val.includes('cyber') ? 'block' : 'none';
    document.getElementById('btn_wf_job').style.display = val.includes('jobverlust') || val.includes('kündigung') || val.includes('arbeitslos') ? 'block' : 'none';
    
    const showHealth = val.includes('krankheit') || 
                       (val.includes('unfall') && !val.includes('verkehr') && !val.includes('chemie')) || 
                       val.includes('gesundheit');
    document.getElementById('btn_wf_health').style.display = showHealth ? 'block' : 'none';
}

function importFromCatalog() { const val = document.getElementById('catalogSelect').value; if(val) importToTodo(val); document.getElementById('catalogSelect').value = ""; }

function importToTodo(name) { switchView('view-todo'); document.getElementById('todoRisk').value = name; checkWorkflowTriggers(); closeAllWorkflows(); document.getElementById('todoChangeBehavior').value = ""; toggleNohlMatrix(); document.getElementById('todoAction').value = ""; }

function closeAllWorkflows() { document.querySelectorAll('.workflow-box').forEach(el => el.style.display = 'none'); document.getElementById('standardWorkflowBox').style.display = 'block'; }

function startWorkflow(wfId) { closeAllWorkflows(); document.getElementById('standardWorkflowBox').style.display = 'none'; document.getElementById('todoActionBox').style.display = 'none'; const wf = document.getElementById(wfId); wf.style.display = 'block'; wf.querySelectorAll('.erp-step').forEach(el => el.classList.remove('active')); wf.querySelector('.erp-step').classList.add('active'); wf.querySelector('.erp-result-box').style.display = 'none'; }

function goToStep(currId, nextId) { document.getElementById(currId).classList.remove('active'); document.getElementById(nextId).classList.add('active'); }

function finishWf(currId, text, color, wfContainerId) { document.getElementById(currId).classList.remove('active'); const rBox = document.getElementById(wfContainerId + '_result'); rBox.innerHTML = `<strong>EMPFEHLUNG:</strong><br>${text}`; rBox.className = `erp-result-box ${color}`; rBox.style.display = 'block'; document.getElementById('todoAction').value = text.replace(/<br>/g, ' ').replace(/(<([^>]+)>)/ig, ''); document.getElementById('todoActionBox').style.display = 'block'; }

function toggleNohlMatrix() { const beh = document.getElementById('todoChangeBehavior').value; document.getElementById('nohlMatrixBox').style.display = (beh==='no') ? 'block' : 'none'; document.getElementById('todoActionBox').style.display = (beh==='') ? 'none' : 'block'; if(beh==='yes') document.getElementById('todoAction').value = "Gefahr wird komplett gemieden"; if(beh==='no') calcNohl(); }
function calcNohl() { const s = document.getElementById('nohlProb').value * document.getElementById('nohlSev').value; const r = document.getElementById('nohlResult'); r.innerHTML = "SCORE "+s; r.style.background = s<=2?"#27ae60":(s<=4?"#f39c12":"#c0392b"); r.style.color = s>2&&s<=4?"#000":"#fff";}

function addTodo() { const risk = document.getElementById('todoRisk').value; const act = document.getElementById('todoAction').value; const date = document.getElementById('todoDate').value; if(!risk) return alert("Pflichtfeld Gefahr fehlt!"); if(!act) return alert("Pflichtfeld Maßnahme fehlt!"); let scoreCol = "#27ae60", scoreStr = "Maßnahme"; if(document.getElementById('standardWorkflowBox').style.display !== 'none' && document.getElementById('todoChangeBehavior').value === 'no') { const s = document.getElementById('nohlProb').value * document.getElementById('nohlSev').value; scoreStr = "Score " + s; scoreCol = s <= 2 ? "#27ae60" : (s <= 4 ? "#f39c12" : "#e74c3c"); } else { const activeWf = document.querySelector('.workflow-box[style*="display: block"]'); if (activeWf) { scoreStr = "Geprüft"; scoreCol = "#3498db"; } } const todos = getStore('prep_todos_nohl', []); todos.unshift({ id: Date.now(), risk, scoreStr, scoreCol, action: act, date, done: false }); setStore('prep_todos_nohl', todos); switchView('view-todo'); renderTodos(); document.getElementById('todoRisk').value = ""; document.getElementById('todoAction').value = ""; closeAllWorkflows(); checkWorkflowTriggers(); }

function toggleTodoStatus(id) { const t = getStore('prep_todos_nohl', []); const i = t.findIndex(x=>x.id===id); t[i].done = !t[i].done; setStore('prep_todos_nohl', t); renderTodos(); }
function deleteTodo(id) { const t = getStore('prep_todos_nohl', []).filter(x=>x.id!==id); setStore('prep_todos_nohl', t); renderTodos(); }
function exportICS(n, d, e) { e.stopPropagation(); const p=d.split('-'); if(p.length!==3)return; const blob = new Blob([`BEGIN:VCALENDAR\nVERSION:2.0\nBEGIN:VEVENT\nDTSTART:${p[0]+p[1]+p[2]}T090000\nSUMMARY:PrApp - ${n}\nEND:VEVENT\nEND:VCALENDAR`], {type:'text/calendar'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download="PrApp.ics"; a.click(); }
function renderTodos() { const t = getStore('prep_todos_nohl', []); let html = ""; if(t.length === 0) { html = "<p style='color:#888; text-align:center; font-size:12px;'>Keine Gefährdungen bewertet.</p>"; } else { t.forEach(x => { html += `<div class="card" style="border-left-color:${x.done?'#27ae60':x.scoreCol}; cursor:pointer; background:${x.done?'#0f140f':'#1a1a1a'}" onclick="toggleTodoStatus(${x.id})"><div style="font-size:11px; color:${x.scoreCol}; font-weight:bold; display:flex; justify-content:space-between;"><span>${x.done?'ERLEDIGT':'BEDARF'}</span><span style="background:${x.scoreCol}; color:${x.scoreCol==='#f39c12'?'#000':'#fff'}; padding:2px 6px; border-radius:4px;">${x.scoreStr}</span></div><strong style="${x.done?'text-decoration:line-through':''}">${x.risk}</strong><div style="font-size:13px; color:#aaa;">${x.action}<br>Frist: ${x.date||'-'}</div><div style="display:flex; justify-content:space-between; margin-top:10px;"><button class="btn-sm-del" onclick="event.stopPropagation(); deleteTodo(${x.id})">LÖSCHEN</button>${x.date&&!x.done?`<button class="btn-sm-del" style="background:#3498db;" onclick="exportICS('${x.action}','${x.date}',event)">📅</button>`:''}</div></div>`; }); } document.getElementById('todoContainer').innerHTML = html; }

// --- 4. RADAR ---
function updateRadarSl(k) { const texts = { bau: ["Klarname an Tür.", "Basis-Schloss.", "Einbruchschutz.", "Sicherheitstür."], org: ["Keine Backups.", "Social Media privat.", "2FA aktiv.", "Rechtssichere Dokumente."], per: ["Kein EH-Kurs.", "Kurs < 5 Jahre.", "Fitness, Deeskalation.", "Impulskontrolle."], tak: ["Smartphone-Zombie.", "Wachsam (Gelb).", "2-Meter Distanz.", "Instinkt (Rot)."], equ: ["Kein EDC.", "Handy geladen.", "Taschenlampe, Powerbank.", "Alarm, EH-Set."], sup: ["Keine Vorräte.", "3-Tage Essen.", "10-Tage Essen, Radio.", "Völlig autark."] }; document.getElementById('desc_'+k).innerText = texts[k][document.getElementById('sl_'+k).value-1]; }
function saveRadar() { const s = { bau: document.getElementById('sl_bau').value, org: document.getElementById('sl_org').value, per: document.getElementById('sl_per').value, tak: document.getElementById('sl_tak').value, equ: document.getElementById('sl_equ').value, sup: document.getElementById('sl_sup').value }; setStore('prep_radar_v6', s); loadRadar(); document.getElementById('radarSliders').style.display='none';}
function loadRadar() { const s = getStore('prep_radar_v6', {bau:1,org:1,per:1,tak:1,equ:1,sup:1}); ['bau','org','per','tak','equ','sup'].forEach(k => { if(document.getElementById('sl_'+k)) document.getElementById('sl_'+k).value = s[k]; updateRadarSl(k); }); const p = Math.round((((parseInt(s.bau)+parseInt(s.org)+parseInt(s.per)+parseInt(s.tak)+parseInt(s.equ)+parseInt(s.sup))-6)/18)*100); document.getElementById('radarOverallScore').innerText = p+"%"; const ctx = document.getElementById('radarCanvas').getContext('2d'); ctx.clearRect(0,0,300,300); ctx.fillStyle="rgba(243,156,18,0.4)"; ctx.strokeStyle="#f39c12"; ctx.lineWidth=2; ctx.beginPath(); [(s.bau/4)*10, (s.org/4)*10, (s.per/4)*10, (s.tak/4)*10, (s.equ/4)*10, (s.sup/4)*10].forEach((v,i)=>{ let a = -Math.PI/2 + (2*Math.PI*i/6); let x = 150 + Math.cos(a)*(v*9); let y = 150 + Math.sin(a)*(v*9); if(i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y); }); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle="#888"; ["Bau", "Org.", "Pers.", "Takt.", "Ausr.", "Vorr."].forEach((l,i)=>{ let a = -Math.PI/2 + (2*Math.PI*i/6); ctx.fillText(l, 150+Math.cos(a)*115, 150+Math.sin(a)*110); }); }

// --- 5. INVENTORY & BBK ---
function calcBBK() { const p=parseFloat(document.getElementById('bbkPers').value)||1, d=parseFloat(document.getElementById('bbkDays').value)||10, h=parseFloat(document.getElementById('bbkDogs').value)||0; let r=`<strong>Bedarf nach BBK für ${p} Pers. / ${d} Tage:</strong><br><br>💧 Trinkwasser: ${(2*p*d).toFixed(1)} L<br>🍞 Getreide/Brot: ${(0.35*p*d).toFixed(1)} kg<br>🥦 Gemüse: ${(0.4*p*d).toFixed(1)} kg<br>🍎 Obst: ${(0.26*p*d).toFixed(1)} kg<br>🥛 Milch: ${(0.26*p*d).toFixed(1)} kg<br>🐟 Fisch/Fleisch: ${(0.15*p*d).toFixed(1)} kg<br>🛢️ Fette/Öle: ${(0.035*p*d).toFixed(1)} kg<br>`; if(h>0) r+=`<br>🐕 Haustiere: ~${(h*d*0.4).toFixed(1)} kg<br>`; document.getElementById('bbkResult').innerHTML = r; document.getElementById('bbkResult').style.display='block'; }
function addInventoryList() { const p = getStore('prep_inv_f', []); const n=document.getElementById('inventoryNameInput').value; if(!n) return; p.push({id:Date.now(), name:n, items:[]}); setStore('prep_inv_f', p); document.getElementById('inventoryNameInput').value=""; renderInventory(); }
function addInvItem(i){ const p=getStore('prep_inv_f', []); if(!document.getElementById('invIn'+i).value) return; p[i].items.push({t:document.getElementById('invIn'+i).value, c:false}); setStore('prep_inv_f', p); renderInventory(); }
function toggleInvItem(i,j){ const p=getStore('prep_inv_f', []); p[i].items[j].c = !p[i].items[j].c; setStore('prep_inv_f', p); renderInventory(); }
function deleteInvItem(i,j){ const p=getStore('prep_inv_f', []); p[i].items.splice(j,1); setStore('prep_inv_f', p); renderInventory(); }
function deleteInvList(id) { if(!confirm("Liste löschen?")) return; const p = getStore('prep_inv_f', []).filter(x => x.id !== id); setStore('prep_inv_f', p); renderInventory(); }
function renderInventory() { const p = getStore('prep_inv_f', []); if(p.length === 0){ document.getElementById('inventoryContainer').innerHTML = `<p style="text-align:center; color:#888; font-size:12px;">Keine Listen vorhanden.</p>`; return; } let html = ""; p.forEach((prof, i) => { html += `<div class='card'><h3 style='margin:0; color:#fff;'>${prof.name}</h3>`; prof.items.forEach((it, j) => { html += `<div class='gear-row ${it.c?'checked':''}' onclick='toggleInvItem(${i},${j})'><span class='item-lbl'>${it.c?'☑️':'⬜'} ${it.t}</span><div class='btn-sm-del' onclick='event.stopPropagation(); deleteInvItem(${i},${j})'>X</div></div>`; }); html += `<div style='display:flex; gap:5px; margin-top:10px;'><input id='invIn${i}' placeholder='Neu...'><button class="btn btn-amber" style="width:auto; padding:10px;" onclick='addInvItem(${i})'>+</button></div><button class='btn btn-dark' style="border:none; margin-top:15px; width:100%;" onclick='deleteInvList(${prof.id})'>LISTE LÖSCHEN</button></div>`; }); document.getElementById('inventoryContainer').innerHTML = html; }

// --- 6. SKILLS, DOCS, CAR ---
function checkSkills() { const d=document.getElementById('skillEhDate').value; saveSkills(); if(!d)return; const diff = Math.ceil(Math.abs(new Date()-new Date(d))/(1000*60*60*24)); const a=document.getElementById('skillEhAlert'); a.style.display='block'; if(diff>730){ a.innerText="⚠️ EH Kurs über 2 Jahre alt! Auffrischung empfohlen."; a.style.background="#c0392b"; a.style.color="#fff"; } else { a.innerText="✅ EH Wissen ist aktuell."; a.style.background="#27ae60"; a.style.color="#fff"; } }
function saveSkills() { setStore('prep_skills', { eh: document.getElementById('skillEhDate').value, feuer: document.getElementById('sk_feuer').checked, wasser: document.getElementById('sk_wasser').checked, deesk: document.getElementById('sk_deesk').checked, cooper: document.getElementById('sk_cooper').checked }); }
function loadSkills() { const s = getStore('prep_skills', {}); if(s.eh && document.getElementById('skillEhDate')){ document.getElementById('skillEhDate').value=s.eh; checkSkills(); } if(document.getElementById('sk_feuer')) document.getElementById('sk_feuer').checked=!!s.feuer; if(document.getElementById('sk_wasser')) document.getElementById('sk_wasser').checked=!!s.wasser; if(document.getElementById('sk_deesk')) document.getElementById('sk_deesk').checked=!!s.deesk; if(document.getElementById('sk_cooper')) document.getElementById('sk_cooper').checked=!!s.cooper; }

function initDocs() {
    let d = getStore('prep_docs_v3', null);
    if(!d) {
        d = {
            items: [
                { id: 'd1', label: 'Ausweise & Identität', checked: false, date: '' },
                { id: 'd2', label: 'Besitztümer (Verträge)', checked: false, date: '' },
                { id: 'd3', label: 'Qualifikationen (Zeugnisse)', checked: false, date: '' },
                { id: 'd4', label: 'Med. Dokumente', checked: false, date: '' },
                { id: 'd5', label: 'Wichtige Passwörter', checked: false, date: '' }
            ],
            scans: [], treff: '', kontakte: false, radio: false, cash: false
        };
        setStore('prep_docs_v3', d);
    }
    if(d.treff && document.getElementById('doc_treff')) document.getElementById('doc_treff').value = d.treff;
    ['kontakte','radio','cash'].forEach(k => { if(document.getElementById('doc_'+k)) document.getElementById('doc_'+k).checked = !!d[k]; });
    renderDocs();
}

function saveDocsAnalog() {
    let d = getStore('prep_docs_v3');
    if(document.getElementById('doc_treff')) d.treff = document.getElementById('doc_treff').value;
    if(document.getElementById('doc_kontakte')) d.kontakte = document.getElementById('doc_kontakte').checked;
    if(document.getElementById('doc_radio')) d.radio = document.getElementById('doc_radio').checked;
    if(document.getElementById('doc_cash')) d.cash = document.getElementById('doc_cash').checked;
    setStore('prep_docs_v3', d);
}

function toggleDocItem(idx) {
    let d = getStore('prep_docs_v3');
    d.items[idx].checked = !d.items[idx].checked;
    d.items[idx].date = d.items[idx].checked ? 'Geprüft: ' + new Date().toLocaleDateString('de-DE') : '';
    setStore('prep_docs_v3', d);
    renderDocs();
}

// BUGFIX: LocalStorage Quota Limit via aggressive canvas scaling
function processDocScan(e) {
    const f = e.target.files[0]; if(!f) return;
    const r = new FileReader(); r.onload=function(ev){
        const i = new Image(); i.onload=function(){
            const c = document.createElement('canvas'); 
            const maxWidth = 500;
            let s = maxWidth / i.width;
            if (s > 1) s = 1;
            c.width = i.width * s; 
            c.height = i.height * s; 
            c.getContext('2d').drawImage(i,0,0,c.width,c.height);
            let d = getStore('prep_docs_v3');
            d.scans.push({ id: Date.now().toString(), img: c.toDataURL('image/jpeg',0.5) });
            setStore('prep_docs_v3', d);
            document.getElementById('docScanInput').value = "";
            renderDocs();
        }; i.src=ev.target.result;
    }; r.readAsDataURL(f);
}

function deleteDocScan(id) {
    if(!confirm('Diesen Scan wirklich löschen?')) return;
    let d = getStore('prep_docs_v3');
    d.scans = d.scans.filter(s => s.id !== id);
    setStore('prep_docs_v3', d);
    renderDocs();
}

function exportDocScan(id) {
    let d = getStore('prep_docs_v3');
    let scan = d.scans.find(s => s.id === id);
    if(scan) {
        const a = document.createElement('a'); a.href = scan.img; a.download = `DocScan_${id}.jpg`; a.click();
    }
}

function renderDocs() {
    let d = getStore('prep_docs_v3');
    let h = "";
    d.items.forEach((it, i) => {
        h += `<div class='gear-row ${it.checked?'checked':''}' onclick='toggleDocItem(${i})'><span class='item-lbl'>${it.checked?'☑️':'⬜'} ${it.label}</span><span class="date-badge">${it.date}</span></div>`;
    });
    document.getElementById('docsList').innerHTML = h;

    let s = "";
    if (d.scans.length > 0) {
        d.scans.forEach(scan => {
            s += `<div style="background:#1a1a1a; padding:10px; border-radius:4px; border:1px solid #333;"><img src="${scan.img}" style="max-width:100%; border-radius:4px;"><div style="display:flex; gap:10px; margin-top:10px;"><button class="btn btn-amber" style="padding:10px; font-size:11px; margin:0;" onclick="exportDocScan('${scan.id}')">⬇️ EXPORTIEREN</button><button class="btn btn-dark" style="padding:10px; font-size:11px; margin:0; border-color:#e74c3c; color:#e74c3c;" onclick="deleteDocScan('${scan.id}')">X</button></div></div>`;
        });
    } else {
        s = "<div style='font-size:11px; color:#888; text-align:center;'>Keine Scans hinterlegt.</div>";
    }
    document.getElementById('docScanContainer').innerHTML = s;
}

function initCar() {
    let c = getStore('prep_car_v3', null);
    if(!c) {
        c = {
            items: [
                { id: 'c1', label: 'Warnwesten & Verbandskasten', checked: false, date: '' },
                { id: 'c2', label: 'Decke, Lampe, Wasser', checked: false, date: '' },
                { id: 'c3', label: 'Pannenset & Ersatzreifen', checked: false, date: '' },
                { id: 'c4', label: 'Betriebsflüssigkeiten (Öl, Wasser)', checked: false, date: '' },
                { id: 'c5', label: 'Hotel-Kit & Bargeld', checked: false, date: '' }
            ],
            tuv: '', oil: ''
        };
        setStore('prep_car_v3', c);
    }
    if(c.tuv && document.getElementById('car_tuv')) document.getElementById('car_tuv').value = c.tuv;
    if(c.oil && document.getElementById('car_oil')) document.getElementById('car_oil').value = c.oil;
    renderCar();
}

function saveCarAnalog() {
    let c = getStore('prep_car_v3');
    if(document.getElementById('car_tuv')) c.tuv = document.getElementById('car_tuv').value;
    if(document.getElementById('car_oil')) c.oil = document.getElementById('car_oil').value;
    setStore('prep_car_v3', c);
}

function toggleCarItem(idx) {
    let c = getStore('prep_car_v3');
    c.items[idx].checked = !c.items[idx].checked;
    c.items[idx].date = c.items[idx].checked ? 'Geprüft: ' + new Date().toLocaleDateString('de-DE') : '';
    setStore('prep_car_v3', c);
    renderCar();
}

function renderCar() {
    let c = getStore('prep_car_v3');
    let h = "";
    c.items.forEach((it, i) => {
        h += `<div class='gear-row ${it.checked?'checked':''}' onclick='toggleCarItem(${i})'><span class='item-lbl'>${it.checked?'☑️':'⬜'} ${it.label}</span><span class="date-badge">${it.date}</span></div>`;
    });
    document.getElementById('carList').innerHTML = h;
}

// --- 7. LOGS & ARGUES (ERWEITERTES SIGNALEMENT) ---
// BUGFIX: LocalStorage Quota Limit via aggressive canvas scaling
function processAndAddLog() { 
    const f = document.getElementById('logPhotoInput'); 
    if(f.files && f.files[0]) { 
        const r = new FileReader(); 
        r.onload = function(e){ 
            const i = new Image(); 
            i.onload = function(){ 
                const c = document.createElement('canvas'); 
                const maxWidth = 400;
                let s = maxWidth / i.width;
                if (s > 1) s = 1;
                c.width = i.width * s; 
                c.height = i.height * s; 
                c.getContext('2d').drawImage(i,0,0,c.width,c.height); 
                finalizeLog(c.toDataURL('image/jpeg',0.5)); 
            }; 
            i.src=e.target.result; 
        }; 
        r.readAsDataURL(f.files[0]); 
    } else finalizeLog(null); 
}

function finalizeLog(img) { 
    const t=document.getElementById('logTitle').value, o=document.getElementById('logOrt').value, d=document.getElementById('logDesc').value; 
    if(!t||!d) return alert("Titel und Hergang müssen ausgefüllt sein!"); 
    
    let tags=[]; 
    if(document.getElementById('chk_beleidigung').checked) tags.push({l:"Beleidigung",c:"active"}); 
    if(document.getElementById('chk_gewalt').checked) tags.push({l:"Gewalt",c:"active"}); 
    if(document.getElementById('chk_verfolgung').checked) tags.push({l:"Stalking",c:"active"}); 
    if(document.getElementById('chk_sach').checked) tags.push({l:"Sachbeschädigung",c:"active"}); 
    
    let taeter=""; 
    
    const v_geschlecht = document.getElementById('t_geschlecht').value;
    const v_groesse = document.getElementById('t_groesse').value;
    const v_alter = document.getElementById('t_alter').value;
    const v_figur = document.getElementById('t_figur_anders').value || document.getElementById('t_figur').value;
    const v_gesicht = document.getElementById('t_gesicht').value;
    let v_auff_gesicht = [];
    if(document.getElementById('t_brille').checked) v_auff_gesicht.push("Brille");
    if(document.getElementById('t_sonnenbrille').checked) v_auff_gesicht.push("Sonnenbrille");
    if(document.getElementById('t_pickel').checked) v_auff_gesicht.push("Pickel/Narben");
    if(document.getElementById('t_blass').checked) v_auff_gesicht.push("Blass");
    if(document.getElementById('t_braun').checked) v_auff_gesicht.push("Gebräunt");
    
    const v_augen = document.getElementById('t_augen').value;
    const v_brauen = document.getElementById('t_augenbrauen').value;
    const v_nase = document.getElementById('t_nase').value;
    const v_mund = document.getElementById('t_mund').value;
    const v_zaehne = document.getElementById('t_zaehne').value;

    const v_bart = document.getElementById('t_bart').value;
    const v_haare = document.getElementById('t_haare').value;
    let v_erscheinung = [];
    if(document.getElementById('t_gepflegt').checked) v_erscheinung.push("Gepflegt");
    if(document.getElementById('t_ungepflegt').checked) v_erscheinung.push("Ungepflegt");
    if(document.getElementById('t_tattoos').checked) v_erscheinung.push("Tattoos");
    if(document.getElementById('t_schmuck').checked) v_erscheinung.push("Auffälliger Schmuck");
    const v_tattoos_wo = document.getElementById('t_tattoos_wo').value;

    const v_sprache = document.getElementById('t_sprache_anders').value || document.getElementById('t_sprache').value;
    const v_akzent = document.getElementById('t_akzent_welcher').value || document.getElementById('t_akzent').value;
    let v_ausdruck = [];
    if(document.getElementById('t_gewaehlt').checked) v_ausdruck.push("Gewählt");
    if(document.getElementById('t_beleidigend').checked) v_ausdruck.push("Beleidigend");
    if(document.getElementById('t_unsicher').checked) v_ausdruck.push("Unsicher");
    if(document.getElementById('t_vulgaer').checked) v_ausdruck.push("Vulgär");
    const v_fuellworte = document.getElementById('t_fuellworte').value;
    let v_stimme = [];
    if(document.getElementById('t_stimme_hoch').checked) v_stimme.push("Hoch");
    if(document.getElementById('t_stimme_tief').checked) v_stimme.push("Tief");
    if(document.getElementById('t_stimme_leise').checked) v_stimme.push("Leise");
    if(document.getElementById('t_stimme_laut').checked) v_stimme.push("Laut");
    if(document.getElementById('t_stimme_schnell').checked) v_stimme.push("Schnell");
    if(document.getElementById('t_stimme_langsam').checked) v_stimme.push("Langsam");
    if(document.getElementById('t_stimme_stottern').checked) v_stimme.push("Stottern");
    if(document.getElementById('t_stimme_nasal').checked) v_stimme.push("Nasal");

    const v_kopf = document.getElementById('t_kopf').value;
    const v_bein = document.getElementById('t_bein').value;
    const v_oberteil = document.getElementById('t_oberteil').value;
    const v_aufdruck = document.getElementById('t_aufdruck').value;
    const v_waffe = document.getElementById('t_waffe_anders').value || document.getElementById('t_waffe').value;
    const v_fluchtrichtung = document.getElementById('t_fluchtrichtung').value;
    const v_fahrzeug = document.getElementById('t_fahrzeug').value;
    const v_fz_typ = document.getElementById('t_fz_typ').value;
    const v_fz_farbe = document.getElementById('t_fz_farbe').value;
    const v_fz_kennzeichen = document.getElementById('t_fz_kennzeichen').value;

    if(v_geschlecht) taeter += `- Geschlecht: ${v_geschlecht}\n`;
    if(v_groesse) taeter += `- Größe: ca. ${v_groesse} cm\n`;
    if(v_alter) taeter += `- Alter: ca. ${v_alter}\n`;
    if(v_figur) taeter += `- Figur: ${v_figur}\n`;
    if(v_gesicht) taeter += `- Gesichtsform: ${v_gesicht}\n`;
    if(v_auff_gesicht.length > 0) taeter += `- Auffälligkeiten Gesicht: ${v_auff_gesicht.join(', ')}\n`;
    if(v_augen) taeter += `- Augenfarbe: ${v_augen}\n`;
    if(v_brauen) taeter += `- Augenbrauen: ${v_brauen}\n`;
    if(v_nase) taeter += `- Nase: ${v_nase}\n`;
    if(v_mund) taeter += `- Lippen: ${v_mund}\n`;
    if(v_zaehne) taeter += `- Zähne: ${v_zaehne}\n`;
    
    if(v_haare) taeter += `- Haarfarbe: ${v_haare}\n`;
    if(v_bart) taeter += `- Bart: ${v_bart}\n`;
    if(v_erscheinung.length > 0) taeter += `- Erscheinung: ${v_erscheinung.join(', ')}\n`;
    if(v_tattoos_wo) taeter += `- Tattoos/Schmuck Details: ${v_tattoos_wo}\n`;

    if(v_sprache) taeter += `- Sprache: ${v_sprache}\n`;
    if(v_akzent) taeter += `- Akzent/Dialekt: ${v_akzent}\n`;
    if(v_ausdruck.length > 0) taeter += `- Ausdrucksweise: ${v_ausdruck.join(', ')}\n`;
    if(v_fuellworte) taeter += `- Auffällige Füllworte: ${v_fuellworte}\n`;
    if(v_stimme.length > 0) taeter += `- Stimme: ${v_stimme.join(', ')}\n`;

    if(v_kopf) taeter += `- Kopfbedeckung: ${v_kopf}\n`;
    if(v_oberteil) taeter += `- Oberteil: ${v_oberteil}\n`;
    if(v_bein) taeter += `- Beinkleid: ${v_bein}\n`;
    if(v_aufdruck) taeter += `- Auffälliger Aufdruck: ${v_aufdruck}\n`;

    if(v_waffe) taeter += `\n⚠️ WAFFE: ${v_waffe}\n`;

    if(v_fluchtrichtung || v_fahrzeug || v_fz_typ || v_fz_farbe || v_fz_kennzeichen) {
        taeter += `\n--- FLUCHT ---\n`;
        if(v_fluchtrichtung) taeter += `- Richtung: ${v_fluchtrichtung}\n`;
        if(v_fahrzeug) taeter += `- Fahrzeug: ${v_fahrzeug}\n`;
        if(v_fz_typ) taeter += `- Typ: ${v_fz_typ}\n`;
        if(v_fz_farbe) taeter += `- Farbe: ${v_fz_farbe}\n`;
        if(v_fz_kennzeichen) taeter += `- KENNZEICHEN: ${v_fz_kennzeichen}\n`;
    }

    const full = taeter ? `--- SIGNALEMENT ---\n${taeter}\n--- HERGANG ---\n${d}` : d; 
    
    const l = getStore('prep_logs_v6', []); 
    l.unshift({id:Date.now(), title:t, ort:o, desc:full, tags:tags, img:img, timestamp:new Date().toLocaleString('de-DE')}); 
    setStore('prep_logs_v6', l); 
    
    document.querySelectorAll('#view-log input[type="text"], #view-log input[type="number"], #view-log textarea, #view-log select').forEach(el => el.value = ""); 
    document.querySelectorAll('#view-log input[type="checkbox"]').forEach(el => el.checked = false); 
    document.getElementById('logPhotoInput').value = ""; 
    renderLogs(); 
}

function deleteLog(id) { 
    if(!confirm('Löschen?')) return; 
    const l = getStore('prep_logs_v6', []).filter(y => y.id !== id); 
    setStore('prep_logs_v6', l); 
    renderLogs(); 
}

function renderLogs() { 
    const l = getStore('prep_logs_v6', []); 
    if(l.length === 0) { 
        document.getElementById('logContainer').innerHTML = "<p style='color:#888; text-align:center; font-size:12px;'>Keine Vorfälle dokumentiert.</p>"; 
        return; 
    } 
    let html = ""; 
    l.forEach(x => { 
        html += `<div class="card" style="border-left-color:#27ae60;"><div class="card-header"><strong style="color:#fff;">${x.title}</strong><span class="timestamp">${x.timestamp}</span></div><div style="font-size:12px;color:#aaa;">📍 ${x.ort||'-'}</div><div style="margin-top:5px;">${x.tags.map(t => `<span class="tag-badge ${t.c}">${t.l}</span>`).join('')}</div><div style="font-size:13px;color:#ccc;white-space:pre-wrap;margin-top:10px; background:#111; padding:10px; border-radius:4px; font-family:monospace;">${x.desc}</div>${x.img?`<img src="${x.img}" class="log-img-preview">`:''}<button class="btn-sm-del" style="margin-top:15px;" onclick="deleteLog(${x.id})">LÖSCHEN</button></div>`; 
    }); 
    document.getElementById('logContainer').innerHTML = html; 
}

function addArgue() { const t=document.getElementById('argThema').value, tx=document.getElementById('argText').value; if(!t||!tx) return; const a = getStore('prep_argues', []); a.unshift({id:Date.now(), thema:t, text:tx}); setStore('prep_argues', a); document.getElementById('argThema').value=""; document.getElementById('argText').value=""; renderArgues(); }
function deleteArgue(id) { if(!confirm('Löschen?')) return; const a = getStore('prep_argues', []).filter(y => y.id !== id); setStore('prep_argues', a); renderArgues(); }
function renderArgues() { const a = getStore('prep_argues', []); if(a.length === 0) { document.getElementById('argueContainer').innerHTML = "<p style='color:#888; text-align:center; font-size:12px;'>Tresor leer.</p>"; return; } let html = ""; a.forEach(x => { html += `<div class="card" style="border-left-color:#3498db;"><h3 style="margin-top:0; color:#fff;">🎯 ${x.thema}</h3><div style="font-size:14px;color:#ccc;white-space:pre-wrap; background:#111; padding:10px; border-radius:4px; border:1px dashed #444;">${x.text}</div><button class="btn-sm-del" style="margin-top:15px;" onclick="deleteArgue(${x.id})">LÖSCHEN</button></div>`; }); document.getElementById('argueContainer').innerHTML = html; }

// --- 8. SYSTEM (SOS, DATA) ---
function getGPSForSOS() { 
    const display = document.getElementById('gpsDisplay');
    display.innerText = "Ortung läuft...";
    if(navigator.geolocation) { 
        navigator.geolocation.getCurrentPosition(
            p => display.innerText = p.coords.latitude.toFixed(4) + ", " + p.coords.longitude.toFixed(4),
            err => display.innerText = "Ortung fehlgeschlagen!",
            { timeout: 10000, enableHighAccuracy: true }
        ); 
    } else {
        display.innerText = "Kein GPS verfügbar.";
    }
}

// BUGFIX: Store previous value so manual entries are not wiped out
function getGPSForLog() { 
    const input = document.getElementById('logOrt');
    const prevValue = input ? input.value : "";
    if(input) input.value = "Ortung läuft...";
    if(navigator.geolocation) { 
        navigator.geolocation.getCurrentPosition(
            p => { if(input) input.value = p.coords.latitude.toFixed(4) + ", " + p.coords.longitude.toFixed(4); }, 
            err => { if(input) input.value = prevValue; alert("Ortung fehlgeschlagen. Bitte manuell eintragen."); },
            { timeout: 10000, enableHighAccuracy: true }
        ); 
    } else {
        if(input) input.value = prevValue;
        alert("Kein GPS verfügbar.");
    }
}

let fcI; let fcS = 0;
function startFakeCall() { document.getElementById('sosModal').style.display='none'; document.getElementById('fakeCallScreen').style.display='flex'; fcS=0; document.getElementById('fakeCallTimer').innerText="Wähle..."; setTimeout(()=>{ fcI=setInterval(()=>{fcS++; let m=Math.floor(fcS/60).toString().padStart(2,'0'); let s=(fcS%60).toString().padStart(2,'0'); document.getElementById('fakeCallTimer').innerText=`${m}:${s}`;},1000);},2000); }
function stopFakeCall() { clearInterval(fcI); document.getElementById('fakeCallScreen').style.display='none'; }
function showLuisa() { document.getElementById('sosModal').style.display='none'; document.getElementById('luisaScreen').style.display='flex'; }
function exportData() { const blob = new Blob([JSON.stringify(localStorage)], {type: 'application/json'}); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `PrApp_Backup.json`; a.click(); }
function importData(e) { const r = new FileReader(); r.onload=function(ev){ try { const d = JSON.parse(ev.target.result); Object.keys(d).forEach(k => localStorage.setItem(k, d[k])); alert("Backup geladen!"); location.reload(); } catch(err){ alert("Fehler beim Laden."); } }; r.readAsText(e.target.files[0]); }

// --- 9. PWA INJECTION ---
// BUGFIX: Replaced faulty blob-based service worker with correct external sw.js
function initPWA() {
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('sw.js').catch(err => {
            console.error('ServiceWorker Registrierung fehlgeschlagen:', err);
        });
    }
}

// --- INIT ---
window.onload = () => { initPWA(); initScenarios(); loadRadar(); renderInventory(); renderLogs(); renderArgues(); renderTodos(); loadSkills(); initDocs(); initCar(); initAudit(); };
