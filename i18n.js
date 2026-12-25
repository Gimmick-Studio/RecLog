/* Lingua del dispositivo. I testi italiani fanno da chiave; per le lingue non previste si usa l'inglese. */
const LANGS = ['en', 'fr', 'de', 'es', 'pt', 'ja', 'zh', 'ko', 'ru'];
const LANG = (navigator.languages?.length ? navigator.languages : [navigator.language || 'en'])
  .map((l) => l.slice(0, 2).toLowerCase()).find((l) => l === 'it' || LANGS.includes(l)) || 'en';
// Variante regionale (en-GB, pt-PT…) per microfono, date e numeri.
const LOCALE = (navigator.languages || [navigator.language]).find((l) => l?.slice(0, 2).toLowerCase() === LANG)
  || { it: 'it-IT', en: 'en-US', fr: 'fr-FR', de: 'de-DE', es: 'es-ES', pt: 'pt-BR', ja: 'ja-JP', zh: 'zh-CN', ko: 'ko-KR', ru: 'ru-RU' }[LANG];

// Ordine delle colonne: en, fr, de, es, pt, ja, zh, ko, ru
const I18N = {};
`
Nuovo|New|Nouveau|Neu|Nuevo|Novo|新規|新建|새로 만들기|Новое
Log|Log|Journal|Log|Registro|Registro|ログ|记录|로그|Журнал
File|Files|Fichiers|Dateien|Archivos|Arquivos|ファイル|文件|파일|Файлы
🎙 Dì il nome|🎙 Say the name|🎙 Dites le nom|🎙 Namen sagen|🎙 Di el nombre|🎙 Diga o nome|🎙 名前を話す|🎙 说出名称|🎙 이름 말하기|🎙 Назовите
● Ti ascolto…|● Listening…|● J’écoute…|● Ich höre zu…|● Escuchando…|● Ouvindo…|● 聞いています…|● 正在聆听…|● 듣는 중…|● Слушаю…
Avvia il registratore, poi premi il microfono.|Start the recorder, then press the microphone.|Lancez l’enregistreur, puis appuyez sur le micro.|Rekorder starten, dann aufs Mikrofon tippen.|Inicia la grabadora y pulsa el micrófono.|Inicie o gravador e toque no microfone.|録音を開始してからマイクを押してください。|先启动录音机，再按麦克风。|녹음기를 켠 뒤 마이크를 누르세요.|Включите рекордер и нажмите на микрофон.
Titolo|Title|Titre|Titel|Título|Título|タイトル|标题|제목|Название
Scrivi o detta|Type or dictate|Écrivez ou dictez|Tippen oder diktieren|Escribe o dicta|Digite ou dite|入力または音声入力|输入或口述|입력하거나 말하기|Введите или продиктуйте
Take|Take|Prise|Take|Toma|Take|テイク|条次|테이크|Дубль
Tag|Tags|Tags|Tags|Etiquetas|Tags|タグ|标签|태그|Теги
Aggiungi tag|Add tag|Ajouter un tag|Tag hinzufügen|Añadir etiqueta|Adicionar tag|タグを追加|添加标签|태그 추가|Добавить тег
Scrivi + Invio|Type + Enter|Saisir + Entrée|Tippen + Eingabe|Escribe + Intro|Digite + Enter|入力して Enter|输入后按回车|입력 후 Enter|Введите + Enter
Categorie|Categories|Catégories|Kategorien|Categorías|Categorias|カテゴリ|类别|카테고리|Категории
Aggiungi categoria|Add category|Ajouter une catégorie|Kategorie hinzufügen|Añadir categoría|Adicionar categoria|カテゴリを追加|添加类别|카테고리 추가|Добавить категорию
Ambiente|Ambience|Ambiance|Atmo|Ambiente|Ambiente|環境音|环境|환경음|Атмосфера
Natura|Nature|Nature|Natur|Naturaleza|Natureza|自然|自然|자연|Природа
Animali|Animals|Animaux|Tiere|Animales|Animais|動物|动物|동물|Животные
Veicoli|Vehicles|Véhicules|Fahrzeuge|Vehículos|Veículos|乗り物|交通工具|탈것|Транспорт
Voci|Voices|Voix|Stimmen|Voces|Vozes|声|人声|목소리|Голоса
Folla|Crowd|Foule|Menge|Multitud|Multidão|群衆|人群|군중|Толпа
Foley|Foley|Bruitage|Foley|Foley|Foley|フォーリー|拟音|폴리|Фоли
Musica|Music|Musique|Musik|Música|Música|音楽|音乐|음악|Музыка
Effetti|Effects|Effets|Effekte|Efectos|Efeitos|効果音|音效|효과음|Эффекты
Note|Notes|Notes|Notizen|Notas|Notas|メモ|备注|메모|Заметки
Luogo|Place|Lieu|Ort|Lugar|Local|場所|地点|장소|Место
Latitudine|Latitude|Latitude|Breitengrad|Latitud|Latitude|緯度|纬度|위도|Широта
Longitudine|Longitude|Longitude|Längengrad|Longitud|Longitude|経度|经度|경도|Долгота
Data e ora di inizio|Start date and time|Date et heure de début|Startdatum und -zeit|Fecha y hora de inicio|Data e hora de início|開始日時|开始日期和时间|시작 날짜와 시간|Дата и время начала
Registratore|Recorder|Enregistreur|Rekorder|Grabadora|Gravador|レコーダー|录音机|녹음기|Рекордер
Autore|Author|Auteur|Autor|Autor|Autor|作成者|作者|작성자|Автор
Nome file sul registratore|File naming on the recorder|Nom des fichiers sur l’enregistreur|Dateiname am Rekorder|Nombre de archivo en la grabadora|Nome do arquivo no gravador|レコーダーのファイル名|录音机上的文件名|녹음기의 파일 이름|Имена файлов на рекордере
Data e ora|Date and time|Date et heure|Datum und Uhrzeit|Fecha y hora|Data e hora|日時|日期时间|날짜와 시간|Дата и время
Numero|Number|Numéro|Nummer|Número|Número|番号|编号|번호|Номер
Numero del file|File number|Numéro du fichier|Dateinummer|Número de archivo|Número do arquivo|ファイル番号|文件编号|파일 번호|Номер файла
Salva nel log|Save to log|Enregistrer|Im Log speichern|Guardar en el registro|Salvar no registro|ログに保存|保存到记录|로그에 저장|Сохранить в журнал
Svuota|Clear|Effacer|Leeren|Vaciar|Limpar|クリア|清空|비우기|Очистить
Tag intelligenti (IA)|Smart tags (AI)|Tags intelligents (IA)|Intelligente Tags (KI)|Etiquetas inteligentes (IA)|Tags inteligentes (IA)|スマートタグ（AI）|智能标签（AI）|스마트 태그(AI)|Умные теги (ИИ)
IA sul dispositivo (sperimentale)|On-device AI (experimental)|IA sur l’appareil (expérimental)|KI auf dem Gerät (experimentell)|IA en el dispositivo (experimental)|IA no dispositivo (experimental)|端末内AI（試験的）|设备端 AI（实验性）|기기 내 AI(실험적)|ИИ на устройстве (экспериментально)
Scarica una volta un piccolo modello (circa 120 MB, meglio in Wi-Fi). Titolo e note restano sul dispositivo.|Downloads a small model once (about 120 MB, Wi-Fi recommended). Title and notes stay on the device.|Télécharge une fois un petit modèle (environ 120 Mo, Wi-Fi conseillé). Titre et notes restent sur l’appareil.|Lädt einmalig ein kleines Modell (ca. 120 MB, am besten per WLAN). Titel und Notizen bleiben auf dem Gerät.|Descarga una vez un modelo pequeño (unos 120 MB, mejor con Wi-Fi). El título y las notas no salen del dispositivo.|Baixa uma vez um modelo pequeno (cerca de 120 MB, de preferência no Wi-Fi). Título e notas ficam no dispositivo.|小さなモデルを一度だけダウンロードします（約120MB、Wi-Fi推奨）。タイトルとメモは端末内に残ります。|仅下载一次小型模型（约 120 MB，建议使用 Wi-Fi）。标题和备注保留在设备上。|작은 모델을 한 번만 내려받습니다(약 120MB, Wi-Fi 권장). 제목과 메모는 기기에 남습니다.|Один раз загружает небольшую модель (около 120 МБ, лучше по Wi-Fi). Название и заметки остаются на устройстве.
Oppure, con Google:|Or, with Google:|Ou, avec Google :|Oder mit Google:|O bien, con Google:|Ou, com o Google:|または Google を使う：|或者使用 Google：|또는 Google 사용:|Или через Google:
se inserisci una chiave viene usata al posto del modello.|if you enter a key, it is used instead of the model.|si vous saisissez une clé, elle remplace le modèle.|mit einem Schlüssel wird er statt des Modells verwendet.|si introduces una clave, se usa en lugar del modelo.|se você informar uma chave, ela substitui o modelo.|キーを入力すると、モデルの代わりに使われます。|输入密钥后将代替模型使用。|키를 입력하면 모델 대신 사용됩니다.|если ввести ключ, он используется вместо модели.
Con una chiave gratuita di|With a free key from|Avec une clé gratuite de|Mit einem kostenlosen Schlüssel von|Con una clave gratuita de|Com uma chave gratuita do|無料キーの取得元：|免费密钥来自|무료 키 발급처:|С бесплатным ключом от
i tag vengono dedotti per qualsiasi titolo. Titolo, note e tipo di luogo vengono inviati a Google, che nel piano gratuito può usarli per migliorare i suoi servizi. La chiave resta su questo dispositivo.|tags are inferred for any title. Title, notes and type of place are sent to Google, which on the free plan may use them to improve its services. The key stays on this device.|les tags sont déduits pour n’importe quel titre. Titre, notes et type de lieu sont envoyés à Google, qui peut les utiliser pour améliorer ses services avec l’offre gratuite. La clé reste sur cet appareil.|werden Tags für jeden Titel abgeleitet. Titel, Notizen und Ortstyp werden an Google gesendet, das sie im kostenlosen Tarif zur Verbesserung seiner Dienste nutzen darf. Der Schlüssel bleibt auf diesem Gerät.|las etiquetas se deducen para cualquier título. El título, las notas y el tipo de lugar se envían a Google, que en el plan gratuito puede usarlos para mejorar sus servicios. La clave queda en este dispositivo.|as tags são deduzidas para qualquer título. Título, notas e tipo de local são enviados ao Google, que no plano gratuito pode usá-los para melhorar os serviços. A chave fica neste dispositivo.|どんなタイトルでもタグを推定します。タイトル、メモ、場所の種類は Google に送信され、無料プランではサービス改善に使われることがあります。キーはこの端末に保存されます。|可为任何标题推断标签。标题、备注和地点类型会发送给 Google，免费方案下 Google 可能用于改进服务。密钥保留在本设备。|어떤 제목이든 태그를 추정합니다. 제목, 메모, 장소 유형이 Google로 전송되며 무료 요금제에서는 서비스 개선에 사용될 수 있습니다. 키는 이 기기에 남습니다.|теги подбираются к любому названию. Название, заметки и тип места отправляются в Google, который на бесплатном тарифе может использовать их для улучшения сервисов. Ключ остаётся на этом устройстве.
Chiave API Gemini|Gemini API key|Clé API Gemini|Gemini-API-Schlüssel|Clave API de Gemini|Chave de API do Gemini|Gemini APIキー|Gemini API 密钥|Gemini API 키|API-ключ Gemini
Collega telefono e PC|Link phone and computer|Relier téléphone et PC|Handy und PC verbinden|Conectar teléfono y PC|Conectar celular e PC|スマホとPCを連携|连接手机和电脑|휴대폰과 PC 연결|Связать телефон и ПК
Telefono e PC: collegati ✓|Phone and computer: linked ✓|Téléphone et PC : reliés ✓|Handy und PC: verbunden ✓|Teléfono y PC: conectados ✓|Celular e PC: conectados ✓|スマホとPC：連携中 ✓|手机和电脑：已连接 ✓|휴대폰과 PC: 연결됨 ✓|Телефон и ПК связаны ✓
Fai il log sul telefono e ritrovalo sul computer. Le voci vengono salvate online cifrate; i file audio restano sul computer.|Log on your phone and find it on your computer. Entries are stored online encrypted; audio files stay on the computer.|Notez sur le téléphone et retrouvez tout sur l’ordinateur. Les entrées sont stockées en ligne, chiffrées ; les fichiers audio restent sur l’ordinateur.|Am Handy protokollieren, am Computer weiterarbeiten. Einträge werden verschlüsselt online gespeichert; Audiodateien bleiben auf dem Computer.|Anota en el teléfono y encuéntralo en el ordenador. Las entradas se guardan cifradas en línea; los audios se quedan en el ordenador.|Registre no celular e encontre no computador. As entradas são salvas online criptografadas; os áudios ficam no computador.|スマホで記録してパソコンで確認できます。項目は暗号化してオンラインに保存し、音声ファイルはパソコンに残ります。|在手机上记录，在电脑上查看。条目加密后保存在网上；音频文件留在电脑上。|휴대폰에서 기록하고 컴퓨터에서 확인하세요. 항목은 암호화되어 온라인에 저장되고 오디오 파일은 컴퓨터에 남습니다.|Ведите журнал на телефоне и открывайте на компьютере. Записи хранятся онлайн в зашифрованном виде; аудиофайлы остаются на компьютере.
Crea un codice|Create a code|Créer un code|Code erstellen|Crear un código|Criar um código|コードを作成|生成代码|코드 만들기|Создать код
Hai già un codice? Scrivilo qui|Already have a code? Type it here|Déjà un code ? Saisissez-le ici|Schon einen Code? Hier eingeben|¿Ya tienes un código? Escríbelo aquí|Já tem um código? Digite aqui|コードがある場合はここに入力|已有代码？在此输入|코드가 있나요? 여기에 입력|Уже есть код? Введите здесь
Collega|Link|Relier|Verbinden|Conectar|Conectar|連携する|连接|연결|Связать
Inquadra il QR con l’altro dispositivo, oppure scrivi lì il codice. Chi ha il codice può leggere e modificare il log.|Scan the QR code with the other device, or type the code there. Anyone with the code can read and edit the log.|Scannez le QR code avec l’autre appareil ou saisissez-y le code. Toute personne ayant le code peut lire et modifier le journal.|QR-Code mit dem anderen Gerät scannen oder den Code dort eingeben. Wer den Code hat, kann das Log lesen und ändern.|Escanea el QR con el otro dispositivo o escribe allí el código. Quien tenga el código puede leer y editar el registro.|Leia o QR com o outro dispositivo ou digite o código nele. Quem tiver o código pode ler e editar o registro.|もう一方の端末でQRを読み取るか、コードを入力してください。コードを知る人はログを閲覧・編集できます。|用另一台设备扫描二维码，或在上面输入代码。拥有代码的人可以查看和修改记录。|다른 기기로 QR을 스캔하거나 코드를 입력하세요. 코드를 아는 사람은 로그를 읽고 수정할 수 있습니다.|Отсканируйте QR другим устройством или введите на нём код. Все, у кого есть код, могут читать и менять журнал.
Copia link|Copy link|Copier le lien|Link kopieren|Copiar enlace|Copiar link|リンクをコピー|复制链接|링크 복사|Копировать ссылку
Sincronizza ora|Sync now|Synchroniser|Jetzt synchronisieren|Sincronizar ahora|Sincronizar agora|今すぐ同期|立即同步|지금 동기화|Синхронизировать
Scollega|Unlink|Déconnecter|Trennen|Desvincular|Desconectar|連携解除|断开连接|연결 해제|Отвязать
Esporta CSV (Excel)|Export CSV (Excel)|Exporter CSV (Excel)|CSV exportieren (Excel)|Exportar CSV (Excel)|Exportar CSV (Excel)|CSV出力（Excel）|导出 CSV（Excel）|CSV 내보내기(Excel)|Экспорт CSV (Excel)
Esporta JSON|Export JSON|Exporter JSON|JSON exportieren|Exportar JSON|Exportar JSON|JSON出力|导出 JSON|JSON 내보내기|Экспорт JSON
Stampa / PDF|Print / PDF|Imprimer / PDF|Drucken / PDF|Imprimir / PDF|Imprimir / PDF|印刷 / PDF|打印 / PDF|인쇄 / PDF|Печать / PDF
Importa CSV o JSON|Import CSV or JSON|Importer CSV ou JSON|CSV oder JSON importieren|Importar CSV o JSON|Importar CSV ou JSON|CSV/JSONを読み込む|导入 CSV 或 JSON|CSV 또는 JSON 가져오기|Импорт CSV или JSON
Aggiungi file WAV o MP3. Gli originali non vengono modificati: ottieni copie con i metadati.|Add WAV or MP3 files. Originals are not changed: you get copies with metadata.|Ajoutez des fichiers WAV ou MP3. Les originaux ne changent pas : vous obtenez des copies avec métadonnées.|WAV- oder MP3-Dateien hinzufügen. Originale bleiben unverändert: Du erhältst Kopien mit Metadaten.|Añade archivos WAV o MP3. Los originales no se modifican: obtienes copias con metadatos.|Adicione arquivos WAV ou MP3. Os originais não mudam: você recebe cópias com metadados.|WAVまたはMP3を追加してください。元のファイルは変更せず、メタデータ付きのコピーを作ります。|添加 WAV 或 MP3 文件。原文件不会被修改，会生成带元数据的副本。|WAV 또는 MP3 파일을 추가하세요. 원본은 그대로이며 메타데이터가 담긴 사본이 만들어집니다.|Добавьте файлы WAV или MP3. Оригиналы не меняются: вы получите копии с метаданными.
Trascina qui file o cartelle, anche più di una|Drop files or folders here, one or more|Déposez ici des fichiers ou dossiers, un ou plusieurs|Dateien oder Ordner hierher ziehen, auch mehrere|Arrastra aquí archivos o carpetas, uno o varios|Arraste arquivos ou pastas aqui, um ou vários|ファイルやフォルダをここにドロップ（複数可）|将文件或文件夹拖到这里（可多个）|파일이나 폴더를 여기에 놓으세요(여러 개 가능)|Перетащите сюда файлы или папки, можно несколько
Scegli file|Choose files|Choisir des fichiers|Dateien wählen|Elegir archivos|Escolher arquivos|ファイルを選択|选择文件|파일 선택|Выбрать файлы
Scegli cartella|Choose folder|Choisir un dossier|Ordner wählen|Elegir carpeta|Escolher pasta|フォルダを選択|选择文件夹|폴더 선택|Выбрать папку
Svuota elenco|Clear list|Vider la liste|Liste leeren|Vaciar lista|Limpar lista|一覧をクリア|清空列表|목록 비우기|Очистить список
Le cartelle si caricano dal computer. Le sottocartelle sono incluse.|Folders are loaded from a computer. Subfolders are included.|Les dossiers se chargent depuis un ordinateur. Sous-dossiers inclus.|Ordner werden am Computer geladen. Unterordner sind enthalten.|Las carpetas se cargan desde el ordenador. Incluye subcarpetas.|Pastas são carregadas pelo computador. Subpastas incluídas.|フォルダの読み込みはパソコンで行います。サブフォルダも含まれます。|文件夹需从电脑加载，包含子文件夹。|폴더는 컴퓨터에서 불러옵니다. 하위 폴더도 포함됩니다.|Папки загружаются с компьютера, включая вложенные.
Correzione orologio registratore (minuti)|Recorder clock correction (minutes)|Correction de l’horloge (minutes)|Uhrkorrektur des Rekorders (Minuten)|Corrección del reloj (minutos)|Correção do relógio (minutos)|レコーダー時計の補正（分）|录音机时钟校正（分钟）|녹음기 시계 보정(분)|Поправка часов рекордера (минуты)
Se il registratore è avanti di 3 minuti rispetto al telefono, scrivi -3.|If the recorder is 3 minutes ahead of the phone, enter -3.|Si l’enregistreur avance de 3 minutes sur le téléphone, saisissez -3.|Geht der Rekorder 3 Minuten vor, gib -3 ein.|Si la grabadora va 3 minutos adelantada, escribe -3.|Se o gravador estiver 3 minutos adiantado, digite -3.|レコーダーがスマホより3分進んでいる場合は -3 と入力します。|如果录音机比手机快 3 分钟，请输入 -3。|녹음기가 휴대폰보다 3분 빠르면 -3을 입력하세요.|Если рекордер спешит на 3 минуты, введите -3.
Nome delle copie|Name of the copies|Nom des copies|Name der Kopien|Nombre de las copias|Nome das cópias|コピーのファイル名|副本文件名|사본 이름|Имя копий
Nome originale + titolo|Original name + title|Nom d’origine + titre|Originalname + Titel|Nombre original + título|Nome original + título|元の名前＋タイトル|原名称 + 标题|원래 이름 + 제목|Исходное имя + название
Solo il titolo (sostituisce il nome)|Title only (replaces the name)|Titre seul (remplace le nom)|Nur Titel (ersetzt den Namen)|Solo el título (sustituye el nombre)|Só o título (substitui o nome)|タイトルのみ（名前を置き換え）|仅标题（替换原名称）|제목만(이름 대체)|Только название (заменяет имя)
Nome originale|Original name|Nom d’origine|Originalname|Nombre original|Nome original|元の名前|原名称|원래 이름|Исходное имя
Scrivi i metadati|Write metadata|Écrire les métadonnées|Metadaten schreiben|Escribir metadatos|Gravar metadados|メタデータを書き込む|写入元数据|메타데이터 쓰기|Записать метаданные
notte|night|nuit|nacht|noche|noite|夜|夜晚|밤|ночь
mattina|morning|matin|morgen|mañana|manhã|朝|早晨|아침|утро
pomeriggio|afternoon|après-midi|nachmittag|tarde|tarde|午後|下午|오후|день
sera|evening|soir|abend|anochecer|entardecer|夕方|傍晚|저녁|вечер
inverno|winter|hiver|winter|invierno|inverno|冬|冬季|겨울|зима
primavera|spring|printemps|frühling|primavera|primavera|春|春季|봄|весна
estate|summer|été|sommer|verano|verão|夏|夏季|여름|лето
autunno|autumn|automne|herbst|otoño|outono|秋|秋季|가을|осень
mare|sea|mer|meer|mar|mar|海|海洋|바다|море
costa|coast|côte|küste|costa|costa|海岸|海岸|해안|побережье
porto|harbour|port|hafen|puerto|porto|港|港口|항구|порт
barche|boats|bateaux|boote|barcos|barcos|船|船只|배|лодки
parco|park|parc|park|parque|parque|公園|公园|공원|парк
natura|nature|nature|natur|naturaleza|natureza|自然|自然|자연|природа
stadio|stadium|stade|stadion|estadio|estádio|スタジアム|体育场|경기장|стадион
acqua|water|eau|wasser|agua|água|水|水|물|вода
bosco|woods|bois|wald|bosque|bosque|森|树林|숲|лес
campagna|countryside|campagne|land|campo|campo|田園|乡村|시골|деревня
industriale|industrial|industriel|industrie|industrial|industrial|工業|工业|산업|промзона
zona residenziale|residential area|zone résidentielle|wohngebiet|zona residencial|área residencial|住宅街|住宅区|주택가|жилой район
fiume|river|rivière|fluss|río|rio|川|河流|강|река
ferrovia|railway|chemin de fer|eisenbahn|ferrocarril|ferrovia|鉄道|铁路|철도|железная дорога
treno|train|train|zug|tren|trem|電車|火车|기차|поезд
traffico|traffic|circulation|verkehr|tráfico|trânsito|交通|交通|교통|движение
strada|street|rue|straße|calle|rua|道路|道路|도로|дорога
area pedonale|pedestrian area|zone piétonne|fußgängerzone|zona peatonal|área de pedestres|歩行者エリア|步行区|보행자 구역|пешеходная зона
mercato|market|marché|markt|mercado|mercado|市場|市场|시장|рынок
folla|crowd|foule|menge|multitud|multidão|群衆|人群|군중|толпа
voci|voices|voix|stimmen|voces|vozes|声|人声|목소리|голоса
chiesa|church|église|kirche|iglesia|igreja|教会|教堂|교회|церковь
scuola|school|école|schule|escuela|escola|学校|学校|학교|школа
locali|bars and cafés|cafés|lokale|bares|bares|飲食店|餐饮店|카페|кафе
aeroporto|airport|aéroport|flughafen|aeropuerto|aeroporto|空港|机场|공항|аэропорт
aerei|planes|avions|flugzeuge|aviones|aviões|飛行機|飞机|비행기|самолёты
uccelli|birds|oiseaux|vögel|pájaros|pássaros|鳥|鸟类|새|птицы
animali|animals|animaux|tiere|animales|animais|動物|动物|동물|животные
Modello non disponibile: serve la rete al primo avvio.|Model unavailable: a connection is needed the first time.|Modèle indisponible : connexion requise au premier lancement.|Modell nicht verfügbar: beim ersten Start ist Internet nötig.|Modelo no disponible: la primera vez hace falta conexión.|Modelo indisponível: é preciso internet na primeira vez.|モデルを利用できません。初回はネット接続が必要です。|模型不可用：首次启动需要联网。|모델을 사용할 수 없습니다. 처음에는 인터넷이 필요합니다.|Модель недоступна: при первом запуске нужна сеть.
Preparo le categorie: {n}% (solo la prima volta)|Preparing categories: {n}% (first time only)|Préparation des catégories : {n} % (la première fois)|Kategorien werden vorbereitet: {n} % (nur beim ersten Mal)|Preparando categorías: {n}% (solo la primera vez)|Preparando categorias: {n}% (só na primeira vez)|カテゴリを準備中：{n}%（初回のみ）|正在准备类别：{n}%（仅首次）|카테고리 준비 중: {n}%(최초 1회)|Подготовка категорий: {n}% (только в первый раз)
Scarico il modello: {n}%|Downloading model: {n}%|Téléchargement du modèle : {n} %|Modell wird geladen: {n} %|Descargando modelo: {n}%|Baixando modelo: {n}%|モデルをダウンロード中：{n}%|正在下载模型：{n}%|모델 다운로드 중: {n}%|Загрузка модели: {n}%
Modello non disponibile ({n}).|Model unavailable ({n}).|Modèle indisponible ({n}).|Modell nicht verfügbar ({n}).|Modelo no disponible ({n}).|Modelo indisponível ({n}).|モデルを利用できません（{n}）。|模型不可用（{n}）。|모델을 사용할 수 없습니다({n}).|Модель недоступна ({n}).
Modello pronto.|Model ready.|Modèle prêt.|Modell bereit.|Modelo listo.|Modelo pronto.|モデルの準備ができました。|模型已就绪。|모델 준비 완료.|Модель готова.
Preparo il modello…|Preparing the model…|Préparation du modèle…|Modell wird vorbereitet…|Preparando el modelo…|Preparando o modelo…|モデルを準備中…|正在准备模型…|모델 준비 중…|Подготовка модели…
Cerco i tag…|Looking for tags…|Recherche de tags…|Suche Tags…|Buscando etiquetas…|Procurando tags…|タグを検索中…|正在查找标签…|태그 찾는 중…|Подбираю теги…
Cerco i tag con l’IA…|Looking for tags with AI…|Recherche de tags par IA…|Suche Tags mit KI…|Buscando etiquetas con IA…|Procurando tags com IA…|AIでタグを検索中…|正在用 AI 查找标签…|AI로 태그 찾는 중…|Подбираю теги с ИИ…
IA attiva.|AI active.|IA active.|KI aktiv.|IA activa.|IA ativa.|AI有効。|AI 已启用。|AI 사용 중.|ИИ включён.
Tag aggiornati. Controlla e salva.|Tags updated. Check and save.|Tags mis à jour. Vérifiez et enregistrez.|Tags aktualisiert. Prüfen und speichern.|Etiquetas actualizadas. Revisa y guarda.|Tags atualizadas. Confira e salve.|タグを更新しました。確認して保存してください。|标签已更新，请检查后保存。|태그를 업데이트했습니다. 확인 후 저장하세요.|Теги обновлены. Проверьте и сохраните.
chiave non valida|invalid key|clé non valide|ungültiger Schlüssel|clave no válida|chave inválida|無効なキー|密钥无效|잘못된 키|неверный ключ
limite gratuito raggiunto|free limit reached|limite gratuite atteinte|kostenloses Limit erreicht|límite gratuito alcanzado|limite gratuito atingido|無料枠の上限に達しました|已达免费额度上限|무료 한도 도달|исчерпан бесплатный лимит
servizio o rete non disponibile|service or network unavailable|service ou réseau indisponible|Dienst oder Netz nicht verfügbar|servicio o red no disponible|serviço ou rede indisponível|サービスまたはネットワークを利用できません|服务或网络不可用|서비스 또는 네트워크 사용 불가|сервис или сеть недоступны
Tag IA non riusciti: {n}.|AI tags failed: {n}.|Échec des tags IA : {n}.|KI-Tags fehlgeschlagen: {n}.|Fallaron las etiquetas IA: {n}.|Falha nas tags de IA: {n}.|AIタグの取得に失敗：{n}。|AI 标签失败：{n}。|AI 태그 실패: {n}.|Не удалось получить теги ИИ: {n}.
Togli|Remove|Retirer|Entfernen|Quitar|Remover|削除|移除|제거|Убрать
Tag dal luogo non disponibili (serve la rete).|Location tags unavailable (connection needed).|Tags du lieu indisponibles (connexion requise).|Orts-Tags nicht verfügbar (Internet nötig).|Etiquetas del lugar no disponibles (hace falta conexión).|Tags do local indisponíveis (precisa de internet).|場所のタグは利用できません（ネット接続が必要）。|无法获取地点标签（需要网络）。|장소 태그를 사용할 수 없습니다(인터넷 필요).|Теги по месту недоступны (нужна сеть).
Posizione presa; nome del luogo non disponibile senza rete.|Position saved; place name unavailable offline.|Position enregistrée ; nom du lieu indisponible hors ligne.|Position erfasst; Ortsname ohne Internet nicht verfügbar.|Posición guardada; sin conexión no hay nombre del lugar.|Posição salva; nome do local indisponível sem internet.|位置を取得しました。オフラインでは地名を取得できません。|已获取位置；离线无法获取地名。|위치를 저장했습니다. 오프라인에서는 장소 이름을 알 수 없습니다.|Координаты получены; без сети название места недоступно.
Posizione non disponibile: controlla il permesso.|Location unavailable: check the permission.|Position indisponible : vérifiez l’autorisation.|Standort nicht verfügbar: Berechtigung prüfen.|Ubicación no disponible: revisa el permiso.|Localização indisponível: verifique a permissão.|位置情報を取得できません。権限を確認してください。|无法获取位置：请检查权限。|위치를 사용할 수 없습니다. 권한을 확인하세요.|Геопозиция недоступна: проверьте разрешение.
Questo browser non trascrive: usa il microfono della tastiera nel campo Titolo.|This browser can’t transcribe: use the keyboard microphone in the Title field.|Ce navigateur ne transcrit pas : utilisez le micro du clavier dans le champ Titre.|Dieser Browser kann nicht transkribieren: Nutze das Tastaturmikrofon im Feld Titel.|Este navegador no transcribe: usa el micrófono del teclado en Título.|Este navegador não transcreve: use o microfone do teclado no campo Título.|このブラウザは文字起こしに対応していません。タイトル欄でキーボードのマイクを使ってください。|此浏览器无法转写：请在标题栏使用键盘麦克风。|이 브라우저는 받아쓰기를 지원하지 않습니다. 제목 칸에서 키보드 마이크를 사용하세요.|Этот браузер не распознаёт речь: используйте микрофон клавиатуры в поле «Название».
La trascrizione richiede la rete. Scrivi il titolo.|Transcription needs a connection. Type the title.|La transcription nécessite Internet. Saisissez le titre.|Transkription braucht Internet. Titel eintippen.|La transcripción necesita conexión. Escribe el título.|A transcrição precisa de internet. Digite o título.|文字起こしにはネット接続が必要です。タイトルを入力してください。|转写需要网络，请手动输入标题。|받아쓰기에는 인터넷이 필요합니다. 제목을 입력하세요.|Для распознавания нужна сеть. Введите название.
Trascrizione non riuscita ({n}).|Transcription failed ({n}).|Échec de la transcription ({n}).|Transkription fehlgeschlagen ({n}).|Falló la transcripción ({n}).|Falha na transcrição ({n}).|文字起こしに失敗しました（{n}）。|转写失败（{n}）。|받아쓰기 실패({n}).|Ошибка распознавания ({n}).
Controlla e salva.|Check and save.|Vérifiez et enregistrez.|Prüfen und speichern.|Revisa y guarda.|Confira e salve.|確認して保存してください。|请检查后保存。|확인 후 저장하세요.|Проверьте и сохраните.
Salvato: {n}|Saved: {n}|Enregistré : {n}|Gespeichert: {n}|Guardado: {n}|Salvo: {n}|保存しました：{n}|已保存：{n}|저장됨: {n}|Сохранено: {n}
Memoria piena o bloccata: esporta subito il log.|Storage full or blocked: export the log now.|Mémoire pleine ou bloquée : exportez le journal maintenant.|Speicher voll oder gesperrt: Log sofort exportieren.|Memoria llena o bloqueada: exporta el registro ya.|Memória cheia ou bloqueada: exporte o registro agora.|保存領域がいっぱいか利用できません。今すぐ出力してください。|存储已满或被阻止：请立即导出记录。|저장 공간이 가득 찼거나 차단됨: 지금 로그를 내보내세요.|Память заполнена или недоступна: экспортируйте журнал.
Campi svuotati.|Fields cleared.|Champs effacés.|Felder geleert.|Campos vaciados.|Campos limpos.|入力欄をクリアしました。|已清空。|입력란을 비웠습니다.|Поля очищены.
take|take|prise|Take|toma|take|テイク|条|테이크|дубль
file n. {n}|file no. {n}|fichier n° {n}|Datei Nr. {n}|archivo n.º {n}|arquivo nº {n}|ファイル {n}|文件号 {n}|파일 {n}번|файл № {n}
Modifica|Edit|Modifier|Bearbeiten|Editar|Editar|編集|编辑|수정|Изменить
Elimina|Delete|Supprimer|Löschen|Eliminar|Excluir|削除|删除|삭제|Удалить
Eliminare "{n}"?|Delete "{n}"?|Supprimer « {n} » ?|„{n}“ löschen?|¿Eliminar «{n}»?|Excluir "{n}"?|「{n}」を削除しますか？|删除“{n}”？|"{n}"을(를) 삭제할까요?|Удалить «{n}»?
Il log è vuoto.|The log is empty.|Le journal est vide.|Das Log ist leer.|El registro está vacío.|O registro está vazio.|ログは空です。|记录为空。|로그가 비어 있습니다.|Журнал пуст.
Importate {n} voci.|Imported entries: {n}.|Entrées importées : {n}.|Importierte Einträge: {n}.|Entradas importadas: {n}.|Entradas importadas: {n}.|{n}件を読み込みました。|已导入 {n} 条。|{n}개 항목을 가져왔습니다.|Импортировано записей: {n}.
File non leggibile.|Unreadable file.|Fichier illisible.|Datei nicht lesbar.|Archivo ilegible.|Arquivo ilegível.|ファイルを読み込めません。|无法读取文件。|파일을 읽을 수 없습니다.|Файл не читается.
Solo WAV o MP3|WAV or MP3 only|WAV ou MP3 uniquement|Nur WAV oder MP3|Solo WAV o MP3|Somente WAV ou MP3|WAVかMP3のみ|仅支持 WAV 或 MP3|WAV 또는 MP3만 가능|Только WAV или MP3
WAV non supportato (RF64 o file non valido)|Unsupported WAV (RF64 or invalid file)|WAV non pris en charge (RF64 ou fichier non valide)|WAV nicht unterstützt (RF64 oder ungültig)|WAV no compatible (RF64 o archivo no válido)|WAV não suportado (RF64 ou arquivo inválido)|非対応のWAV（RF64または無効なファイル）|不支持的 WAV（RF64 或无效文件）|지원하지 않는 WAV(RF64 또는 잘못된 파일)|WAV не поддерживается (RF64 или повреждён)
WAV incompleto o danneggiato|Incomplete or damaged WAV|WAV incomplet ou endommagé|WAV unvollständig oder beschädigt|WAV incompleto o dañado|WAV incompleto ou danificado|WAVが不完全か破損しています|WAV 不完整或已损坏|불완전하거나 손상된 WAV|WAV неполный или повреждён
WAV senza audio|WAV without audio|WAV sans audio|WAV ohne Audio|WAV sin audio|WAV sem áudio|音声のないWAV|WAV 中没有音频|오디오가 없는 WAV|В WAV нет аудио
File oltre 4 GB|File over 4 GB|Fichier de plus de 4 Go|Datei über 4 GB|Archivo de más de 4 GB|Arquivo com mais de 4 GB|4GBを超えるファイル|文件超过 4 GB|4GB 초과 파일|Файл больше 4 ГБ
Inizio: {n}|Start: {n}|Début : {n}|Beginn: {n}|Inicio: {n}|Início: {n}|開始：{n}|开始：{n}|시작: {n}|Начало: {n}
(stimato, controlla)|(estimated, check it)|(estimé, à vérifier)|(geschätzt, bitte prüfen)|(estimado, revísalo)|(estimado, confira)|（推定、要確認）|（估计值，请核对）|(추정, 확인 필요)|(примерно, проверьте)
— non scrivere —|— do not write —|— ne pas écrire —|— nicht schreiben —|— no escribir —|— não gravar —|— 書き込まない —|— 不写入 —|— 쓰지 않음 —|— не записывать —
Nessun file WAV o MP3 nella cartella.|No WAV or MP3 files in the folder.|Aucun fichier WAV ou MP3 dans le dossier.|Keine WAV- oder MP3-Dateien im Ordner.|No hay WAV ni MP3 en la carpeta.|Nenhum WAV ou MP3 na pasta.|フォルダにWAVやMP3がありません。|文件夹中没有 WAV 或 MP3。|폴더에 WAV나 MP3가 없습니다.|В папке нет файлов WAV или MP3.
Alcuni file della cartella non sono leggibili.|Some files in the folder can’t be read.|Certains fichiers du dossier sont illisibles.|Einige Dateien im Ordner sind nicht lesbar.|Algunos archivos de la carpeta no se pueden leer.|Alguns arquivos da pasta não podem ser lidos.|フォルダ内の一部のファイルを読み込めません。|文件夹中部分文件无法读取。|폴더의 일부 파일을 읽을 수 없습니다.|Некоторые файлы в папке не читаются.
Nessun file abbinato.|No matched files.|Aucun fichier associé.|Keine zugeordneten Dateien.|Ningún archivo asociado.|Nenhum arquivo associado.|対応付けられたファイルがありません。|没有匹配的文件。|연결된 파일이 없습니다.|Нет сопоставленных файлов.
senza titolo|untitled|sans titre|ohne Titel|sin título|sem título|無題|无标题|제목 없음|без названия
{n} file pronti.|Files ready: {n}.|Fichiers prêts : {n}.|Fertige Dateien: {n}.|Archivos listos: {n}.|Arquivos prontos: {n}.|準備できたファイル：{n}|已完成文件：{n}|완료된 파일: {n}|Готово файлов: {n}.
accesso negato dal database|access denied by the database|accès refusé par la base|Zugriff von der Datenbank verweigert|acceso denegado por la base de datos|acesso negado pelo banco de dados|データベースがアクセスを拒否しました|数据库拒绝访问|데이터베이스 접근 거부|база отклонила доступ
errore del server ({n})|server error ({n})|erreur du serveur ({n})|Serverfehler ({n})|error del servidor ({n})|erro do servidor ({n})|サーバーエラー（{n}）|服务器错误（{n}）|서버 오류({n})|ошибка сервера ({n})
memoria del dispositivo piena o bloccata|device storage full or blocked|mémoire de l’appareil pleine ou bloquée|Gerätespeicher voll oder gesperrt|memoria del dispositivo llena o bloqueada|memória do dispositivo cheia ou bloqueada|端末の保存領域がいっぱいか利用できません|设备存储已满或被阻止|기기 저장 공간이 가득 찼거나 차단됨|память устройства заполнена или недоступна
Senza rete: sincronizzo appena torna.|Offline: will sync when you’re back online.|Hors ligne : synchronisation au retour du réseau.|Offline: Synchronisiert, sobald Netz da ist.|Sin conexión: se sincronizará al volver.|Sem rede: sincroniza quando voltar.|オフラインです。接続が戻ると同期します。|离线：联网后自动同步。|오프라인: 연결되면 동기화합니다.|Нет сети: синхронизирую, когда появится.
Sincronizzato alle {n}|Synced at {n}|Synchronisé à {n}|Synchronisiert um {n}|Sincronizado a las {n}|Sincronizado às {n}|{n} に同期しました|同步于 {n}|{n}에 동기화됨|Синхронизировано в {n}
rete non raggiungibile|network unreachable|réseau injoignable|Netz nicht erreichbar|red inaccesible|rede inacessível|ネットワークに接続できません|无法连接网络|네트워크에 연결할 수 없음|сеть недоступна
dati non leggibili|unreadable data|données illisibles|Daten nicht lesbar|datos ilegibles|dados ilegíveis|データを読み込めません|数据无法读取|읽을 수 없는 데이터|данные не читаются
Sincronizzazione non riuscita: {n}.|Sync failed: {n}.|Échec de la synchronisation : {n}.|Synchronisierung fehlgeschlagen: {n}.|Error de sincronización: {n}.|Falha na sincronização: {n}.|同期に失敗しました：{n}。|同步失败：{n}。|동기화 실패: {n}.|Ошибка синхронизации: {n}.
Collegamento…|Linking…|Connexion…|Verbinde…|Conectando…|Conectando…|連携中…|正在连接…|연결 중…|Подключение…
Il codice deve avere 20 caratteri.|The code must be 20 characters long.|Le code doit comporter 20 caractères.|Der Code muss 20 Zeichen haben.|El código debe tener 20 caracteres.|O código deve ter 20 caracteres.|コードは20文字です。|代码应为 20 个字符。|코드는 20자여야 합니다.|Код должен содержать 20 символов.
Collegare questo dispositivo al codice {n}? Le voci di questo log verranno unite a quelle del codice. Continua solo se il codice è tuo.|Link this device to code {n}? Entries in this log will be merged with those of the code. Continue only if the code is yours.|Relier cet appareil au code {n} ? Les entrées seront fusionnées avec celles du code. Continuez seulement si ce code est le vôtre.|Dieses Gerät mit Code {n} verbinden? Die Einträge werden zusammengeführt. Nur fortfahren, wenn es dein Code ist.|¿Conectar este dispositivo al código {n}? Las entradas se combinarán con las del código. Continúa solo si el código es tuyo.|Conectar este dispositivo ao código {n}? As entradas serão unidas às do código. Continue só se o código for seu.|この端末をコード {n} に連携しますか？ログの項目が統合されます。自分のコードの場合のみ続けてください。|将此设备连接到代码 {n}？记录条目将合并。仅当代码属于你时继续。|이 기기를 코드 {n}에 연결할까요? 로그 항목이 합쳐집니다. 본인의 코드일 때만 계속하세요.|Связать это устройство с кодом {n}? Записи объединятся. Продолжайте, только если код ваш.
Link copiato.|Link copied.|Lien copié.|Link kopiert.|Enlace copiado.|Link copiado.|リンクをコピーしました。|链接已复制。|링크를 복사했습니다.|Ссылка скопирована.
Copia il link:|Copy the link:|Copiez le lien :|Link kopieren:|Copia el enlace:|Copie o link:|リンクをコピー：|请复制链接：|링크를 복사하세요:|Скопируйте ссылку:
Scollegare questo dispositivo? Il log resta qui.|Unlink this device? The log stays here.|Déconnecter cet appareil ? Le journal reste ici.|Dieses Gerät trennen? Das Log bleibt hier.|¿Desvincular este dispositivo? El registro se queda aquí.|Desconectar este dispositivo? O registro continua aqui.|この端末の連携を解除しますか？ログは端末に残ります。|断开此设备？记录仍保留在本机。|이 기기의 연결을 해제할까요? 로그는 남습니다.|Отвязать это устройство? Журнал останется здесь.
Cancella il log|Delete the log|Effacer le journal|Log löschen|Borrar el registro|Apagar o registro|ログを削除|清空记录|로그 삭제|Удалить журнал
Sei sicuro di voler cancellare tutto il log?|Are you sure you want to delete the whole log?|Voulez-vous vraiment effacer tout le journal ?|Wirklich das ganze Log löschen?|¿Seguro que quieres borrar todo el registro?|Tem certeza de que quer apagar todo o registro?|ログをすべて削除してもよろしいですか？|确定要删除全部记录吗？|전체 로그를 삭제할까요?|Точно удалить весь журнал?
Le voci verranno cancellate anche dagli altri dispositivi collegati.|The entries will also be deleted from the other linked devices.|Les entrées seront aussi effacées des autres appareils reliés.|Die Einträge werden auch auf den anderen verbundenen Geräten gelöscht.|Las entradas también se borrarán de los demás dispositivos conectados.|As entradas também serão apagadas dos outros dispositivos conectados.|連携している他の端末からも削除されます。|其他已连接设备上的条目也会被删除。|연결된 다른 기기에서도 삭제됩니다.|Записи удалятся и на других связанных устройствах.
Sì|Yes|Oui|Ja|Sí|Sim|はい|是|예|Да
No|No|Non|Nein|No|Não|いいえ|否|아니요|Нет
RecLog è gratuito. Se ti fa risparmiare tempo, puoi sostenerlo.|RecLog is free. If it saves you time, you can support it.|RecLog est gratuit. S’il vous fait gagner du temps, vous pouvez le soutenir.|RecLog ist kostenlos. Wenn es dir Zeit spart, kannst du es unterstützen.|RecLog es gratis. Si te ahorra tiempo, puedes apoyarlo.|O RecLog é gratuito. Se ele poupa seu tempo, você pode apoiar.|RecLogは無料です。時間の節約に役立ったら、ぜひ応援してください。|RecLog 是免费的。如果它帮你节省了时间，欢迎支持。|RecLog는 무료입니다. 시간을 아껴 드렸다면 후원해 주세요.|RecLog бесплатен. Если он экономит вам время, можете его поддержать.
Offrimi un caffè su Ko-fi|Buy me a coffee on Ko-fi|Offrez-moi un café sur Ko-fi|Spendier mir einen Kaffee auf Ko-fi|Invítame a un café en Ko-fi|Me pague um café no Ko-fi|Ko-fiでコーヒーをおごる|在 Ko-fi 请我喝杯咖啡|Ko-fi에서 커피 한 잔 사 주기|Угостить кофе на Ko-fi
Altro|Other|Autre|Andere|Otra|Outro|その他|其他|기타|Другое
voci: {n}|entries: {n}|entrées : {n}|Einträge: {n}|entradas: {n}|entradas: {n}|{n}件|{n} 条|항목 {n}개|записей: {n}
`.trim().split('\n').forEach((line) => { const [it, ...rest] = line.split('|'); I18N[it] = rest; });

function T(text, n) {
  const out = LANG === 'it' ? text : I18N[text]?.[LANGS.indexOf(LANG)] ?? text;
  return n === undefined ? out : out.replace('{n}', () => n);
}
// Traduce i testi scritti nella pagina.
(function translatePage() {
  document.documentElement.lang = LANG;
  if (LANG === 'it') return;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let node; (node = walker.nextNode());) {
    const key = node.nodeValue.replace(/\s+/g, ' ').trim();
    if (I18N[key]) node.nodeValue = node.nodeValue.replace(node.nodeValue.trim(), () => T(key));
  }
  for (const attr of ['placeholder', 'aria-label']) {
    for (const n of document.querySelectorAll(`[${attr}]`)) n.setAttribute(attr, T(n.getAttribute(attr)));
  }
})();
