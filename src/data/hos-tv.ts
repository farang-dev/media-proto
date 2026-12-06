export interface HosTvVideo {
  id: string;
  title_ja: string;
  title_en: string | null;
}

export interface HosTvChannel {
  id: string;
  name_ja: string;
  name_en: string;
  handle: string;
  description_ja: string;
  description_en: string;
  subscriberCount: string;
  channelUrl: string;
  channelId: string;
  videos: HosTvVideo[];
}

export const channels: HosTvChannel[] = [
  {
    id: 'mioyashiro',
    name_ja: 'Mio Yashiro TV',
    name_en: 'Mio Yashiro TV',
    handle: '@mioyashirotv5415',
    description_ja: 'Group YGD会長 社美緒の公式チャンネル。ホスト業界の最前線を発信。',
    description_en: 'Official channel of Mio Yashiro, president of Group YGD.',
    subscriberCount: '—',
    channelUrl: 'https://www.youtube.com/@mioyashirotv5415',
    channelId: 'UCH6wqY1Ve2N47oKZ4tgirqA',
    videos: [
      { id: 'bnmgT0v6Pwk', title_ja: '「言わないで飲み込むのはもう止めた」思いを爆発させたあの時のGenkiの感情の真意とは #ユグドラシル本店', title_en: null },
      { id: 'DqPeeBQWzUk', title_ja: '【水と油】相容れないGenkiとハウルの衝突！歌舞伎町トップクラスのホスト集団は一つにはなれないのか… #ユグドラシル本店', title_en: null },
      { id: 'rfDPAxtTmok', title_ja: '【炎上・挫折・仲間との衝突】光り輝く櫻井瑛紫の本当の姿が故郷の札幌で明かされる #ユグドラシル本店 #ユグドラシル札幌', title_en: null },
      { id: 'g2hFZMM4uW8', title_ja: '【社美緒主催】豪華ホスト達の初回バトル！一条響と田中聖が予想外の接客に驚きを隠せない！？', title_en: null },
      { id: 'MwekzNHS14I', title_ja: '「お客様を舐めてるよ」大型イベントのパフォーマーとして出演した社美緒とユグドラシルのホスト達だったが舞台裏で揉め事が発生 #ユグドラシル本店', title_en: null },
      { id: '9pdZAAF5Hvw', title_ja: '「君たちとリーヴを作るつもりはない」社美緒の意志を継ぎ苺愛ロマがリーヴに移籍！しかし彼が見た景色とは… #リーヴスラシル', title_en: null },
      { id: 'VOWR4VdmM4w', title_ja: '【ヴァルハラからロマが消えた】突如お店から姿を消した苺愛ロマの行方は…その裏に秘めた社美緒との葛藤 #ヴァルハラ', title_en: null },
      { id: 'Gnqe63wOVFY', title_ja: '「話す価値がねぇ」苺愛ロマが札幌を離れ、大きな穴が空いてしまったユグド札幌でキャストと運営が激突する #ユグドラシル札幌', title_en: null },
      { id: '-wArPevWh08', title_ja: 'あの男が動き出す…右京遊戯が社美緒に伝えたユグドへの思い', title_en: null },
      { id: '2PUNEc8rkNQ', title_ja: 'Genki「俺の感情は誰にも止められない」', title_en: null },
    ],
  },
  {
    id: 'sukima',
    name_ja: 'りっくんのすきま',
    name_en: 'Rikkun\'s Sukima',
    handle: '@sukima_watabokori',
    description_ja: '陸斗さんのチャンネル。ほすちるメンバーがお届けする歌舞伎町の日常。',
    description_en: 'Rikkun\'s personal channel. Daily life in Kabukicho.',
    subscriberCount: '—',
    channelUrl: 'https://www.youtube.com/@sukima_watabokori',
    channelId: 'UCXTd3T-pvVD0TgjT9smn7HQ',
    videos: [
      { id: 'tBNDHWl5qEc', title_ja: '再逮捕は予測済みだった？！あっすんの釈放時期は年明けの可能性濃厚…？', title_en: null },
      { id: 'dZU5HMfhOQw', title_ja: 'ラブ上等でカップル成立の一馬×るるの男女問題発覚！りくはしがどうしても理解出来なかった事とは一体？！', title_en: null },
      { id: 'wtqcqVLtXRE', title_ja: '櫻井瑛紫君にはこんな事してほしくなかった…ホストのアイドル化への心境とは？！', title_en: null },
      { id: 'YsBwSJFI1q8', title_ja: '生活保護で手に入れたマンジャロ転売で逮捕されたのは登録者２２万人超のYouTube出演者だった…', title_en: null },
      { id: 'cVi-G2wSe3o', title_ja: '凸電！売上1000万Overの黒執事銃兎＆最速で家に帰る南条京垓', title_en: null },
      { id: 'RCHgAjOFdZk', title_ja: '結婚と引き換えに借金を肩代わりしたら冬月ホストへの支払いだった？！頂かれおじ参戦！', title_en: null },
      { id: 'e811b8swb9Y', title_ja: 'ホストコール出演超有名ホストの路チュー動画流出/ななえママの新たなタレコミも！？', title_en: null },
      { id: 'rmZcFASm60Q', title_ja: '相談凸で発覚！系列店の元従業員に被害届を提出？！', title_en: null },
      { id: 'koxVsAkTALo', title_ja: '黒執事銃兎凸電！炎上してるの…？', title_en: null },
      { id: 'TnHA-dPHc0M', title_ja: 'ラストコール参戦のきほに憧れるホスト', title_en: null },
    ],
  },
  {
    id: 'hostchildren',
    name_ja: 'ほすちる「Host children」',
    name_en: 'Host children',
    handle: '@-Hostchildren',
    description_ja: '歌舞伎町現役ホスト210K登録者チャンネル。話題のりっくんを中心にホスト業界のリアルを配信。',
    description_en: '210K+ subscriber channel run by active Kabukicho hosts.',
    subscriberCount: '210K+',
    channelUrl: 'https://www.youtube.com/@-Hostchildren',
    channelId: 'UCth8GGZ6EjARHI1Hhx-cgjg',
    videos: [
      { id: 'myX_rm88gNQ', title_ja: '【続報】人気キャバ嬢「あっすん」再逮捕‼️ 最初の逮捕から19日後…「風営法違反」だけでは終わらなかった。新たに浮上した容疑とは？【溝口界隈】', title_en: null },
      { id: 'H-t7_Bp-BGs', title_ja: '【突然の発表】売れっ子ホスト「皇あとむ」くんがナンバーから外れる！？ホストにとってナンバーとは何なのか？現役ホストの見解。【Celeste】', title_en: null },
      { id: 'yhg2XOHnpMI', title_ja: '【怖すぎる】約9年間も営業LINEを送り続ける謎のキャバ嬢…。実際に返信してみた結果ｗｗｗ', title_en: null },
      { id: 'hUecXkS5WAA', title_ja: '【超豪華✨】現役ホストの誕生日プレゼントが異次元⁉️開封だけで収録２時間超えwww', title_en: null },
      { id: 'hUauH5VqlR4', title_ja: '【速報】人気キャバ嬢「あっすん」逮捕‼️「ラストコール」「ラヴ上等2」にも出演。風営法違反の疑い…一体何があったのか？【溝口界隈】', title_en: null },
      { id: '4ig1AskG0ys', title_ja: '【卒業】優士くんがローランドグループを電撃卒業！？ 11年間ローランドの右腕だった本人に直接電話してみた結果…。', title_en: null },
      { id: 'UQQR4_k8UKk', title_ja: '【炎上】ホスト業界で引き抜き騒動！？大手ホストグループの会長がやり口を暴露＆ブチギレ💢DM内容はホント？ヤラセ？【ホストコール】', title_en: null },
      { id: 'NUuR9XQAgx0', title_ja: '【大激怒💢】ホストクラブ6店舗を辛口レビューした女性に現役ホストがブチギレ💢💢', title_en: null },
      { id: '7sYlO9ygE_0', title_ja: '【速報】11月度ランウェイ【2026】', title_en: null },
      { id: 'O9HONQtBW0U', title_ja: '【速報】女装＋制服限定ランウェイ【2026】', title_en: null },
    ],
  },
  {
    id: 'jituroku',
    name_ja: '実録ホスメンタリー',
    name_en: 'Jitsuroku Hosumentary',
    handle: '@jiturokuhosumentari',
    description_ja: 'エルコレ「club Leo」を中心に、キャストたちのリアルな日常と葛藤を追う密着ドキュメンタリー。15言語字幕対応。',
    description_en: 'Documentary series following host club "Leo" cast members.',
    subscriberCount: '—',
    channelUrl: 'https://www.youtube.com/@jiturokuhosumentari',
    channelId: 'UCxERO5haw0vzwIY1_xqdAdg',
    videos: [
      { id: 'vjHAO_GxRWM', title_ja: '【抗争激化】「金夜叉は墓場だと舐めてた」因縁の両者は和解できるのか', title_en: null },
      { id: 'OcJdpK5VyLc', title_ja: '【全面抗争】「クソガキが！地獄見せてやる」SNSの喧嘩が店舗同士の争いに発展', title_en: null },
      { id: 'qIphPR37Z6k', title_ja: '【決裂】「仲間に掛ける言葉じゃねぇ」両者の対立がついに敵対関係へ', title_en: null },
      { id: 'I8ol4hMMLrE', title_ja: '【泥沼】「お前らやってみろよ」キャストと運営・内勤が真っ向から対立', title_en: null },
      { id: '4XXG72ksxzM', title_ja: '【落胆】「犬になりたくねぇ」あまりに幼稚な言い分に言葉を失う', title_en: null },
      { id: 'yH2GU-gBoBA', title_ja: '【対立】「ホストなんて頭おかしくてなんぼ」正反対の価値観が真っ向から衝突', title_en: null },
      { id: 'WUDHeO2oU5M', title_ja: '【異常事態】「お前の覚悟見せろよ」責任者不在で現場から不満が爆発', title_en: null },
      { id: 'eSp1zrbN_ik', title_ja: '【限界】「辞めた方がいいのかな…」30歳ホストが迎えた人生の岐路', title_en: null },
    ],
  },
  {
    id: 'kabukicholcolle',
    name_ja: 'エルコレ〜歌舞伎超TV〜',
    name_en: 'ERCOLLE Kabukicho TV',
    handle: '@kabukicholcolle',
    description_ja: '歌舞伎町を中心に全国展開する「エルコレ」の一推しチャンネル。軍神「心湊 一希」が魅せるホストクラブのリアルな裏側。',
    description_en: 'Official ERCOLLE channel featuring nationwide host clubs.',
    subscriberCount: '—',
    channelUrl: 'https://www.youtube.com/@kabukicholcolle',
    channelId: 'UCXE7B45KTRYX-I3XPFDnE4g',
    videos: [
      { id: 'BdhcR3zooYM', title_ja: '【崩壊】「やる気あんのか」リリオン視察で露呈した衝撃の実態', title_en: null },
      { id: 'S9-4Dq6wLGc', title_ja: '【和解】「ノアを誤解してた」大盛況の周年でLiTA変化の兆し', title_en: null },
      { id: 'EoHl4CaTfYU', title_ja: '【ブチギレ】「調子乗んな！」新人ホストが本気湊一家に喧嘩を吹っかける', title_en: null },
      { id: '1G7lwGGGvkE', title_ja: '【最凶事件】「助けてください…」本気湊が拉致！？拳銃、強盗、襲撃被害に', title_en: null },
      { id: 'GtVW9SPliE0', title_ja: '【一触即発】「ノアの本性が嫌いだわ」孔明とノアが本心をぶつけ合う', title_en: null },
      { id: 'au-Epce4w8w', title_ja: '【決着】「絶対に許さねぇ」LiTA乱闘問題で譲れない本音が炸裂', title_en: null },
      { id: 'xn2q7T3QXWI', title_ja: '【激昂】「もう我慢できねぇ」ついにJINがブチギレ、現場は大荒れへ', title_en: null },
      { id: 'lbkdRJpvUpM', title_ja: '【初舞台】「ヤベェ、興奮が収まらねぇ」本気湊が1700人の前で魂のスピーチ', title_en: null },
    ],
  },
];
