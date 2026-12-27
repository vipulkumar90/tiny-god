// All language content. Readings are checked against JMdict by test.js.
(function (root) {
  // Kanji arrive in this order inside each chapter
  const CHAPTERS = [
    { name: '火と水', en: 'Fire and water', kanji: '火水花山放消噴車発電停見', boss: ['GiantFlam', '火の玉', 'ひのたま', 'the Fireball', 'この島は寒いですね。温めましょう。', 'この しまは さむいですね。あたためましょう。', 'Chilly island. Allow me to warm it up.'] },
    { name: '空の力', en: 'The power of the sky', kanji: '雨大小雪風強空気天力雲台', boss: ['TenguBlue', '天狗', 'てんぐ', 'the Tengu', '私の風で、全部飛ばします。帽子からです。', 'わたしの かぜで、ぜんぶ とばします。ぼうしからです。', 'My wind will blow it all away. Starting with your hats.'] },
    { name: '人の村', en: 'A village of people', kanji: '人外食事会話国仕休日出村', boss: ['GiantRacoon', '大ダヌキ', 'おおダヌキ', 'the Giant Raccoon Dog', '弁当の匂いがしました。全部ください。', 'べんとうの においが しました。ぜんぶ ください。', 'I smelled lunch. I will take all of it.'] },
    { name: '心と命', en: 'Heart and life', kanji: '心感動安不満足注意生命配', boss: ['GiantSpirit', '夜中の三時', 'よなかの さんじ', 'Three in the Morning', '十年前の失敗を覚えていますか。', 'じゅうねんまえの しっぱいを おぼえていますか。', 'Do you remember that mistake from ten years ago?'] },
    { name: '新しい時代', en: 'A new age', kanji: '用活変新入開閉進止化文明', boss: ['SquidRed', '大ダコ', 'おおダコ', 'the Great Octopus', '島は私の椅子です。返してください。', 'しまは わたしの いすです。かえして ください。', 'That island is my chair. Give it back.'] },
  ];

  const KANJI = {
    火: ['ひ・カ', 'fire'], 水: ['みず・スイ', 'water'], 花: ['はな・カ', 'flower'], 山: ['やま・サン', 'mountain'], 放: ['ホウ', 'let loose'], 消: ['ショウ', 'put out'], 噴: ['フン', 'spurt'], 車: ['くるま・シャ', 'wheel'], 発: ['ハツ', 'set off'], 電: ['デン', 'electric'], 停: ['テイ', 'halt'], 見: ['み・ケン', 'see'],
    雨: ['あめ・ウ', 'rain'], 大: ['おお・ダイ', 'big'], 小: ['ちい・ショウ', 'small'], 雪: ['ゆき・セツ', 'snow'], 風: ['かぜ・フウ', 'wind'], 強: ['つよ・キョウ', 'strong'], 空: ['そら・クウ', 'sky, empty'], 気: ['キ', 'spirit, air'], 天: ['テン', 'heaven'], 力: ['ちから・リョク', 'power'], 雲: ['くも・ウン', 'cloud'], 台: ['ダイ・タイ', 'stand'],
    人: ['ひと・ジン', 'person'], 外: ['そと・ガイ', 'outside'], 食: ['た・ショク', 'eat'], 事: ['こと・ジ', 'matter'], 会: ['あ・カイ', 'meet'], 話: ['はなし・ワ', 'talk'], 国: ['くに・コク', 'country'], 仕: ['シ', 'serve'], 休: ['やす・キュウ', 'rest'], 日: ['ひ・ジツ', 'day'], 出: ['で・シュツ', 'go out'], 村: ['むら・ソン', 'village'],
    心: ['こころ・シン', 'heart'], 感: ['カン', 'feel'], 動: ['うご・ドウ', 'move'], 安: ['やす・アン', 'calm'], 不: ['フ', 'not'], 満: ['マン', 'full'], 足: ['あし・ソク', 'leg, enough'], 注: ['チュウ', 'pour, note'], 意: ['イ', 'mind'], 生: ['い・セイ', 'live'], 命: ['いのち・メイ', 'life'], 配: ['くば・ハイ', 'hand out'],
    用: ['ヨウ', 'use, errand'], 活: ['カツ', 'lively'], 変: ['か・ヘン', 'change'], 新: ['あたら・シン', 'new'], 入: ['はい・ニュウ', 'enter'], 開: ['あ・カイ', 'open'], 閉: ['し・ヘイ', 'close'], 進: ['すす・シン', 'advance'], 止: ['と・シ', 'stop'], 化: ['カ', '-ize, turn into'], 文: ['ブン', 'writing'], 明: ['あか・メイ', 'bright'],
  };

  // word | reading | meaning | what it does | reaction | its reading | its meaning | wish | its reading | its meaning
  const RAW = `
花火|はなび|fireworks|own|空に花が咲きました！|そらに はなが さきました！|Flowers bloomed in the sky!|退屈です。夜空に何か見せてください。|たいくつです。よぞらに なにか みせて ください。|We are bored. Please show us something in the night sky.
火花|ひばな|sparks|sparks|熱い！小さい火が飛んできました。|あつい！ ちいさい ひが とんできました。|Hot! Little bits of fire came flying at us.|鉄と鉄がぶつかると、何が飛びますか。|てつと てつが ぶつかると、なにが とびますか。|When iron hits iron, what flies off?
火山|かざん|volcano|own|山が生えました。煙が出ています。|やまが はえました。けむりが でています。|A mountain sprouted. It is smoking.|煙を出す山が見たいです。|けむりを だす やまが みたいです。|We want to see a mountain that smokes.
放火|ほうか|arson|ignite|言われたとおり、火をつけました！|いわれたとおり、ひを つけました！|We set it on fire, just as you said!|寒いです。誰か、わざと家を燃やしてください。|さむいです。だれか、わざと いえを もやして ください。|We are cold. Somebody burn a house down on purpose, please.
放水|ほうすい|hosing down, releasing water|own|神様、全員びしょぬれです。|かみさま、ぜんいん びしょぬれです。|God, every one of us is soaked.|屋根が熱いです。ホースで水をかけてください。|やねが あついです。ホースで みずを かけて ください。|The roof is hot. Please spray it with a hose.
消火|しょうか|putting out a fire|own|火が消えました。眉毛も消えました。|ひが きえました。まゆげも きえました。|The fire is gone. So are my eyebrows.|火が広がっています。早く止めてください！|ひが ひろがっています。はやく とめて ください！|The fire is spreading. Please stop it, quickly!
噴火|ふんか|eruption|own|山が怒っています！|やまが おこっています！|The mountain is angry!|山が静かすぎて、つまらないです。|やまが しずかすぎて、つまらないです。|The mountain is too quiet. It is dull.
噴水|ふんすい|fountain|own|水が上に落ちています！|みずが うえに おちています！|The water is falling upwards!|公園に、上へ飛ぶ水が欲しいです。|こうえんに、うえへ とぶ みずが ほしいです。|We want water that shoots upwards in our park.
水車|すいしゃ|water wheel|own|水が働いてくれます。私たちは休みます。|みずが はたらいて くれます。わたしたちは やすみます。|The water works for us now. We will be resting.|力仕事は川に任せたいです。|ちからしごとは かわに まかせたいです。|We would like to leave the heavy work to the river.
山車|だし|festival float|own|お祭りですね！何のお祭りですか。|おまつりですね！ なんの おまつりですか。|A festival! What are we celebrating?|お祭りで引く、大きな車が欲しいです。|おまつりで ひく、おおきな くるまが ほしいです。|We want the big cart that people pull at festivals.
火車|かしゃ|a cat demon with a burning cart|own|燃える車に猫が乗っています。目が合いました。|もえる くるまに ねこが のっています。めが あいました。|There is a cat riding a burning cart. We made eye contact.|悪い人の体を盗む猫がいるそうです。見たいです。|わるい ひとの からだを ぬすむ ねこが いるそうです。みたいです。|They say a cat steals the bodies of bad people. We want to see it.
発火|はっか|catching fire, ignition|ignite|誰も触っていません。本当です。|だれも さわっていません。ほんとうです。|Nobody touched it. Honestly.|誰も触らないのに、急に燃え始めるのは何ですか。|だれも さわらないのに、きゅうに もえはじめるのは なんですか。|What is it called when something starts burning though nobody touched it?
発車|はっしゃ|departure (of a train or bus)|own|出発！…どこへ？|しゅっぱつ！ …どこへ？|We are off! ...To where?|ドアが閉まりました。運転手さん、お願いします。|ドアが しまりました。うんてんしゅさん、おねがいします。|The doors have closed. Driver, if you please.
発電|はつでん|generating electricity|own|夜も明るい！もう寝られません。|よるも あかるい！ もう ねられません。|Even the night is bright! We can never sleep again.|自分たちで電気を作りたいです。|じぶんたちで でんきを つくりたいです。|We want to make our own electricity.
放電|ほうでん|electrical discharge|own|神様、髪が逆立ちました。|かみさま、かみが さかだちました。|God, my hair is standing on end.|電池を使っていないのに、空になりました。|でんちを つかっていないのに、からに なりました。|We did not use the battery, but it is empty.
電車|でんしゃ|train|own|長い家が来ました。|ながい いえが きました。|A long house has arrived.|線路の上を走る、長い乗り物が欲しいです。|せんろの うえを はしる、ながい のりものが ほしいです。|We want the long vehicle that runs on rails.
停電|ていでん|power cut|own|真っ暗です。誰かが私の足を踏んでいます。|まっくらです。だれかが わたしの あしを ふんでいます。|It is pitch dark. Somebody is standing on my foot.|明るすぎて眠れません。町中の電気を消してください。|あかるすぎて ねむれません。まちじゅうの でんきを けして ください。|It is too bright to sleep. Please turn off all the lights in town.
停車|ていしゃ|stopping (of a train or bus)|own|止まりました。駅はありません。|とまりました。えきは ありません。|It stopped. There is no station.|電車から降りられません！止めてください。|でんしゃから おりられません！ とめて ください。|We cannot get off the train! Please stop it.
花見|はなみ|cherry blossom viewing|own|花は見ていません。弁当を見ています。|はなは みていません。べんとうを みています。|We are not looking at the blossoms. We are looking at the lunch.|桜の木の下で、弁当を食べたいです。|さくらの きの したで、べんとうを たべたいです。|We want to eat lunch under the cherry tree.
発見|はっけん|discovery|own|神様の像を掘り出しました。似ていません。|かみさまの ぞうを ほりだしました。にていません。|We dug up a statue of you. It looks nothing like you.|土の中に何かあります。掘って見つけてください。|つちの なかに なにか あります。ほって みつけて ください。|There is something under the ground. Please dig it up and find it.
大雨|おおあめ|heavy rain|weather:rain ev:大雨|空が泣いています。かなり泣いています。|そらが ないています。かなり ないています。|The sky is crying. Rather a lot.|畑がカラカラです。水がたくさん必要です。|はたけが カラカラです。みずが たくさん ひつようです。|The fields are bone dry. We need a great deal of water.
小雨|こさめ|light rain|weather:drizzle flowers|傘を差すか、迷っています。|かさを さすか、まよっています。|We cannot decide whether to open our umbrellas.|花のために、空から少しだけぬらしてください。|はなの ために、そらから すこしだけ ぬらして ください。|For the flowers, please wet things just a little, from above.
大雪|おおゆき|heavy snow|weather:snow mood:6|ドアが開きません。最高です。|ドアが あきません。さいこうです。|The door will not open. This is wonderful.|雪だるまを百個作りたいです。|ゆきだるまを ひゃっこ つくりたいです。|We want to build a hundred snowmen.
強風|きょうふう|strong wind|weather:wind mood:1|帽子が海を渡りました。|ぼうしが うみを わたりました。|My hat has crossed the sea.|洗濯物を早く乾かしたいです。|せんたくものを はやく かわかしたいです。|We want the laundry to dry quickly.
台風|たいふう|typhoon|weather:typhoon ev:台風 ruin|屋根が隣の家に引っ越しました。|やねが となりの いえに ひっこしました。|Our roof has moved in with the neighbours.|夏の終わりに来る、大きくて丸い嵐が見たいです。|なつの おわりに くる、おおきくて まるい あらしが みたいです。|We want to see the big round storm that comes at the end of summer.
雨雲|あまぐも|rain cloud|weather:cloud|黒い綿あめが来ました。|くろい わたあめが きました。|Black cotton candy has arrived.|雨が降る前に空に出る、黒いものは何ですか。|あめが ふる まえに そらに でる、くろい ものは なんですか。|What is the black thing that appears in the sky before rain?
雪山|ゆきやま|snowy mountain|place:snowpeak|山が白い帽子をかぶりました。|やまが しろい ぼうしを かぶりました。|The mountain put on a white hat.|白い山でスキーがしたいです。|しろい やまで スキーが したいです。|We want to ski on a white mountain.
雨水|あまみず|rainwater|place:barrels|おけが全部いっぱいです。お風呂にします。|おけが ぜんぶ いっぱいです。おふろに します。|The buckets are all full. We are calling it a bath.|空から落ちた水を、おけにためたいです。|そらから おちた みずを、おけに ためたいです。|We want to collect the water that fell from the sky in buckets.
天気|てんき|weather|weather:clear mood:6|晴れました！洗濯の神様ですね。|はれました！ せんたくの かみさまですね。|It cleared up! You must be the god of laundry.|傘が要るかどうか、毎朝何を調べますか。|かさが いるか どうか、まいあさ なにを しらべますか。|What do you check every morning to see if you need an umbrella?
空気|くうき|air, atmosphere|mood:18|深呼吸しました。島の味がします。|しんこきゅうしました。しまの あじが します。|We took a deep breath. It tastes of island.|見えませんが、ないと死ぬものをください。|みえませんが、ないと しぬ ものを ください。|Please give us the thing we cannot see but would die without.
電気|でんき|electricity, electric light|power|冷蔵庫が歌い始めました。|れいぞうこが うたいはじめました。|The fridge has started singing.|部屋が暗くて本が読めません。スイッチはあります。|へやが くらくて ほんが よめません。スイッチは あります。|The room is too dark to read. We do have a switch.
強気|つよき|confident, bold|mood:9 act:cheer|今日の私は、熊にも勝てます。|きょうの わたしは、くまにも かてます。|Today I could beat a bear.|自信がありません。反対の気持ちをください。|じしんが ありません。はんたいの きもちを ください。|We have no confidence. Please give us the opposite feeling.
風車|ふうしゃ|windmill|place:windmill|大きい扇風機だと思いました。|おおきい せんぷうきだと おもいました。|We thought it was a giant electric fan.|風で粉をひく建物が欲しいです。|かぜで こなを ひく たてものが ほしいです。|We want a building that grinds flour using wind.
風力|ふうりょく|wind power|power weather:wind|風が働いています。給料は払っていません。|かぜが はたらいています。きゅうりょうは はらっていません。|The wind is working for us. We are not paying it.|強い空気の流れを、エネルギーにしたいです。|つよい くうきの ながれを、エネルギーに したいです。|We want to turn strong currents of air into energy.
水力|すいりょく|water power|power splash|川が電気になりました。泳がないでください。|かわが でんきに なりました。およがないで ください。|The river has become electricity. Please do not swim.|ダムを作りました。何の力が使えますか。|ダムを つくりました。なんの ちからが つかえますか。|We built a dam. What kind of power can we use?
火力|かりょく|heat (of a stove), thermal power|place:stove mood:1|目玉焼きが三秒でできました。|めだまやきが さんびょうで できました。|The fried egg was ready in three seconds.|フライパンが熱くなりません。もっと強くしてください。|フライパンが あつく なりません。もっと つよく して ください。|The frying pan is not getting hot. Please turn it up.
電力|でんりょく|electric power|power mood:14|電気代を見て、全員静かになりました。|でんきだいを みて、ぜんいん しずかに なりました。|We looked at the electricity bill and everyone went quiet.|エアコンを五台使うと、何が足りなくなりますか。|エアコンを ごだい つかうと、なにが たりなく なりますか。|If we run five air conditioners, what will we run short of?
大火|たいか|great fire|ignite ignite ignite|焼き芋を作るつもりでした。|やきいもを つくる つもりでした。|We only meant to roast some sweet potatoes.|町を全部焼いた、歴史的な火のことを調べています。|まちを ぜんぶ やいた、れきしてきな ひの ことを しらべています。|We are researching the historic fire that burned a whole town.
村人|むらびと|villager|person|はい、私です。|はい、わたしです。|Yes, that is me.|ここに住んでいる人を、何と呼びますか。|ここに すんでいる ひとを、なんと よびますか。|What do you call the people who live here?
会話|かいわ|conversation|act:gather mood:20|天気の話だけで三時間続きました。|てんきの はなしだけで さんじかん つづきました。|Three hours, and all of it about the weather.|一人で話すのは寂しいです。相手が欲しいです。|ひとりで はなすのは さびしいです。あいてが ほしいです。|Talking alone is lonely. We want someone to talk with.
電話|でんわ|telephone|place:phone mood:21|もしもし。はい、神様は隣にいます。|もしもし。はい、かみさまは となりに います。|Hello? Yes, God is right here next to me.|遠くにいる母の声が聞きたいです。|とおくに いる ははの こえが ききたいです。|I want to hear my mother's voice. She is far away.
食事|しょくじ|meal|act:gather mood:27|静かですね。全員食べています。|しずかですね。ぜんいん たべています。|Quiet, is it not? Everyone is eating.|お昼の時間です。おなかが鳴っています。|おひるの じかんです。おなかが なっています。|It is lunchtime. Our stomachs are rumbling.
外食|がいしょく|eating out|place:stall act:gather|家の前で食べました。これも外です。|いえの まえで たべました。これも そとです。|We ate in front of the house. That counts as out.|今日は料理をしたくないです。レストランへ行きましょう。|きょうは りょうりを したくないです。レストランへ いきましょう。|We do not feel like cooking today. Let us go to a restaurant.
仕事|しごと|work, job|place:desk act:work|忙しいふりをしています。|いそがしい ふりを しています。|We are pretending to be busy.|お金がありません。何をすればもらえますか。|おかねが ありません。なにを すれば もらえますか。|We have no money. What do we do to get some?
休日|きゅうじつ|day off, holiday|act:sleep|何もしない予定で、忙しいです。|なにも しない よていで、いそがしいです。|We are very busy with our plans to do nothing.|働きすぎました。何もしない日が欲しいです。|はたらきすぎました。なにも しない ひが ほしいです。|We have worked too much. We want a day of doing nothing.
外国|がいこく|foreign country|place:arch mood:29|海の向こうに、別の島がありました。|うみの むこうに、べつの しまが ありました。|There was another island across the sea.|パスポートを作りました。どこへ行けばいいですか。|パスポートを つくりました。どこへ いけば いいですか。|We got passports. Where should we go?
天国|てんごく|heaven, paradise|place:torii ray|まだ早いです、神様。|まだ はやいです、かみさま。|It is a bit soon for that, God.|死んだ後に行く、きれいな所が見たいです。|しんだ あとに いく、きれいな ところが みたいです。|We want to see the lovely place people go after they die.
火事|かじ|a fire (disaster)|ignite mood:22|119番は何番ですか！|ひゃくじゅうきゅうばんは なんばんですか！|What is the number for 119?!|消防車が暇そうです。|しょうぼうしゃが ひまそうです。|The fire engine looks bored.
大事|だいじ|important, precious|place:shrine|この石は大事です。理由は聞かないでください。|この いしは だいじです。りゆうは きかないで ください。|This stone is important. Please do not ask why.|絶対になくしてはいけないものは、どんなものですか。|ぜったいに なくしては いけない ものは、どんな ものですか。|What do you call things you must never lose?
見事|みごと|splendid|act:cheer mood:29|全員、十点です。|ぜんいん、じゅってんです。|Ten points to everyone.|「素晴らしい！」を、ほかの言葉で言ってください。|「すばらしい！」を、ほかの ことばで いって ください。|Please say "wonderful!" another way.
人気|にんき|popularity|act:gather mood:27|サインを求められました。断りました。|サインを もとめられました。ことわりました。|I was asked for an autograph. I declined.|みんなに好かれたいです。|みんなに すかれたいです。|I want everybody to like me.
大人|おとな|adult|mood:14|背が伸びました。税金も増えました。|せが のびました。ぜいきんも ふえました。|I grew taller. So did my taxes.|子どもは嫌です。早くコーヒーが飲めるようになりたいです。|こどもは いやです。はやく コーヒーが のめるように なりたいです。|I hate being a child. I want to be able to drink coffee soon.
大会|たいかい|tournament, big meet|place:banners act:cheer|優勝しました。参加者は私だけです。|ゆうしょうしました。さんかしゃは わたしだけです。|I won. I was the only one who entered.|島で一番強いチームを決めたいです。|しまで いちばん つよい チームを きめたいです。|We want to decide the strongest team on the island.
会見|かいけん|press conference|place:board act:gather|島は沈みません。今のところ。|しまは しずみません。いまの ところ。|The island will not sink. For now.|社長が、記者の前で謝りたいそうです。|しゃちょうが、きしゃの まえで あやまりたいそうです。|The company president says he wants to apologise in front of reporters.
外出|がいしゅつ|going out|act:roam|家の鍵を閉めました。鍵は中です。|いえの かぎを しめました。かぎは なかです。|I locked the house. The key is inside.|ずっと家の中にいます。太陽を忘れました。|ずっと いえの なかに います。たいようを わすれました。|I have been indoors all this time. I have forgotten the sun.
出発|しゅっぱつ|departure, setting off|act:roam mood:21|荷物は完璧です。行き先だけありません。|にもつは かんぺきです。いきさきだけ ありません。|The packing is perfect. We only lack a destination.|旅の準備ができました。朝六時です。|たびの じゅんびが できました。あさ ろくじです。|We are ready for the journey. It is six in the morning.
出火|しゅっか|outbreak of fire|ignite|原因は調査中です。犯人は私ではありません。|げんいんは ちょうさちゅうです。はんにんは わたしでは ありません。|The cause is under investigation. It was not me.|ニュースです。昨夜、台所から火が…。続きをどうぞ。|ニュースです。さくや、だいどころから ひが…。つづきを どうぞ。|The news. Last night, from a kitchen, fire... Please finish the sentence.
人出|ひとで|crowds, turnout|person person act:gather|押さないでください。ここは海です。|おさないで ください。ここは うみです。|Please do not push. This is the sea.|祭りの日なのに、道が空いています。|まつりの ひなのに、みちが すいています。|It is festival day, but the streets are empty.
安心|あんしん|relief, peace of mind|mood:18 act:sit|やっと息を吐きました。|やっと いきを はきました。|We finally breathed out.|鍵をかけたか、三回も確認しました。楽にしてください。|かぎを かけたか、さんかいも かくにんしました。らくに して ください。|I checked the lock three times. Please set my mind at ease.
不安|ふあん|anxiety|mood:12|静かすぎます。何か来ますか。|しずかすぎます。なにか きますか。|It is too quiet. Is something coming?|明日のことを考えると、眠れません。この気持ちは何ですか。|あしたの ことを かんがえると、ねむれません。この きもちは なんですか。|Thinking about tomorrow keeps me awake. What is this feeling?
感動|かんどう|being deeply moved|mood:15|泣いていません。海の水です。|ないていません。うみの みずです。|I am not crying. It is sea water.|最後に全員が泣く映画を見たいです。|さいごに ぜんいんが なく えいがを みたいです。|We want to watch a film where everyone cries at the end.
感心|かんしん|admiration, being impressed|mood:11 act:cheer|子どもが自分で皿を洗いました。写真を撮りました。|こどもが じぶんで さらを あらいました。しゃしんを とりました。|The child washed the dishes unasked. We took photographs.|「若いのに、えらいね」と思う気持ちが欲しいです。|「わかいのに、えらいね」と おもう きもちが ほしいです。|We want the feeling of "so young, and yet so good!"
心配|しんぱい|worry|mood:13|神様、ちゃんと食べていますか。|かみさま、ちゃんと たべていますか。|God, are you eating properly?|息子から連絡がありません。三分前からです。|むすこから れんらくが ありません。さんぷんまえからです。|My son has not been in touch. It has been three minutes.
不満|ふまん|dissatisfaction, complaint|mood:19 act:work|アンケートを書きました。十二ページです。|アンケートを かきました。じゅうにページです。|We filled in a feedback form. It is twelve pages long.|神様に言いたい文句がたくさんあります。|かみさまに いいたい もんくが たくさん あります。|We have many complaints for you, God.
不足|ふそく|shortage|mood:16|弁当が一つ足りません。犯人は笑っています。|べんとうが ひとつ たりません。はんにんは わらっています。|We are one lunch short. The culprit is smiling.|椅子が四つ、人が五人。この状態は何ですか。|いすが よっつ、ひとが ごにん。この じょうたいは なんですか。|Four chairs, five people. What is this situation called?
満足|まんぞく|satisfaction|mood:18 act:sit|もう何もいりません。デザートは別です。|もう なにも いりません。デザートは べつです。|We need nothing more. Dessert is a separate matter.|「これで十分！」と言いたいです。|「これで じゅうぶん！」と いいたいです。|We want to say "this is plenty!"
注意|ちゅうい|caution, attention|place:sign mood:22|看板を立てました。看板にぶつかりました。|かんばんを たてました。かんばんに ぶつかりました。|We put up a sign. Then we walked into it.|床がぬれています。みんなに気をつけてほしいです。|ゆかが ぬれています。みんなに きを つけて ほしいです。|The floor is wet. We want everyone to be careful.
意見|いけん|opinion|act:gather mood:4|全員違います。会議は来年まで続きます。|ぜんいん ちがいます。かいぎは らいねんまで つづきます。|All of us disagree. The meeting will run until next year.|「私はこう思います」と言いたいです。|「わたしは こう おもいます」と いいたいです。|I would like to say "this is what I think".
意外|いがい|unexpected|mood:1|犯人は、犬でした。|はんにんは、いぬでした。|The culprit was the dog.|予想と全然違うことが起きてほしいです。|よそうと ぜんぜん ちがう ことが おきて ほしいです。|We want something totally different from what we expected.
人生|じんせい|(one's) life|mood:20|短いですね。昼寝が長いからです。|みじかいですね。ひるねが ながいからです。|It is short, is it not? That is because the naps are long.|生まれてから死ぬまでを、何と言いますか。|うまれてから しぬまでを、なんと いいますか。|What do you call everything from birth to death?
生命|せいめい|life (as a phenomenon)|place:animals|石が動きました。石ではありませんでした。|いしが うごきました。いしでは ありませんでした。|The rock moved. It was not a rock.|科学者が火星で探しているものは何ですか。|かがくしゃが かせいで さがしている ものは なんですか。|What are scientists looking for on Mars?
発生|はっせい|occurrence, outbreak|puff mood:23|何かが起きました。詳しいことは分かりません。|なにかが おきました。くわしい ことは わかりません。|Something happened. We have no details.|「問題が起きる」を、ニュースのように言いたいです。|「もんだいが おきる」を、ニュースの ように いいたいです。|We want to say "a problem happens" the way the news does.
感電|かんでん|electric shock|bolt mood:3|髪型を変えました。わざとではありません。|かみがたを かえました。わざとでは ありません。|I changed my hairstyle. Not on purpose.|ぬれた手でコンセントを触ったら、どうなりますか。|ぬれた てで コンセントを さわったら、どう なりますか。|What happens if you touch a socket with wet hands?
気配|けはい|sign, sense of a presence|ghost mood:1|後ろに誰かいます。振り向きたくないです。|うしろに だれか います。ふりむきたくないです。|Somebody is behind me. I do not want to turn around.|誰もいないのに、誰かいる感じがします。|だれも いないのに、だれか いる かんじが します。|Nobody is here, yet it feels like somebody is.
電動|でんどう|electrically powered|place:cart|歯ブラシが私より元気です。|はブラシが わたしより げんきです。|My toothbrush has more energy than I do.|坂が多いので、楽な自転車が欲しいです。|さかが おおいので、らくな じてんしゃが ほしいです。|There are many hills, so we want bicycles that do the work.
動力|どうりょく|driving power, motive force|place:crane|機械が動きました。止め方は知りません。|きかいが うごきました。とめかたは しりません。|The machine is running. We do not know how to stop it.|エンジンが機械に与えるものは何ですか。|エンジンが きかいに あたえる ものは なんですか。|What does an engine give to a machine?
用意|ようい|preparation|place:table act:work|位置について…。誰もスタートを知りません。|いちに ついて…。だれも スタートを しりません。|On your marks... Nobody knows how to start.|お客さんが来る前に、お茶と椅子を出したいです。|おきゃくさんが くる まえに、おちゃと いすを だしたいです。|We want to set out tea and chairs before the guests come.
用心|ようじん|being careful, taking precautions|place:lantern mood:10|寝る時もヘルメットをかぶります。|ねる ときも ヘルメットを かぶります。|We wear helmets even in bed.|最近、泥棒が多いです。どうすればいいですか。|さいきん、どろぼうが おおいです。どう すれば いいですか。|There are many thieves lately. What should we do?
用事|ようじ|errand, something to do|act:roam mood:20|忙しいです。内容は秘密です。|いそがしいです。ないようは ひみつです。|I am busy. With what is a secret.|飲み会に行きたくないです。断る理由をください。|のみかいに いきたくないです。ことわる りゆうを ください。|I do not want to go to the drinking party. Please give me an excuse.
活動|かつどう|activity|act:cheer mood:8|部活を作りました。昼寝部です。|ぶかつを つくりました。ひるねぶです。|We started a club. It is the nap club.|みんなでゴミ拾いや散歩をしたいです。|みんなで ゴミひろいや さんぽを したいです。|We want to pick up litter and take walks together.
活気|かっき|liveliness, energy|act:dance mood:6|魚屋の声が山まで聞こえます。|さかなやの こえが やままで きこえます。|You can hear the fishmonger all the way up the mountain.|商店街が静かすぎます。にぎやかにしてください。|しょうてんがいが しずかすぎます。にぎやかに して ください。|The shopping street is too quiet. Please make it lively.
活用|かつよう|making good use of|place:pots|古いなべを帽子にしました。|ふるい なべを ぼうしに しました。|We turned the old pots into hats.|余った木を、捨てずに何かに使いたいです。|あまった きを、すてずに なにかに つかいたいです。|We want to use the leftover wood for something instead of throwing it away.
生活|せいかつ|daily life, living|place:laundry|起きて、食べて、寝ました。完璧です。|おきて、たべて、ねました。かんぺきです。|We woke up, ate and slept. Perfect.|朝起きて、働いて、寝る。毎日のこれは何ですか。|あさ おきて、はたらいて、ねる。まいにちの これは なんですか。|Wake up, work, sleep. What is this thing we do every day?
大変|たいへん|tough, terrible, serious|mood:3 act:roam|猫が会議に出ています。議長です。|ねこが かいぎに でています。ぎちょうです。|The cat is attending the meeting. It is chairing it.|宿題が百ページあります。明日までです。|しゅくだいが ひゃくページ あります。あしたまでです。|We have a hundred pages of homework. It is due tomorrow.
変化|へんか|change|season puff|昨日と何か違います。髪でしょうか。|きのうと なにか ちがいます。かみでしょうか。|Something is different from yesterday. Is it the hair?|毎日同じで飽きました。|まいにち おなじで あきました。|Every day is the same. We are tired of it.
新人|しんじん|newcomer, rookie|person mood:21|名刺が大きすぎて、前が見えません。|めいしが おおきすぎて、まえが みえません。|My business card is so big that I cannot see past it.|四月に会社に来た若い人を、何と呼びますか。|しがつに かいしゃに きた わかい ひとを、なんと よびますか。|What do you call the young person who joined the company in April?
入国|にゅうこく|entering a country|boat person|荷物検査で、おにぎりが止められました。|にもつけんさで、おにぎりが とめられました。|My rice ball was stopped at the baggage check.|空港でパスポートを見せました。次は何をしますか。|くうこうで パスポートを みせました。つぎは なにを しますか。|I showed my passport at the airport. What do I do next?
進入|しんにゅう|entering, moving into (an area)|act:gather mood:22|「入るな」の看板の向こうに、全員います。|「はいるな」の かんばんの むこうに、ぜんいん います。|Everyone is on the far side of the "keep out" sign.|車がこの道に入ることを、標識の言葉で言ってください。|くるまが この みちに はいる ことを、ひょうしきの ことばで いって ください。|Say "a car goes into this road" the way a road sign would.
開花|かいか|flowers coming into bloom|bloom|ニュース速報です。花が咲きました。|ニュースそくほうです。はなが さきました。|Breaking news. A flower has opened.|今年の桜は、いつ咲きますか。|ことしの さくらは、いつ さきますか。|When will the cherry trees flower this year?
開会|かいかい|opening of a meeting or event|act:gather place:stage|校長先生の話が始まりました。長いです。|こうちょうせんせいの はなしが はじまりました。ながいです。|The headmaster has begun to speak. It is long.|運動会を始める挨拶をお願いします。|うんどうかいを はじめる あいさつを おねがいします。|Please give the speech that starts the sports day.
閉会|へいかい|closing of a meeting or event|act:roam mood:18|終わりの挨拶が、また始まりました。|おわりの あいさつが、また はじまりました。|The closing speech has started again.|式が長すぎます。そろそろ終わらせてください。|しきが ながすぎます。そろそろ おわらせて ください。|The ceremony is too long. Please bring it to an end.
開発|かいはつ|development|place:house|新しい家が建ちました。虫が一匹住んでいます。|あたらしい いえが たちました。むしが いっぴき すんでいます。|A new house has been built. One beetle lives in it.|何もない土地に、町を作りたいです。|なにも ない とちに、まちを つくりたいです。|We want to build a town on the empty land.
停止|ていし|stopping, halt|act:freeze|全員動かないでください。…もういいですか。|ぜんいん うごかないで ください。…もう いいですか。|Nobody move. ...Can we move yet?|機械が暴れています。赤いボタンを押してください。|きかいが あばれています。あかい ボタンを おして ください。|The machine is running wild. Please press the red button.
進化|しんか|evolution|mood:7 puff|来週、しっぽが生える予定です。|らいしゅう、しっぽが はえる よていです。|I am scheduled to grow a tail next week.|恐竜が鳥になりました。これを何と言いますか。|きょうりゅうが とりに なりました。これを なんと いいますか。|Dinosaurs turned into birds. What is this called?
文化|ぶんか|culture|place:museum|木の棒を美術館に入れました。|きの ぼうを びじゅつかんに いれました。|We put a stick in the art museum.|歌と料理と祭り。全部まとめて何と言いますか。|うたと りょうりと まつり。ぜんぶ まとめて なんと いいますか。|Songs, cooking and festivals. What do you call all of it together?
注文|ちゅうもん|order (of goods or food)|place:crates|ラーメンを頼んだら、長靴が来ました。|ラーメンを たのんだら、ながぐつが きました。|I asked for ramen. Rubber boots came.|すみません、店員さん！食べたいものが決まりました。|すみません、てんいんさん！ たべたい ものが きまりました。|Excuse me, waiter! We have decided what we want.
発明|はつめい|invention|place:robot|「押すな」と書いたボタンを作りました。押しました。|「おすな」と かいた ボタンを つくりました。おしました。|We made a button that says "do not press". We pressed it.|まだ世界にない機械を作りたいです。|まだ せかいに ない きかいを つくりたいです。|We want to make a machine the world does not have yet.
不明|ふめい|unknown, unclear|fog mood:23|村長はどこですか。誰も知りません。|そんちょうは どこですか。だれも しりません。|Where is the village chief? Nobody knows.|靴下の片方が、どこへ行ったか分かりません。|くつしたの かたほうが、どこへ いったか わかりません。|We have no idea where the other sock went.
明日|あした|tomorrow|morning|今日の仕事は、そこに置きました。|きょうの しごとは、そこに おきました。|We left today's work over there.|今日はもう嫌です。次の日にしてください。|きょうは もう いやです。つぎの ひに して ください。|We are done with today. Please make it the next day.
文明|ぶんめい|civilisation|place:temple finale|神様、もう私たちだけで大丈夫です。でも、いてください。|かみさま、もう わたしたちだけで だいじょうぶです。でも、いて ください。|God, we can manage on our own now. But please stay.|火、言葉、町、電気。この島は、何になりましたか。|ひ、ことば、まち、でんき。この しまは、なにに なりましたか。|Fire, words, a town, electricity. What has this island become?
`;
  const WORDS = {};
  for (const line of RAW.trim().split('\n')) {
    const [w, yomi, en, fx, say, sayY, sayE, wish, wishY, wishE] = line.split('|');
    const ch = Math.max(...[...w].map(k => CHAPTERS.findIndex(c => c.kanji.includes(k))));
    WORDS[w] = { yomi, en, ch, fx: fx.split(' '), say: [say, sayY, sayE], wish: [wish, wishY, wishE] };
  }
  // Other words that also answer a wish fairly
  const ALSO = { 消火: ['放水'], 放水: ['噴水'], 火山: ['噴火'], 山車: [], 放火: ['発火', '火事', '出火'], 火事: ['放火', '出火', '大火'], 出火: ['火事'], 発火: ['出火'], 発電: ['電気', '電力'], 電気: ['発電'], 電力: ['電気'], 食事: ['外食'], 大会: ['開会'], 外出: ['出発'], 出発: ['外出'], 不安: ['心配'], 心配: ['不安'], 用心: ['注意'], 注意: ['用心'], 停止: ['停電'], 人気: [], 花見: ['食事'], 風力: ['電力'], 変化: ['進化'], 人生: [], 生命: ['人生'], 強風: ['天気'], 明日: ['休日'] };

  // Laws
  const EVENTS = {
    花火: { secs: 9, unless: ['花火が上がらない限り', 'はなびが あがらない かぎり'], after: ['花火が終わり次第', 'はなびが おわりしだい'], en: ['fireworks go up', 'the fireworks last', 'the fireworks are over'] },
    噴火: { secs: 9, unless: ['噴火しない限り', 'ふんかしない かぎり'], after: ['噴火が収まり次第', 'ふんかが おさまりしだい'], en: ['it erupts', 'the eruption lasts', 'the eruption dies down'] },
    停電: { secs: 0, unless: ['停電しない限り', 'ていでんしない かぎり'], after: ['電気が戻り次第', 'でんきが もどりしだい'], en: ['the power goes out', 'the power is out', 'the power comes back'] },
    花見: { secs: 12, unless: ['花見をしない限り', 'はなみを しない かぎり'], after: ['花見が終わり次第', 'はなみが おわりしだい'], en: ['there is a blossom party', 'the blossom party lasts', 'the blossom party is over'] },
    大雨: { secs: 14, unless: ['大雨が降らない限り', 'おおあめが ふらない かぎり'], after: ['大雨がやみ次第', 'おおあめが やみしだい'], en: ['heavy rain falls', 'the heavy rain lasts', 'the heavy rain stops'] },
    台風: { secs: 14, unless: ['台風が来ない限り', 'たいふうが こない かぎり'], after: ['台風が過ぎ次第', 'たいふうが すぎしだい'], en: ['a typhoon comes', 'the typhoon lasts', 'the typhoon has passed'] },
  };
  // id: [chapter it arrives in, label]
  const GRAMMAR = { every: [0, 'のたびに'], during: [0, 'の間は'], unless: [1, 'ない限り'], after: [2, '次第'] };
  const ACTIONS = {
    dance: ['踊ること', 'おどること', 'dance'], sleep: ['寝ること', 'ねること', 'sleep'], water: ['水をまくこと', 'みずを まくこと', 'throw water'],
    plant: ['花を植えること', 'はなを うえること', 'plant flowers'], sea: ['海に逃げること', 'うみに にげること', 'flee into the sea'],
  };
  const OBEY = {
    dance: ['命令どおり、踊っています。足が痛いです。', 'めいれいどおり、おどっています。あしが いたいです。', 'We are dancing, as ordered. Our feet hurt.'],
    sleep: ['命令どおり、寝ます。おやすみなさい。', 'めいれいどおり、ねます。おやすみなさい。', 'We are going to sleep, as ordered. Good night.'],
    water: ['命令どおり、水をまいています。靴の中もぬれました。', 'めいれいどおり、みずを まいています。くつの なかも ぬれました。', 'We are throwing water, as ordered. It is inside our shoes too.'],
    plant: ['命令どおり、花を植えています。腰が痛いです。', 'めいれいどおり、はなを うえています。こしが いたいです。', 'We are planting flowers, as ordered. Our backs hurt.'],
    sea: ['命令どおり、海にいます。いつ帰れますか。', 'めいれいどおり、うみに います。いつ かえれますか。', 'We are in the sea, as ordered. When can we go home?'],
  };
  const WANT = { dance: ['踊りたかったので、', 'おどりたかったので、', 'We wanted to dance, so '], sleep: ['寝たかったので、', 'ねたかったので、', 'We wanted to sleep, so '] };
  const CAUSE = {
    花火: ['花火を上げました。', 'はなびを あげました。', 'we set off fireworks.'], 噴火: ['火山を怒らせました。', 'かざんを おこらせました。', 'we made the volcano angry.'],
    停電: ['電気を止めました。', 'でんきを とめました。', 'we cut the power.'], 花見: ['花見を始めました。', 'はなみを はじめました。', 'we started a blossom party.'],
    大雨: ['空にお願いしました。', 'そらに おねがいしました。', 'we asked the sky for rain.'], 台風: ['台風を呼びました。', 'たいふうを よびました。', 'we invited a typhoon.'],
  };
  // Wishes that only a law can grant: event, grammar, action (null: any)
  const LAW_WISHES = [
    ['停電のとき、することがありません。', 'ていでんの とき、することが ありません。', 'When the power goes out, we have nothing to do.', '停電', null, null],
    ['花火が終わるまで、ずっと踊っていたいです。', 'はなびが おわるまで、ずっと おどっていたいです。', 'We want to keep dancing until the fireworks are over.', '花火', 'during', 'dance'],
    ['花火が上がったら、毎回少しだけ踊りたいです。', 'はなびが あがったら、まいかい すこしだけ おどりたいです。', 'When fireworks go up, we want to dance a little, every time.', '花火', 'every', 'dance'],
    ['山が静かなときは、ずっと寝ていたいです。', 'やまが しずかな ときは、ずっと ねていたいです。', 'Whenever the mountain is quiet, we want to stay asleep.', '噴火', 'unless', 'sleep'],
    ['雨がやんだら、すぐに花を植えたいです。', 'あめが やんだら、すぐに はなを うえたいです。', 'As soon as the rain stops, we want to plant flowers.', '大雨', 'after', 'plant'],
    ['台風の間、ずっと海にいたいです。変ですか。', 'たいふうの あいだ、ずっと うみに いたいです。へんですか。', 'We want to be in the sea for the whole typhoon. Is that odd?', '台風', 'during', 'sea'],
    ['花見が終わったら、すぐに寝たいです。', 'はなみが おわったら、すぐに ねたいです。', 'We want to sleep the moment the blossom party is over.', '花見', 'after', 'sleep'],
  ];
  // Islanders: sprite, name, reading
  const CAST = [['OldMan3', 'ゲン'], ['Villager4', 'ハナ'], ['Boy', 'リク'], ['OldWoman', 'ウメ'], ['Villager', 'タマ'], ['Princess', 'サクラ'], ['Monk2', 'ゴロウ'], ['Woman', 'ミオ'], ['Child', 'ソラ'], ['Villager3', 'ナツ'], ['Noble', 'クロ'], ['EggGirl', 'ユズ'], ['Hunter', 'カイ'], ['Master', 'トラ'], ['Monk', 'シゲ'], ['Cavegirl2', 'モモ'], ['OldMan2', 'ジン'], ['Shaman', 'ナゾ'], ['Villager5', 'アキ'], ['EggBoy', 'マル']];

  const api = { CHAPTERS, KANJI, WORDS, ALSO, EVENTS, GRAMMAR, ACTIONS, OBEY, WANT, CAUSE, LAW_WISHES, CAST };
  if (typeof module !== 'undefined') module.exports = api; else root.Lang = api;
})(this);
